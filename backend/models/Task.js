const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema({
  title: String,
  completed: { type: Boolean, default: false }
}, { _id: false });

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  deadline: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'In Progress'],
    default: 'Pending'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  category: {
    type: String,
    default: 'General'
  },
  color: {
    type: String,
    default: '#3B82F6'
  },
  completedAt: {
    type: Date
  },
  subtasks: [subtaskSchema],
  timeSpent: {
    type: Number,
    default: 0
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurrencePattern: {
    type: String,
    enum: ['Daily', 'Weekly', 'Monthly'],
  },
  tags: [String],
  estimatedTime: Number,
  points: {
    type: Number,
    default: 10
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Task', taskSchema);