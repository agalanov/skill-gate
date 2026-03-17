const express = require('express');
const router = express.Router();
const db = require('../utils/database');
const { v4: uuidv4 } = require('uuid');

router.post('/', async (req, res) => {
  try {
    const { title, description, categoryId, budgetMin, budgetMax, deadline, requirements } = req.body;
    const userId = req.user.id;

    if (!title || !description || !categoryId) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const orderId = uuidv4();
    
    await db('orders').insert({
      id: orderId,
      customer_id: userId,
      category_id: categoryId,
      title,
      description,
      requirements: JSON.stringify(requirements || {}),
      budget_min: budgetMin,
      budget_max: budgetMax,
      deadline,
      status: 'published'
    });

    const order = await db('orders')
      .leftJoin('users', 'orders.customer_id', 'users.id')
      .leftJoin('categories', 'orders.category_id', 'categories.id')
      .select(
        'orders.*',
        'users.first_name',
        'users.last_name',
        'categories.name as category_name'
      )
      .where('orders.id', orderId)
      .first();

    res.status(201).json({
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { status, category, minBudget, maxBudget, page = 1, limit = 10 } = req.query;
    
    let query = db('orders')
      .leftJoin('users', 'orders.customer_id', 'users.id')
      .leftJoin('categories', 'orders.category_id', 'categories.id')
      .select(
        'orders.*',
        'users.first_name',
        'users.last_name',
        'users.avatar_url',
        'categories.name as category_name'
      )
      .where('orders.status', '!=', 'draft');

    if (status) {
      query = query.where('orders.status', status);
    }

    if (category) {
      query = query.where('orders.category_id', category);
    }

    if (minBudget) {
      query = query.where('orders.budget_min', '>=', minBudget);
    }

    if (maxBudget) {
      query = query.where('orders.budget_max', '<=', maxBudget);
    }

    const offset = (page - 1) * limit;
    const orders = await query.limit(limit).offset(offset).orderBy('orders.created_at', 'desc');

    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const order = await db('orders')
      .leftJoin('users as customer', 'orders.customer_id', 'customer.id')
      .leftJoin('users as freelancer', 'orders.freelancer_id', 'freelancer.id')
      .leftJoin('categories', 'orders.category_id', 'categories.id')
      .select(
        'orders.*',
        'customer.first_name as customer_first_name',
        'customer.last_name as customer_last_name',
        'customer.avatar_url as customer_avatar',
        'freelancer.first_name as freelancer_first_name',
        'freelancer.last_name as freelancer_last_name',
        'freelancer.avatar_url as freelancer_avatar',
        'categories.name as category_name'
      )
      .where('orders.id', id)
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const bids = await db('bids')
      .leftJoin('users', 'bids.freelancer_id', 'users.id')
      .select(
        'bids.*',
        'users.first_name',
        'users.last_name',
        'users.avatar_url',
        'profiles.rating',
        'profiles.completed_orders'
      )
      .leftJoin('profiles', 'users.id', 'profiles.user_id')
      .where('bids.order_id', id)
      .orderBy('bids.created_at', 'desc');

    res.json({ order, bids });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

router.post('/:id/bids', async (req, res) => {
  try {
    const { id } = req.params;
    const { price, proposal, estimatedDays } = req.body;
    const userId = req.user.id;

    if (req.user.role !== 'freelancer') {
      return res.status(403).json({ error: 'Only freelancers can place bids' });
    }

    const order = await db('orders').where({ id }).first();
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status !== 'published') {
      return res.status(400).json({ error: 'Order is not accepting bids' });
    }

    const existingBid = await db('bids')
      .where({ order_id: id, freelancer_id: userId })
      .first();

    if (existingBid) {
      return res.status(409).json({ error: 'You have already placed a bid on this order' });
    }

    const bidId = uuidv4();
    
    await db('bids').insert({
      id: bidId,
      order_id: id,
      freelancer_id: userId,
      price,
      proposal,
      estimated_days: estimatedDays
    });

    await db('orders').where({ id }).increment('bids_count', 1);

    const bid = await db('bids')
      .leftJoin('users', 'bids.freelancer_id', 'users.id')
      .select(
        'bids.*',
        'users.first_name',
        'users.last_name',
        'users.avatar_url'
      )
      .where('bids.id', bidId)
      .first();

    res.status(201).json({
      message: 'Bid placed successfully',
      bid
    });
  } catch (error) {
    console.error('Place bid error:', error);
    res.status(500).json({ error: 'Failed to place bid' });
  }
});

module.exports = router;
