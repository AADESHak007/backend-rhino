import { Router } from 'express';
import { getSupabaseServiceClient } from '../services/supabase.js';
import { AuthenticatedRequest, authenticateUser } from '../middleware/auth.js';

const router = Router();

// GET /history - Get user's generation history
router.get('/', authenticateUser, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated'
      });
    }

    const supabase = getSupabaseServiceClient();

    // Query ai_generated_images with join to images table (same as main app)
    const { data: generations, error: generationsError } = await supabase
      .from('ai_generated_images')
      .select(`
        id,
        image_url,
        created_at,
        updated_at,
        description,
        nose_type,
        original_image:images(id, url, created_at)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (generationsError) {
      console.error('Failed to fetch generations:', generationsError);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch generation history'
      });
    }

    // Transform the data to match the expected format
    const formattedGenerations = generations?.map(gen => ({
        id: gen.id,
        generatedImageUrl: gen.image_url,
        originalImageUrl: Array.isArray(gen.original_image) && gen.original_image.length > 0 ? gen.original_image[0].url : null,
        originalImageId: Array.isArray(gen.original_image) && gen.original_image.length > 0 ? gen.original_image[0].id : null,
        description: gen.description,
        noseType: gen.nose_type,
        createdAt: gen.created_at,
        updatedAt: gen.updated_at
      })) || [];
  
      res.json({
        success: true,
        generations: formattedGenerations
      });

  } catch (error) {
    console.error('Failed to fetch generation history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch generation history'
    });
  }
});

// GET /history/:id - Get specific generation details
router.get('/:id', authenticateUser, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user?.id;
    const generationId = req.params.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated'
      });
    }

    const supabase = getSupabaseServiceClient();

    // Get specific generation with original image details
    const { data: generation, error: generationError } = await supabase
      .from('ai_generated_images')
      .select(`
        id,
        image_url,
        user_id,
        original_image_id,
        description,
        nose_type,
        created_at,
        updated_at,
        original_image:images(id, url, created_at)
      `)
      .eq('id', generationId)
      .eq('user_id', userId)
      .single();

    if (generationError) {
      if (generationError.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Generation not found'
        });
      }
      console.error('Failed to fetch generation:', generationError);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch generation details'
      });
    }

    const formattedGeneration = {
        id: generation.id,
        generatedImageUrl: generation.image_url,
        originalImageUrl: Array.isArray(generation.original_image) && generation.original_image.length > 0 ? generation.original_image[0].url : null,
        originalImageId: Array.isArray(generation.original_image) && generation.original_image.length > 0 ? generation.original_image[0].id : null,
        description: generation.description,
        noseType: generation.nose_type,
        createdAt: generation.created_at,
        updatedAt: generation.updated_at
      };
  
      res.json({
        success: true,
        generation: formattedGeneration
      });

  } catch (error) {
    console.error('Failed to fetch generation details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch generation details'
    });
  }
});

export default router;