import { Queue, Worker, } from 'bullmq';
import { redis } from './redis.js';
import { processMaskGeneration } from '../workers/maskGenerationWorker.js';
import { processAIGeneration } from '../workers/aiImageGenerationWorker.js';

// Create queues
export const maskGenerationQueue = new Queue('mask-generation', {
  connection: redis,
  defaultJobOptions: {
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

export const aiGenerationQueue = new Queue('ai-generation', {
  connection: redis,
  defaultJobOptions: {
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

// Create workers
export const maskGenerationWorker = new Worker('mask-generation', processMaskGeneration, {
  connection: redis,
  concurrency: 2,
});

export const aiGenerationWorker = new Worker('ai-generation', processAIGeneration, {
  connection: redis,
  concurrency: 1, // Limit concurrent AI generations
});


// Worker event handlers
maskGenerationWorker.on('completed', (job) => {
  if (job) console.log(`Mask generation completed for job: ${job.id}`);
});

maskGenerationWorker.on('failed', (job, err) => {
  if (job) console.error(`Mask generation failed for job: ${job.id}:`, err);
});

aiGenerationWorker.on('completed', (job) => {
  if (job) console.log(`AI generation completed for job: ${job.id}`);
});

aiGenerationWorker.on('failed', (job, err) => {
  if (job) console.error(`AI generation failed for job: ${job.id}:`, err);
});

// Initialize queues
export async function initializeQueues() {
  try {
    await maskGenerationQueue.waitUntilReady();
    await aiGenerationQueue.waitUntilReady();
    console.log('Redis queues initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Redis queues:', error);
  }
}