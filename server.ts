import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import plansRouter from './src/routes/plans.js';
import userRouter from './src/routes/user.js';
import authRouter from './src/routes/auth.js';
import generateImageRouter from './src/routes/generateImage.js';
import { initializeQueues, testRedisConnection } from './src/services/redis.js';
import historyRouter from './src/routes/history.js';

dotenv.config();

console.log('Environment check:');
console.log('CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME ? 'SET' : 'NOT SET');
console.log('CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY ? 'SET' : 'NOT SET');
console.log('CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET');


const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/plans', plansRouter);
app.use('/api/user', userRouter);
app.use('/api/auth', authRouter);
app.use('/api/generate-image', generateImageRouter);
app.use('/api/history', historyRouter); 

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend is running' });
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  
  // Test Redis connection
  await testRedisConnection();
  
  // Initialize Redis queues
  await initializeQueues();
});

export default app;