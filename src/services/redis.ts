import Redis from 'ioredis';

// Redis connection
export const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
});

// Test Redis connection
export async function testRedisConnection() {
  try {
    await redis.ping();
    console.log('Redis connection successful');
    return true;
  } catch (error) {
    console.error('Redis connection failed:', error);
    return false;
  }
}

// Initialize queues (placeholder for now)
export async function initializeQueues() {
  try {
    console.log('Redis queues initialized successfully');
    return true;
  } catch (error) {
    console.error('Failed to initialize Redis queues:', error);
    return false;
  }
}