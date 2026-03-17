const express = require('express');
const router = express.Router();
const db = require('../utils/database');
const { requireRole } = require('../middleware/auth');

router.use(requireRole(['admin']));

router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsers,
      totalOrders,
      activeOrders,
      totalRevenue
    ] = await Promise.all([
      db('users').count('* as count').first(),
      db('orders').count('* as count').first(),
      db('orders').where('status', 'in_progress').count('* as count').first(),
      db('transactions').where('status', 'completed').sum('amount as total').first()
    ]);

    const recentOrders = await db('orders')
      .leftJoin('users', 'orders.customer_id', 'users.id')
      .select(
        'orders.*',
        'users.first_name',
        'users.last_name'
      )
      .orderBy('orders.created_at', 'desc')
      .limit(10);

    res.json({
      stats: {
        totalUsers: totalUsers.count,
        totalOrders: totalOrders.count,
        activeOrders: activeOrders.count,
        totalRevenue: totalRevenue.total || 0
      },
      recentOrders
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { role, status, page = 1, limit = 20 } = req.query;
    
    let query = db('users')
      .leftJoin('profiles', 'users.id', 'profiles.user_id')
      .select(
        'users.id',
        'users.email',
        'users.first_name',
        'users.last_name',
        'users.role',
        'users.status',
        'users.created_at',
        'users.last_login_at',
        'profiles.rating',
        'profiles.completed_orders'
      );

    if (role) {
      query = query.where('users.role', role);
    }

    if (status) {
      query = query.where('users.status', status);
    }

    const offset = (page - 1) * limit;
    const users = await query.limit(limit).offset(offset).orderBy('users.created_at', 'desc');

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.put('/users/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive', 'suspended'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await db('users').where({ id }).update({ status });

    res.json({ message: 'User status updated successfully' });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    let query = db('orders')
      .leftJoin('users as customer', 'orders.customer_id', 'customer.id')
      .leftJoin('users as freelancer', 'orders.freelancer_id', 'freelancer.id')
      .leftJoin('categories', 'orders.category_id', 'categories.id')
      .select(
        'orders.*',
        'customer.first_name as customer_first_name',
        'customer.last_name as customer_last_name',
        'freelancer.first_name as freelancer_first_name',
        'freelancer.last_name as freelancer_last_name',
        'categories.name as category_name'
      );

    if (status) {
      query = query.where('orders.status', status);
    }

    const offset = (page - 1) * limit;
    const orders = await query.limit(limit).offset(offset).orderBy('orders.created_at', 'desc');

    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

module.exports = router;
