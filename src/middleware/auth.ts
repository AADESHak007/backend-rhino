import { Request, Response, NextFunction } from 'express';
import { getSupabaseClient, getSupabaseServiceClient } from '../services/supabase.js';
import { v4 as uuidv4 } from 'uuid';  // Add this import

export interface AuthenticatedRequest extends Request {
  user?: any;
}

export async function authenticateUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authorization header required'
      });
    }

    const token = authHeader.substring(7);
    const supabase = getSupabaseClient();
    
    // Verify the JWT token
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }

    // Get the user from your users table using supabase_uid
    const serviceClient = getSupabaseServiceClient();
    let { data: userData, error: userError } = await serviceClient
      .from('users')
      .select('id, email, tier')
      .eq('supabase_uid', user.id)
      .single();

    // If user doesn't exist in custom table, create them
    if (userError || !userData) {
      console.log('Creating user record for existing Supabase Auth user');
      const userId = uuidv4();
      const { data: newUser, error: createError } = await serviceClient
        .from('users')
        .insert({
          id: userId,
          email: user.email,
          name: user.user_metadata?.full_name || 'User',
          password: '',
          supabase_uid: user.id,
          tier: 'FREE',
          generation_limit: 5,
          ai_generation_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select('id, email, tier')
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

    // Set the user data from your users table
    req.user = {
      id: userData.id,        // This is the ID from your users table
      email: userData.email,
      tier: userData.tier,
      supabase_uid: user.id   // Keep the Supabase UID for reference
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({
      success: false,
      error: 'Authentication failed'
    });
  }
}