const express = require('express');
const router = express.Router();
const db = require('../utils/database');

router.get('/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    const order = await db('orders').where({ id: orderId }).first();
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.customer_id !== req.user.id && order.freelancer_id !== req.user.id && order.curator_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const offset = (page - 1) * limit;
    const messages = await db('messages')
      .leftJoin('users', 'messages.sender_id', 'users.id')
      .select(
        'messages.*',
        'users.first_name',
        'users.last_name',
        'users.avatar_url'
      )
      .where('messages.order_id', orderId)
      .orderBy('messages.created_at', 'desc')
      .limit(limit)
      .offset(offset);

    res.json({ messages: messages.reverse() });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

router.post('/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { content, type = 'text' } = req.body;
    const userId = req.user.id;

    if (!content) {
      return res.status(400).json({ error: 'Message content required' });
    }

    const order = await db('orders').where({ id: orderId }).first();
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    let receiverId;
    if (userId === order.customer_id) {
      receiverId = order.freelancer_id || order.curator_id;
    } else if (userId === order.freelancer_id) {
      receiverId = order.customer_id;
    } else if (userId === order.curator_id) {
      receiverId = order.customer_id;
    } else {
      return res.status(403).json({ error: 'Access denied' });
    }

    const messageId = require('uuid').v4();
    
    await db('messages').insert({
      id: messageId,
      order_id: orderId,
      sender_id: userId,
      receiver_id: receiverId,
      content,
      type
    });

    const message = await db('messages')
      .leftJoin('users', 'messages.sender_id', 'users.id')
      .select(
        'messages.*',
        'users.first_name',
        'users.last_name',
        'users.avatar_url'
      )
      .where('messages.id', messageId)
      .first();

    res.status(201).json({
      message: 'Message sent successfully',
      message
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
