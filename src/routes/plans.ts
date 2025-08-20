import { Router } from 'express';

const router = Router();

// GET /plans - Get all available plans
router.get('/', async (req, res) => {
  try {
    const plans = [
      {
        id: 'basic',
        name: 'Basic',
        price: 9.99,
        generations: 10,
        features: ['Basic image generation', 'Standard support']
      },
      {
        id: 'pro',
        name: 'Pro',
        price: 19.99,
        generations: 50,
        features: ['Advanced image generation', 'Priority support', 'Custom styles']
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        price: 49.99,
        generations: 200,
        features: ['Unlimited generations', '24/7 support', 'Custom integrations']
      }
    ];

    res.json({ success: true, data: plans });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch plans' 
    });
  }
});

export default router;