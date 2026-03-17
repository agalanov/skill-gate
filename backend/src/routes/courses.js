const express = require('express');
const router = express.Router();
const db = require('../utils/database');
const { v4: uuidv4 } = require('uuid');

router.get('/', async (req, res) => {
  try {
    const { type, category } = req.query;
    
    let query = db('courses')
      .leftJoin('categories', 'courses.category_id', 'categories.id')
      .select(
        'courses.*',
        'categories.name as category_name'
      )
      .where('courses.active', true);

    if (type) {
      query = query.where('courses.type', type);
    }

    if (category) {
      query = query.where('courses.category_id', category);
    }

    const courses = await query.orderBy('courses.sort_order', 'asc');

    res.json({ courses });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const course = await db('courses')
      .leftJoin('categories', 'courses.category_id', 'categories.id')
      .select(
        'courses.*',
        'categories.name as category_name'
      )
      .where('courses.id', id)
      .first();

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const enrollment = await db('enrollments')
      .where({
        user_id: req.user.id,
        course_id: id
      })
      .first();

    res.json({ 
      course, 
      enrollment,
      isEnrolled: !!enrollment 
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

router.post('/:id/enroll', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const course = await db('courses').where({ id }).first();
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const existingEnrollment = await db('enrollments')
      .where({
        user_id: userId,
        course_id: id
      })
      .first();

    if (existingEnrollment) {
      return res.status(409).json({ error: 'Already enrolled in this course' });
    }

    const enrollmentId = uuidv4();
    
    await db('enrollments').insert({
      id: enrollmentId,
      user_id: userId,
      course_id: id,
      status: 'enrolled'
    });

    const enrollment = await db('enrollments')
      .where('id', enrollmentId)
      .first();

    res.status(201).json({
      message: 'Enrolled successfully',
      enrollment
    });
  } catch (error) {
    console.error('Enroll error:', error);
    res.status(500).json({ error: 'Failed to enroll in course' });
  }
});

router.get('/:id/lessons/:lessonId', async (req, res) => {
  try {
    const { id, lessonId } = req.params;
    
    const course = await db('courses').where({ id }).first();
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const enrollment = await db('enrollments')
      .where({
        user_id: req.user.id,
        course_id: id
      })
      .first();

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    const lessons = JSON.parse(course.lessons || '[]');
    const lesson = lessons.find(l => l.id === lessonId);

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    res.json({ lesson });
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({ error: 'Failed to fetch lesson' });
  }
});

router.post('/:id/lessons/:lessonId/complete', async (req, res) => {
  try {
    const { id, lessonId } = req.params;
    const userId = req.user.id;

    const enrollment = await db('enrollments')
      .where({
        user_id: userId,
        course_id: id
      })
      .first();

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    const completedLessons = JSON.parse(enrollment.completed_lessons || '[]');
    if (!completedLessons.includes(lessonId)) {
      completedLessons.push(lessonId);
    }

    await db('enrollments')
      .where({ user_id: userId, course_id: id })
      .update({
        completed_lessons: JSON.stringify(completedLessons),
        last_accessed_at: new Date(),
        updated_at: new Date()
      });

    res.json({ message: 'Lesson marked as complete' });
  } catch (error) {
    console.error('Complete lesson error:', error);
    res.status(500).json({ error: 'Failed to mark lesson as complete' });
  }
});

module.exports = router;
