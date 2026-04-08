const Workout = require('../models/Workout');
const { workoutSchema, updateWorkoutSchema } = require('../utils/validation');

// @desc    Get all workouts with optional filtering
// @route   GET /api/workouts
// @access  Public
const getWorkouts = async (req, res) => {
  try {
    const { workoutType, startDate, endDate } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (workoutType) {
      filter.workoutType = workoutType;
    }
    
    if (startDate || endDate) {
      filter.workoutDate = {};
      if (startDate) filter.workoutDate.$gte = new Date(startDate);
      if (endDate) filter.workoutDate.$lte = new Date(endDate);
    }
    
    const workouts = await Workout.find(filter).sort({ workoutDate: -1, createdAt: -1 });
    res.status(200).json(workouts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single workout by ID
// @route   GET /api/workouts/:id
// @access  Public
const getWorkoutById = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    
    res.status(200).json(workout);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create new workout
// @route   POST /api/workouts
// @access  Public
const createWorkout = async (req, res) => {
  try {
    // Validate input
    const validatedData = workoutSchema.parse(req.body);
    
    const workout = await Workout.create(validatedData);
    res.status(201).json(workout);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update workout
// @route   PUT /api/workouts/:id
// @access  Public
const updateWorkout = async (req, res) => {
  try {
    // Validate input
    const validatedData = updateWorkoutSchema.parse(req.body);
    
    const workout = await Workout.findByIdAndUpdate(
      req.params.id,
      validatedData,
      { new: true, runValidators: true }
    );
    
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    
    res.status(200).json(workout);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete workout
// @route   DELETE /api/workouts/:id
// @access  Public
const deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findByIdAndDelete(req.params.id);
    
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    
    res.status(200).json({ message: 'Workout deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get weekly summary statistics
// @route   GET /api/workouts/summary/weekly
// @access  Public
const getWeeklySummary = async (req, res) => {
  try {
    // Calculate start of week (Monday)
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const workouts = await Workout.find({
      workoutDate: {
        $gte: startOfWeek,
        $lte: endOfWeek
      }
    });
    
    // Calculate statistics
    const totalWorkouts = workouts.length;
    const totalVolume = workouts.reduce((sum, workout) => {
      const weight = workout.weight || 0;
      return sum + (workout.sets * workout.reps * weight);
    }, 0);
    
    // Group by workout type
    const typeCounts = workouts.reduce((acc, workout) => {
      acc[workout.workoutType] = (acc[workout.workoutType] || 0) + 1;
      return acc;
    }, {});
    
    res.status(200).json({
      totalWorkouts,
      totalVolume,
      typeCounts,
      weekStart: startOfWeek,
      weekEnd: endOfWeek
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get personal records (max weight per exercise)
// @route   GET /api/workouts/prs
// @access  Public
const getPersonalRecords = async (req, res) => {
  try {
    const prs = await Workout.aggregate([
      {
        $match: { weight: { $ne: null } }
      },
      {
        $group: {
          _id: '$exerciseName',
          maxWeight: { $max: '$weight' },
          bestSet: { $max: '$sets' },
          bestRep: { $max: '$reps' },
          latestDate: { $max: '$workoutDate' },
          workoutType: { $first: '$workoutType' }
        }
      },
      {
        $project: {
          _id: 0,
          exerciseName: '$_id',
          maxWeight: 1,
          bestSet: 1,
          bestRep: 1,
          latestDate: 1,
          workoutType: 1
        }
      },
      {
        $sort: { maxWeight: -1 }
      }
    ]);
    
    res.status(200).json(prs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getWorkouts,
  getWorkoutById,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  getWeeklySummary,
  getPersonalRecords
};