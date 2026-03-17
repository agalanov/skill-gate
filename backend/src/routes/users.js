const express = require('express');
const router = express.Router();
const db = require('../utils/database');

router.get('/search', async (req, res) => {
  try {
    const { role, skills, minRating, page = 1, limit = 10 } = req.query;
    
    let query = db('users')
      .leftJoin('profiles', 'users.id', 'profiles.user_id')
      .select(
        'users.id',
        'users.first_name',
        'users.last_name',
        'users.email',
        'users.avatar_url',
        'users.role',
        'profiles.bio',
        'profiles.skills',
        'profiles.rating',
        'profiles.review_count',
        'profiles.completed_orders',
        'profiles.hourly_rate'
      )
      .where('users.status', 'active');

    if (role) {
      query = query.where('users.role', role);
    }

    if (skills) {
      const skillArray = Array.isArray(skills) ? skills : [skills];
      query = query.whereRaw('profiles.skills::jsonb ?| array[?]', [skillArray]);
    }

    if (minRating) {
      query = query.where('profiles.rating', '>=', minRating);
    }

    const offset = (page - 1) * limit;
    const users = await query.limit(limit).offset(offset).orderBy('profiles.rating', 'desc');

    res.json({ users });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await db('users')
      .leftJoin('profiles', 'users.id', 'profiles.user_id')
      .select(
        'users.id',
        'users.first_name',
        'users.last_name',
        'users.avatar_url',
        'users.role',
        'users.created_at',
        'profiles.bio',
        'profiles.skills',
        'profiles.portfolio',
        'profiles.certifications',
        'profiles.education',
        'profiles.rating',
        'profiles.review_count',
        'profiles.completed_orders',
        'profiles.hourly_rate',
        'profiles.verified'
      )
      .where('users.id', id)
      .where('users.status', 'active')
      .first();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;
