import { Router } from 'express';
import { maskGenerationQueue, aiGenerationQueue } from '../services/queues.js';
import { v4 as uuidv4 } from 'uuid';
import { getSupabaseServiceClient } from '../services/supabase.js';
import multer from 'multer';
import { AuthenticatedRequest, authenticateUser } from '../middleware/auth.js';
import { uploadToCloudinary } from '../services/cloudinary.js';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// POST /upload-with-mask - Upload image and generate mask
router.post('/upload-with-mask', authenticateUser, upload.single('file'), async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated'
      });
    }

    // Upload original image to Cloudinary
    const cloudinaryUrl = await uploadToCloudinary(req.file.buffer, req.file.originalname);
    
    // Save to images table using service client
    const supabase = getSupabaseServiceClient();
    const { data: imageData, error: imageError } = await supabase
      .from('images')
      .insert({
        id: uuidv4(),
        url: cloudinaryUrl,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (imageError) {
      console.error('Database image save error:', imageError);
      return res.status(500).json({
        success: false,
        error: 'Failed to save image to database'
      });
    }

    // Queue mask generation
    const maskJobId = uuidv4();
    await maskGenerationQueue.add('generate-mask', {
      imageBuffer: req.file.buffer.toString('base64'),
      imageType: req.file.mimetype,
      userId: userId,
      jobId: maskJobId,
      originalImageUrl: cloudinaryUrl,
      imageId: imageData.id
    });

    res.json({
      success: true,
      message: 'Image uploaded and mask generation queued',
      data: {
        maskJobId: maskJobId,
        originalImageUrl: cloudinaryUrl,
        imageId: imageData.id
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Upload failed'
    });
  }
});

// POST /generate-image/v1/flux-fill-dev - Queue AI image generation
router.post('/v1/flux-fill-dev', authenticateUser, async (req: AuthenticatedRequest, res) => {
  try {
    const { imageUrl, prompt, maskImage, imageId } = req.body; // Add imageId back
    const userId = req.user?.id;

    // Validate required fields
    if (!imageUrl || !prompt || !maskImage || !imageId) { // Validate imageId
      return res.status(400).json({
        success: false,
        error: 'Image URL, prompt, mask image, and image ID are required'
      });
    }

    // Get user tier from database using service client
    const supabase = getSupabaseServiceClient();
    const { data: userData } = await supabase
      .from('users')
      .select('tier')
      .eq('id', userId)
      .single();

    const userTier = userData?.tier || 'FREE';

    // Generate unique job ID
    const jobId = uuidv4();

    // Add job to AI generation queue
    const job = await aiGenerationQueue.add('generate-image', {
      imageUrl,
      maskImage,
      prompt,
      userId,
      jobId,
      userTier,
      imageId, // Pass the imageId to the worker
      options: {}
    }, {
      jobId,
      removeOnComplete: false,
      removeOnFail: false,
    });

    res.json({
      success: true,
      jobId: job.id,
      message: 'AI generation queued successfully'
    });

  } catch (error) {
    console.error('Failed to queue AI generation:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to queue AI generation'
    });
  }
});

// GET /job-status/[jobId] - Get job status
router.get('/job-status/:jobId', authenticateUser, async (req: AuthenticatedRequest, res) => {
  try {
    const { jobId } = req.params;
    const { queue } = req.query;

    let targetQueue;
    if (queue === 'mask') {
      targetQueue = maskGenerationQueue;
    } else if (queue === 'ai') {
      targetQueue = aiGenerationQueue;
    } else {
      return res.status(400).json({
        success: false,
        error: 'Queue type must be specified (mask or ai)'
      });
    }

    const job = await targetQueue.getJob(jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }

    const state = await job.getState();
    const progress = await job.progress;
    const result = job.returnvalue;
    const failedReason = job.failedReason;

    res.json({
      success: true,
      jobId,
      state,
      progress,
      result,
      failedReason
    });

  } catch (error) {
    console.error('Failed to get job status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get job status'
    });
  }
});

export default router;