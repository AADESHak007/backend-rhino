import { Router } from 'express';
import { getSupabaseClient, getSupabaseServiceClient } from '../services/supabase.js';
import { v4 as uuidv4 } from 'uuid';  // Add this import

const router = Router();

// POST /auth/signup - User registration
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and password are required'
      });
    }

    // Create user in Supabase Auth
    const supabase = getSupabaseClient();
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        }
      }
    });

    if (signUpError) {
      return res.status(400).json({
        success: false,
        error: signUpError.message
      });
    }

    if (signUpData.user) {
      // Create user record in your custom users table
      const serviceClient = getSupabaseServiceClient();
      const userId = uuidv4(); // Generate UUID here
      const { error: userCreateError } = await serviceClient
        .from('users')
        .insert({
          id: userId,
          email: email,
          name: name,
          password: '', // Don't store password in custom table
          supabase_uid: signUpData.user.id, // Link to Supabase Auth user
          tier: 'FREE', // Default tier
          generation_limit: 5, // Default limit for free tier
          ai_generation_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (userCreateError) {
        console.error('Failed to create user in custom table:', userCreateError);
        return res.status(500).json({
          success: false,
          error: 'Failed to create user profile'
        });
      }

      return res.json({
        success: true,
        message: 'Account created successfully! Please sign in',
        data: {
          userId: userId
        }
      });
    }

    return res.status(400).json({
      success: false,
      error: 'Failed to create account'
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      error: 'Signup failed'
    });
  }
});

// POST /auth/signin - User login
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    const supabase = getSupabaseClient();
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      return res.status(401).json({
        success: false,
        error: signInError.message
      });
    }

    if (signInData.user) {
      // Get user data from your custom users table
      const serviceClient = getSupabaseServiceClient();
      let { data: userData, error: userError } = await serviceClient
        .from('users')
        .select('id, email, name, tier, generation_limit, ai_generation_count')
        .eq('supabase_uid', signInData.user.id)
        .single();

      // If user doesn't exist in custom table, create them
      if (userError || !userData) {
        console.log('Creating user record for existing Supabase Auth user');
        const userId = uuidv4();
        const { data: newUser, error: createError } = await serviceClient
          .from('users')
          .insert({
            id: userId,
            email: signInData.user.email,
            name: signInData.user.user_metadata?.full_name || 'User',
            password: '',
            supabase_uid: signInData.user.id,
            tier: 'FREE',
            generation_limit: 5,
            ai_generation_count: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select('id, email, name, tier, generation_limit, ai_generation_count')
          .single();

        if (createError) {
          console.error('Failed to create user record:', createError);
          return res.status(500).json({
            success: false,
            error: 'Failed to create user profile'
          });
        }

        userData = newUser;
      }

      return res.json({
        success: true,
        message: 'Sign in successful',
        data: {
          user: {
            id: userData.id,
            email: userData.email,
            name: userData.name,
            tier: userData.tier,
            generation_limit: userData.generation_limit,
            ai_generation_count: userData.ai_generation_count
          },
          session: signInData.session
        }
      });
    }

    return res.status(401).json({
      success: false,
      error: 'Invalid credentials'
    });

  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({
      success: false,
      error: 'Sign in failed'
    });
  }
});

// ... rest of your auth routes stay the same ...

export default router;