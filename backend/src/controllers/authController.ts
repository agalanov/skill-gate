import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import db from '../utils/database';
import { 
  User, 
  AuthTokens, 
  LoginCredentials, 
  RegisterData, 
  UpdateProfileData,
  ApiResponse 
} from '../types';

interface AuthenticatedRequest extends Request {
  user?: User;
}

const generateToken = (userId: string): string => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const register = async (req: Request, res: Response<ApiResponse<AuthTokens>>): Promise<void> => {
  try {
    const { email, password, firstName, lastName, phone, role }: RegisterData = req.body;

    if (!email || !password || !firstName || !lastName) {
      res.status(400).json({ error: 'Required fields missing' });
      return;
    }

    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const userId = uuidv4();

    await db('users').insert({
      id: userId,
      email,
      password_hash: passwordHash,
      first_name: firstName,
      last_name: lastName,
      phone,
      role: role || 'customer',
      status: role === 'freelancer' ? 'pending_verification' : 'active'
    });

    await db('profiles').insert({
      id: uuidv4(),
      user_id: userId
    });

    const token = generateToken(userId);
    
    const user = await db('users').where({ id: userId }).first();
    delete user.password_hash;

    res.status(201).json({
      message: 'User registered successfully',
      data: {
        user,
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

const login = async (req: Request, res: Response<ApiResponse<AuthTokens>>): Promise<void> => {
  try {
    const { email, password }: LoginCredentials = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password required' });
      return;
    }

    const user = await db('users').where({ email }).first();
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    if (user.status === 'suspended') {
      res.status(403).json({ error: 'Account suspended' });
      return;
    }

    await db('users').where({ id: user.id }).update({
      last_login_at: new Date()
    });

    const token = generateToken(user.id);
    delete user.password_hash;

    res.json({
      message: 'Login successful',
      data: {
        user,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

const getProfile = async (req: AuthenticatedRequest, res: Response<ApiResponse<{ user: User }>>): Promise<void> => {
  try {
    const user = await db('users')
      .leftJoin('profiles', 'users.id', 'profiles.user_id')
      .where('users.id', req.user!.id)
      .first();

    delete user.password_hash;

    res.json({
      data: { user }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

const updateProfile = async (req: AuthenticatedRequest, res: Response<ApiResponse<{ user: User }>>): Promise<void> => {
  try {
    const { firstName, lastName, phone, bio, skills, experienceLevel, hourlyRate }: UpdateProfileData = req.body;
    const userId = req.user!.id;

    await db('users').where({ id: userId }).update({
      first_name: firstName,
      last_name: lastName,
      phone,
      updated_at: new Date()
    });

    await db('profiles').where({ user_id: userId }).update({
      bio,
      skills: JSON.stringify(skills || []),
      experience_level: experienceLevel,
      hourly_rate: hourlyRate,
      updated_at: new Date()
    });

    const updatedUser = await db('users')
      .leftJoin('profiles', 'users.id', 'profiles.user_id')
      .where('users.id', userId)
      .first();

    delete updatedUser.password_hash;

    res.json({
      message: 'Profile updated successfully',
      data: {
        user: updatedUser
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export {
  register,
  login,
  getProfile,
  updateProfile
};
