const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// GET /tasks - with filtering and search
router.get('/', async (req, res) => {
  try {
    const { status, priority, category, search } = req.query;
    let query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const tasks = await Task.find(query).sort({ deadline: 1, priority: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /tasks/stats - get statistics
router.get('/stats', async (req, res) => {
  try {
    const total = await Task.countDocuments();
    const completed = await Task.countDocuments({ status: 'Completed' });
    const pending = await Task.countDocuments({ status: 'Pending' });
    const highPriority = await Task.countDocuments({ priority: 'High', status: 'Pending' });
    
    res.json({
      total,
      completed,
      pending,
      highPriority,
      completionRate: total === 0 ? 0 : ((completed / total) * 100).toFixed(1)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /tasks
router.post('/', async (req, res) => {
  const { title, description, deadline, status, priority, category, color } = req.body;
  
  if (!title) {
    return res.status(400).json({ message: 'Title is required' });
  }
  
  const task = new Task({
    title,
    description,
    deadline,
    status,
    priority,
    category,
    color
  });
  
  try {
    const newTask = await task.save();
    res.status(201).json(newTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /tasks/:id
router.put('/:id', async (req, res) => {
  const { status, priority, title, description, deadline, category, color } = req.body;
  
  try {
    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (deadline) updateData.deadline = deadline;
    if (category) updateData.category = category;
    if (color) updateData.color = color;
    
    if (status === 'Completed') {
      updateData.completedAt = new Date();
    }
    
    const task = await Task.findByIdAndUpdate(req.params.id, updateData, { new: true });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;