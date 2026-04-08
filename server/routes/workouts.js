const express = require('express');
const router = express.Router();
const {
  getWorkouts,
  getWorkoutById,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  getWeeklySummary,
  getPersonalRecords
} = require('../controllers/workoutController');

// Routes
router.route('/')
  .get(getWorkouts)
  .post(createWorkout);

router.route('/:id')
  .get(getWorkoutById)
  .put(updateWorkout)
  .delete(deleteWorkout);

router.route('/summary/weekly')
  .get(getWeeklySummary);

router.route('/prs')
  .get(getPersonalRecords);

module.exports = router;