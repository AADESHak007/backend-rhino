import { Router } from 'express';

const router = Router();

// GET /user/current-plan - Get current user's plan
router.get('/current-plan', async (req, res) => {
  try {
    // For now, return mock data - we'll add real auth later
    const mockUserPlan = {
      id: 'pro',
      name: 'Pro Plan',
      price: 19.99,
      generations: 50,
      usedGenerations: 12,
      remainingGenerations: 38,
      expiresAt: '2024-12-31T23:59:59Z',
      features: ['Advanced image generation', 'Priority support', 'Custom styles']
    };

    res.json({ 
      success: true, 
      data: mockUserPlan 
    });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch user plan' 
    });
  }
});

// GET /user/profile - Get user profile info
router.get('/profile', async (req, res) => {
  try {
    const mockProfile = {
      id: 'user123',
      email: 'user@example.com',
      name: 'John Doe',
      createdAt: '2024-01-01T00:00:00Z',
      totalGenerations: 45,
      plan: 'pro'
    };

    res.json({ 
      success: true, 
      data: mockProfile 
    });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch user profile' 
    });
  }
});

export default router;