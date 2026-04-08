const { z } = require('zod');

// Workout validation schema
const workoutSchema = z.object({
  exerciseName: z.string().min(1, 'Exercise name is required'),
  sets: z.number().int().positive('Sets must be a positive integer'),
  reps: z.number().int().positive('Reps must be a positive integer'),
  weight: z.number().nonnegative('Weight must be a non-negative number').optional(),
  workoutType: z.enum(['Cardio', 'Strength', 'Yoga', 'Sports'], 'Invalid workout type'),
  workoutDate: z.date({ invalid_type_error: 'Workout date must be a valid date' })
});

// Partial schema for updates
const updateWorkoutSchema = workoutSchema.partial();

module.exports = { workoutSchema, updateWorkoutSchema };