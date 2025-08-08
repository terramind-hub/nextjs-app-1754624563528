// Local storage utilities for fitness app data persistence
import { deepClone } from './utils';

// Storage keys
const STORAGE_KEYS = {
  WORKOUTS: 'fitness_workouts',
  EXERCISES: 'fitness_exercises',
  PROGRESS: 'fitness_progress',
  SETTINGS: 'fitness_settings',
  USER_PROFILE: 'fitness_user_profile',
} as const;

// Type definitions for storage
export interface StorageData {
  workouts: any[];
  exercises: any[];
  progress: any[];
  settings: Record<string, any>;
  userProfile: Record<string, any>;
}

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

/**
 * Generic storage utility functions
 */
export const storage = {
  /**
   * Get data from localStorage with error handling
   */
  get: <T>(key: string, defaultValue: T): T => {
    if (!isBrowser) return defaultValue;
    
    try {
      const item = localStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error);
      return defaultValue;
    }
  },

  /**
   * Set data to localStorage with error handling
   */
  set: <T>(key: string, value: T): boolean => {
    if (!isBrowser) return false;
    
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error writing to localStorage key "${key}":`, error);
      return false;
    }
  },

  /**
   * Remove data from localStorage
   */
  remove: (key: string): boolean => {
    if (!isBrowser) return false;
    
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
      return false;
    }
  },

  /**
   * Clear all localStorage data
   */
  clear: (): boolean => {
    if (!isBrowser) return false;
    
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  },

  /**
   * Check if localStorage is available
   */
  isAvailable: (): boolean => {
    if (!isBrowser) return false;
    
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  },
};

/**
 * Workout-specific storage functions
 */
export const workoutStorage = {
  /**
   * Get all workouts
   */
  getWorkouts: () => {
    return storage.get(STORAGE_KEYS.WORKOUTS, []);
  },

  /**
   * Save workouts array
   */
  saveWorkouts: (workouts: any[]) => {
    return storage.set(STORAGE_KEYS.WORKOUTS, workouts);
  },

  /**
   * Add a new workout
   */
  addWorkout: (workout: any) => {
    const workouts = workoutStorage.getWorkouts();
    const newWorkout = {
      ...workout,
      id: workout.id || `workout_${Date.now()}`,
      createdAt: workout.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    workouts.push(newWorkout);
    return workoutStorage.saveWorkouts(workouts) ? newWorkout : null;
  },

  /**
   * Update an existing workout
   */
  updateWorkout: (id: string, updates: Partial<any>) => {
    const workouts = workoutStorage.getWorkouts();
    const index = workouts.findIndex(w => w.id === id);
    
    if (index === -1) return null;
    
    workouts[index] = {
      ...workouts[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    return workoutStorage.saveWorkouts(workouts) ? workouts[index] : null;
  },

  /**
   * Delete a workout
   */
  deleteWorkout: (id: string) => {
    const workouts = workoutStorage.getWorkouts();
    const filteredWorkouts = workouts.filter(w => w.id !== id);
    return workoutStorage.saveWorkouts(filteredWorkouts);
  },

  /**
   * Get workout by ID
   */
  getWorkoutById: (id: string) => {
    const workouts = workoutStorage.getWorkouts();
    return workouts.find(w => w.id === id) || null;
  },

  /**
   * Get workouts by status
   */
  getWorkoutsByStatus: (status: string) => {
    const workouts = workoutStorage.getWorkouts();
    return workouts.filter(w => w.status === status);
  },
};

/**
 * Exercise-specific storage functions
 */
export const exerciseStorage = {
  /**
   * Get all exercises
   */
  getExercises: () => {
    return storage.get(STORAGE_KEYS.EXERCISES, []);
  },

  /**
   * Save exercises array
   */
  saveExercises: (exercises: any[]) => {
    return storage.set(STORAGE_KEYS.EXERCISES, exercises);
  },

  /**
   * Add a new exercise
   */
  addExercise: (exercise: any) => {
    const exercises = exerciseStorage.getExercises();
    const newExercise = {
      ...exercise,
      id: exercise.id || `exercise_${Date.now()}`,
      createdAt: exercise.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    exercises.push(newExercise);
    return exerciseStorage.saveExercises(exercises) ? newExercise : null;
  },

  /**
   * Update an existing exercise
   */
  updateExercise: (id: string, updates: Partial<any>) => {
    const exercises = exerciseStorage.getExercises();
    const index = exercises.findIndex(e => e.id === id);
    
    if (index === -1) return null;
    
    exercises[index] = {
      ...exercises[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    return exerciseStorage.saveExercises(exercises) ? exercises[index] : null;
  },

  /**
   * Delete an exercise
   */
  deleteExercise: (id: string) => {
    const exercises = exerciseStorage.getExercises();
    const filteredExercises = exercises.filter(e => e.id !== id);
    return exerciseStorage.saveExercises(filteredExercises);
  },

  /**
   * Get exercise by ID
   */
  getExerciseById: (id: string) => {
    const exercises = exerciseStorage.getExercises();
    return exercises.find(e => e.id === id) || null;
  },

  /**
   * Get exercises by category
   */
  getExercisesByCategory: (category: string) => {
    const exercises = exerciseStorage.getExercises();
    return exercises.filter(e => e.category === category);
  },

  /**
   * Get exercises by muscle group
   */
  getExercisesByMuscleGroup: (muscleGroup: string) => {
    const exercises = exerciseStorage.getExercises();
    return exercises.filter(e => e.muscleGroups?.includes(muscleGroup));
  },

  /**
   * Get favorite exercises
   */
  getFavoriteExercises: () => {
    const exercises = exerciseStorage.getExercises();
    return exercises.filter(e => e.isFavorite === true);
  },
};

/**
 * Progress-specific storage functions
 */
export const progressStorage = {
  /**
   * Get all progress data
   */
  getProgress: () => {
    return storage.get(STORAGE_KEYS.PROGRESS, []);
  },

  /**
   * Save progress array
   */
  saveProgress: (progress: any[]) => {
    return storage.set(STORAGE_KEYS.PROGRESS, progress);
  },

  /**
   * Add progress entry
   */
  addProgressEntry: (entry: any) => {
    const progress = progressStorage.getProgress();
    const newEntry = {
      ...entry,
      id: entry.id || `progress_${Date.now()}`,
      timestamp: entry.timestamp || new Date().toISOString(),
    };
    progress.push(newEntry);
    return progressStorage.saveProgress(progress) ? newEntry : null;
  },

  /**
   * Get progress by exercise ID
   */
  getProgressByExercise: (exerciseId: string) => {
    const progress = progressStorage.getProgress();
    return progress.filter(p => p.exerciseId === exerciseId);
  },

  /**
   * Get progress by date range
   */
  getProgressByDateRange: (startDate: string, endDate: string) => {
    const progress = progressStorage.getProgress();
    return progress.filter(p => {
      const entryDate = new Date(p.timestamp);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return entryDate >= start && entryDate <= end;
    });
  },
};

/**
 * Settings storage functions
 */
export const settingsStorage = {
  /**
   * Get all settings
   */
  getSettings: () => {
    return storage.get(STORAGE_KEYS.SETTINGS, {
      theme: 'light',
      units: 'metric',
      notifications: true,
      autoSave: true,
      restTimerSound: true,
      defaultRestTime: 60,
    });
  },

  /**
   * Save settings
   */
  saveSettings: (settings: Record<string, any>) => {
    return storage.set(STORAGE_KEYS.SETTINGS, settings);
  },

  /**
   * Update specific setting
   */
  updateSetting: (key: string, value: any) => {
    const settings = settingsStorage.getSettings();
    settings[key] = value;
    return settingsStorage.saveSettings(settings);
  },

  /**
   * Get specific setting
   */
  getSetting: (key: string, defaultValue: any = null) => {
    const settings = settingsStorage.getSettings();
    return settings[key] !== undefined ? settings[key] : defaultValue;
  },
};

/**
 * User profile storage functions
 */
export const userProfileStorage = {
  /**
   * Get user profile
   */
  getProfile: () => {
    return storage.get(STORAGE_KEYS.USER_PROFILE, {
      name: '',
      age: null,
      weight: null,
      height: null,
      fitnessLevel: 'beginner',
      goals: [],
      preferences: {},
    });
  },

  /**
   * Save user profile
   */
  saveProfile: (profile: Record<string, any>) => {
    return storage.set(STORAGE_KEYS.USER_PROFILE, {
      ...profile,
      updatedAt: new Date().toISOString(),
    });
  },

  /**
   * Update profile field
   */
  updateProfileField: (key: string, value: any) => {
    const profile = userProfileStorage.getProfile();
    profile[key] = value;
    return userProfileStorage.saveProfile(profile);
  },
};

/**
 * Backup and restore functions
 */
export const backupStorage = {
  /**
   * Export all data
   */
  exportData: () => {
    const data = {
      workouts: workoutStorage.getWorkouts(),
      exercises: exerciseStorage.getExercises(),
      progress: progressStorage.getProgress(),
      settings: settingsStorage.getSettings(),
      userProfile: userProfileStorage.getProfile(),
      exportDate: new Date().toISOString(),
      version: '1.0.0',
    };
    return data;
  },

  /**
   * Import data from backup
   */
  importData: (data: any) => {
    try {
      if (data.workouts) workoutStorage.saveWorkouts(data.workouts);
      if (data.exercises) exerciseStorage.saveExercises(data.exercises);
      if (data.progress) progressStorage.saveProgress(data.progress);
      if (data.settings) settingsStorage.saveSettings(data.settings);
      if (data.userProfile) userProfileStorage.saveProfile(data.userProfile);
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  },

  /**
   * Clear all data
   */
  clearAllData: () => {
    try {
      storage.remove(STORAGE_KEYS.WORKOUTS);
      storage.remove(STORAGE_KEYS.EXERCISES);
      storage.remove(STORAGE_KEYS.PROGRESS);
      storage.remove(STORAGE_KEYS.SETTINGS);
      storage.remove(STORAGE_KEYS.USER_PROFILE);
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  },
};

/**
 * Migration functions for data structure updates
 */
export const migrationStorage = {
  /**
   * Get current data version
   */
  getDataVersion: () => {
    return storage.get('fitness_data_version', '1.0.0');
  },

  /**
   * Set data version
   */
  setDataVersion: (version: string) => {
    return storage.set('fitness_data_version', version);
  },

  /**
   * Run migrations if needed
   */
  runMigrations: () => {
    const currentVersion = migrationStorage.getDataVersion();
    
    // Add migration logic here as the app evolves
    // Example:
    // if (currentVersion < '1.1.0') {
    //   // Run migration for version 1.1.0
    //   migrationStorage.setDataVersion('1.1.0');
    // }
    
    return true;
  },
};

// Initialize migrations on module load
if (isBrowser && storage.isAvailable()) {
  migrationStorage.runMigrations();
}