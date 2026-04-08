require('dotenv').config();
const mongoose = require('mongoose');
const Workout = require('./models/Workout');

const seedWorkouts = [
  {
    exerciseName: 'Bench Press',
    sets: 4,
    reps: 8,
    weight: 135,
    workoutType: 'Strength',
    workoutDate: new Date('2026-04-01')
  },
  {
    exerciseName: 'Squats',
    sets: 5,
    reps: 5,
    weight: 225,
    workoutType: 'Strength',
    workoutDate: new Date('2026-04-02')
  },
  {
    exerciseName: 'Running',
    sets: 1,
    reps: 1,
    weight: null,
    workoutType: 'Cardio',
    workoutDate: new Date('2026-04-03')
  },
  {
    exerciseName: 'Push-ups',
    sets: 3,
    reps: 15,
    weight: null,
    workoutType: 'Strength',
    workoutDate: new Date('2026-04-04')
  },
  {
    exerciseName: 'Yoga Flow',
    sets: 1,
    reps: 1,
    weight: null,
    workoutType: 'Yoga',
    workoutDate: new Date('2026-04-05')
  },
  {
    exerciseName: 'Deadlift',
    sets: 3,
    reps: 6,
    weight: 315,
    workoutType: 'Strength',
    workoutDate: new Date('2026-04-06')
  },
  {
    exerciseName: 'Pull-ups',
    sets: 4,
    reps: 10,
    weight: null,
    workoutType: 'Strength',
    workoutDate: new Date('2026-04-07')
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fitnesslog', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    // Clear existing workouts
    await Workout.deleteMany({});
    console.log('Cleared existing workouts');
    
    // Insert seed workouts
    await Workout.insertMany(seedWorkouts);
    console.log(`Inserted ${seedWorkouts.length} workouts`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();