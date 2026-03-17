const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../utils/database');
const { v4: uuidv4 } = require('uuid');

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, role } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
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
      user,
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await db('users').where({ email }).first();
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Account suspended' });
    }

    await db('users').where({ id: user.id }).update({
      last_login_at: new Date()
    });

    const token = generateToken(user.id);
    delete user.password_hash;

    res.json({
      message: 'Login successful',
      user,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await db('users')
      .leftJoin('profiles', 'users.id', 'profiles.user_id')
      .where('users.id', req.user.id)
      .first();

    delete user.password_hash;

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, bio, skills, experienceLevel, hourlyRate } = req.body;
    const userId = req.user.id;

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
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile
};
