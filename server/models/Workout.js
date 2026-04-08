const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  exerciseName: {
    type: String,
    required: true,
    trim: true
  },
  sets: {
    type: Number,
    required: true,
    min: 1
  },
  reps: {
    type: Number,
    required: true,
    min: 1
  },
  weight: {
    type: Number,
    default: null
  },
  workoutType: {
    type: String,
    enum: ['Cardio', 'Strength', 'Yoga', 'Sports'],
    required: true
  },
  workoutDate: {
    type: Date,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
workoutSchema.index({ workoutDate: -1 });
workoutSchema.index({ exerciseName: 1, workoutType: 1 });

module.exports = mongoose.model('Workout', workoutSchema);