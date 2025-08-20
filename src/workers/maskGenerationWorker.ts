import { Job } from 'bullmq';
import { Client, handle_file } from '@gradio/client';
import { uploadToCloudinary } from '../services/cloudinary.js';
import { getSupabaseServiceClient } from '../services/supabase.js';

interface MaskGenerationJobData {
  imageBuffer: string;
  imageType: string;
  userId: string;
  jobId: string;
  originalImageUrl: string;
  imageId: string;
  maskUrl?: string;
  status?: string;
  error?: string;
}

let maskClient: Client | null = null;

async function getMaskClient() {
  if (!maskClient) {
    const token = process.env.HUGGINGFACE_TOKEN;
    if (!token) throw new Error("HUGGINGFACE_TOKEN env var is missing");
    const formattedToken = token.startsWith("hf_") ? token : `hf_${token}`;
    
    maskClient = await Client.connect("Shanks07/fast-api", {
      hf_token: formattedToken as `hf_${string}`,
    });
  }
  return maskClient;
}

export async function processMaskGeneration(job: Job<MaskGenerationJobData>) {
  const { imageBuffer, imageType, userId, jobId, originalImageUrl, imageId } = job.data;

  try {
    await job.updateProgress(10);
    console.log(`Processing mask generation for job: ${jobId}`);

    // Convert base64 string back to Buffer
    const buffer = Buffer.from(imageBuffer, 'base64');
    
    await job.updateProgress(20);
    
    // Process mask generation using the actual HF space
    const blob = new Blob([buffer], { type: imageType });
    const client = await getMaskClient();
    
    await job.updateProgress(40);
    
    const result = await client.predict("/predict", {
      image: handle_file(blob),
    });
    
    await job.updateProgress(70);
    
    let outputImageUrl: string | null = null;
    if (result?.data && typeof result.data === "object") {
      if (Array.isArray(result.data)) {
        outputImageUrl = result.data[0]?.url || null;
      } else {
        outputImageUrl = (result.data as { url?: string })?.url || null;
      }
    }
    
    if (!outputImageUrl) {
      throw new Error("No image URL returned from Hugging Face Space");
    }
    
    await job.updateProgress(80);

    // Download the mask image from HF and upload to Cloudinary
    const response = await fetch(outputImageUrl);
    const maskBuffer = Buffer.from(await response.arrayBuffer());

    // Upload mask to Cloudinary
    const maskUrl = await uploadToCloudinary(maskBuffer, `mask_${jobId}.webp`);
    await job.updateProgress(90);

    // Store mask URL in Redis for later use (since we can't modify images table)
    await job.updateData({
      ...job.data,
      maskUrl: maskUrl,
      status: 'completed'
    });

    await job.updateProgress(100);

    console.log(`Mask generation completed for job: ${jobId}. Mask URL: ${maskUrl}`);
    
    return {
      success: true,
      maskUrl: maskUrl,
      userId,
      jobId,
      cached: false
    };

  } catch (error) {
    console.error(`Mask generation failed for job: ${jobId}:`, error);
    
    // Store error status in Redis
    await job.updateData({
      ...job.data,
      status: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    throw error;
  }
}