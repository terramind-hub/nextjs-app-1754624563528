// Core fitness application types and interfaces

// Base entity interface
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// Exercise related types
export interface Exercise extends BaseEntity {
  name: string;
  description?: string;
  category: ExerciseCategory;
  muscleGroups: MuscleGroup[];
  equipment?: Equipment[];
  difficulty: DifficultyLevel;
  instructions?: string[];
  tips?: string[];
  isFavorite?: boolean;
  isCustom?: boolean;
  defaultSets?: number;
  defaultReps?: number;
  defaultWeight?: number;
  defaultDuration?: number; // in seconds
  defaultRestTime?: number; // in seconds
  videoUrl?: string;
  imageUrl?: string;
  tags?: string[];
}

// Exercise categories
export type ExerciseCategory = 
  | 'strength'
  | 'cardio'
  | 'flexibility'
  | 'balance'
  | 'sports'
  | 'rehabilitation'
  | 'functional'
  | 'powerlifting'
  | 'bodybuilding'
  | 'crossfit'
  | 'yoga'
  | 'pilates'
  | 'martial-arts'
  | 'dance'
  | 'other';

// Muscle groups
export type MuscleGroup = 
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'lower-back'
  | 'glutes'
  | 'quadriceps'
  | 'hamstrings'
  | 'calves'
  | 'traps'
  | 'lats'
  | 'delts'
  | 'core'
  | 'legs'
  | 'arms'
  | 'full-body'
  | 'cardio'
  | 'other';

// Equipment types
export type Equipment = 
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebell'
  | 'resistance-bands'
  | 'pull-up-bar'
  | 'bench'
  | 'squat-rack'
  | 'cable-machine'
  | 'smith-machine'
  | 'leg-press'
  | 'treadmill'
  | 'stationary-bike'
  | 'elliptical'
  | 'rowing-machine'
  | 'medicine-ball'
  | 'foam-roller'
  | 'yoga-mat'
  | 'stability-ball'
  | 'suspension-trainer'
  | 'battle-ropes'
  | 'plyo-box'
  | 'agility-ladder'
  | 'other';

// Difficulty levels
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

// Workout related types
export interface Workout extends BaseEntity {
  name: string;
  description?: string;
  exercises: WorkoutExercise[];
  duration?: number; // in seconds
  estimatedDuration?: number; // in seconds
  difficulty: DifficultyLevel;
  category: WorkoutCategory;
  tags?: string[];
  isTemplate?: boolean;
  isFavorite?: boolean;
  status: WorkoutStatus;
  startedAt?: Date;
  completedAt?: Date;
  notes?: string;
  rating?: number; // 1-5 stars
  caloriesBurned?: number;
  targetMuscleGroups?: MuscleGroup[];
}

// Workout categories
export type WorkoutCategory = 
  | 'strength-training'
  | 'cardio'
  | 'hiit'
  | 'circuit'
  | 'superset'
  | 'pyramid'
  | 'drop-set'
  | 'endurance'
  | 'power'
  | 'hypertrophy'
  | 'rehabilitation'
  | 'warm-up'
  | 'cool-down'
  | 'stretching'
  | 'mobility'
  | 'sport-specific'
  | 'full-body'
  | 'upper-body'
  | 'lower-body'
  | 'push'
  | 'pull'
  | 'legs'
  | 'custom';

// Workout status
export type WorkoutStatus = 'planned' | 'in-progress' | 'paused' | 'completed' | 'skipped' | 'cancelled';

// Exercise within a workout
export interface WorkoutExercise {
  exerciseId: string;
  exercise?: Exercise; // Populated exercise data
  order: number;
  sets: ExerciseSet[];
  notes?: string;
  restTime?: number; // in seconds
  isCompleted?: boolean;
  startedAt?: Date;
  completedAt?: Date;
  targetSets?: number;
  targetReps?: number;
  targetWeight?: number;
  targetDuration?: number; // in seconds
  targetDistance?: number; // in meters
  targetCalories?: number;
  actualSets?: number;
  actualReps?: number;
  actualWeight?: number;
  actualDuration?: number; // in seconds
  actualDistance?: number; // in meters
  actualCalories?: number;
}

// Exercise set data
export interface ExerciseSet {
  id: string;
  setNumber: number;
  reps?: number;
  weight?: number; // in kg
  duration?: number; // in seconds
  distance?: number; // in meters
  calories?: number;
  restTime?: number; // in seconds
  isCompleted: boolean;
  isWarmup?: boolean;
  isDropSet?: boolean;
  isFailure?: boolean;
  rpe?: number; // Rate of Perceived Exertion (1-10)
  notes?: string;
  completedAt?: Date;
  targetReps?: number;
  targetWeight?: number;
  targetDuration?: number;
  targetDistance?: number;
}

// Progress tracking types
export interface ProgressEntry extends BaseEntity {
  exerciseId: string;
  workoutId?: string;
  date: Date;
  metric: ProgressMetric;
  value: number;
  unit: string;
  notes?: string;
  bodyWeight?: number; // in kg
  rpe?: number; // Rate of Perceived Exertion
}

// Progress metrics
export type ProgressMetric = 
  | 'weight'
  | 'reps'
  | 'duration'
  | 'distance'
  | 'calories'
  | 'volume' // weight * reps
  | 'one-rep-max'
  | 'body-weight'
  | 'body-fat'
  | 'muscle-mass'
  | 'heart-rate'
  | 'blood-pressure'
  | 'flexibility'
  | 'endurance'
  | 'strength'
  | 'power'
  | 'speed'
  | 'custom';

// User profile and settings
export interface UserProfile extends BaseEntity {
  name: string;
  email?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other' | 'prefer-not-to-say';
  height?: number; // in cm
  weight?: number; // in kg
  activityLevel: ActivityLevel;
  fitnessGoals: FitnessGoal[];
  preferredUnits: UnitSystem;
  timezone?: string;
  avatar?: string;
  bio?: string;
  experience: ExperienceLevel;
  injuries?: string[];
  medicalConditions?: string[];
  preferences: UserPreferences;
}

// Activity levels
export type ActivityLevel = 'sedentary' | 'lightly-active' | 'moderately-active' | 'very-active' | 'extremely-active';

// Fitness goals
export type FitnessGoal = 
  | 'weight-loss'
  | 'weight-gain'
  | 'muscle-gain'
  | 'strength'
  | 'endurance'
  | 'flexibility'
  | 'general-fitness'
  | 'sport-performance'
  | 'rehabilitation'
  | 'maintenance'
  | 'body-composition'
  | 'cardiovascular-health'
  | 'mental-health'
  | 'stress-relief'
  | 'energy-boost'
  | 'sleep-improvement'
  | 'posture-improvement'
  | 'balance-coordination'
  | 'functional-movement'
  | 'competition-prep';

// Experience levels
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

// Unit systems
export type UnitSystem = 'metric' | 'imperial';

// User preferences
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  workout: WorkoutPreferences;
  display: DisplayPreferences;
}

// Notification settings
export interface NotificationSettings {
  workoutReminders: boolean;
  progressUpdates: boolean;
  achievements: boolean;
  socialUpdates: boolean;
  systemUpdates: boolean;
  email: boolean;
  push: boolean;
  reminderTime?: string; // HH:MM format
  reminderDays?: number[]; // 0-6 (Sunday-Saturday)
}

// Privacy settings
export interface PrivacySettings {
  profileVisibility: 'public' | 'friends' | 'private';
  workoutVisibility: 'public' | 'friends' | 'private';
  progressVisibility: 'public' | 'friends' | 'private';
  allowDataSharing: boolean;
  allowAnalytics: boolean;
}

// Workout preferences
export interface WorkoutPreferences {
  defaultRestTime: number; // in seconds
  autoStartTimer: boolean;
  playSound: boolean;
  vibration: boolean;
  keepScreenOn: boolean;
  showProgressBar: boolean;
  showCalories: boolean;
  showHeartRate: boolean;
  defaultWeightIncrement: number;
  defaultRepRange: [number, number];
  warmupReminder: boolean;
  cooldownReminder: boolean;
}

// Display preferences
export interface DisplayPreferences {
  chartType: 'line' | 'bar' | 'area';
  timeRange: 'week' | 'month' | 'quarter' | 'year';
  showTrends: boolean;
  showAverages: boolean;
  showPersonalRecords: boolean;
  compactView: boolean;
  gridView: boolean;
  sortBy: 'date' | 'name' | 'difficulty' | 'duration' | 'category';
  sortOrder: 'asc' | 'desc';
}

// Statistics and analytics
export interface WorkoutStats {
  totalWorkouts: number;
  totalDuration: number; // in seconds
  totalCalories: number;
  averageDuration: number; // in seconds
  averageCalories: number;
  workoutsThisWeek: number;
  workoutsThisMonth: number;
  currentStreak: number;
  longestStreak: number;
  favoriteExercise?: string;
  favoriteCategory?: WorkoutCategory;
  totalVolume: number; // weight * reps
  personalRecords: PersonalRecord[];
  weeklyProgress: WeeklyProgress[];
  monthlyProgress: MonthlyProgress[];
}

// Personal records
export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  metric: ProgressMetric;
  value: number;
  unit: string;
  date: Date;
  workoutId?: string;
  notes?: string;
}

// Weekly progress
export interface WeeklyProgress {
  weekStart: Date;
  weekEnd: Date;
  workouts: number;
  duration: number; // in seconds
  calories: number;
  volume: number;
  exercises: number;
  averageRating?: number;
}

// Monthly progress
export interface MonthlyProgress {
  month: number; // 1-12
  year: number;
  workouts: number;
  duration: number; // in seconds
  calories: number;
  volume: number;
  exercises: number;
  averageRating?: number;
  personalRecords: number;
}

// Achievements and badges
export interface Achievement extends BaseEntity {
  name: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  requirement: AchievementRequirement;
  isUnlocked: boolean;
  unlockedAt?: Date;
  progress: number; // 0-100
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

// Achievement categories
export type AchievementCategory = 
  | 'consistency'
  | 'strength'
  | 'endurance'
  | 'volume'
  | 'variety'
  | 'personal-records'
  | 'milestones'
  | 'social'
  | 'special';

// Achievement requirements
export interface AchievementRequirement {
  type: 'workouts' | 'streak' | 'duration' | 'calories' | 'weight' | 'reps' | 'exercises' | 'categories';
  target: number;
  timeframe?: 'day' | 'week' | 'month' | 'year' | 'all-time';
  exerciseId?: string;
  category?: WorkoutCategory;
}

// Workout session (active workout tracking)
export interface WorkoutSession {
  id: string;
  workoutId: string;
  workout: Workout;
  startedAt: Date;
  pausedAt?: Date;
  resumedAt?: Date;
  completedAt?: Date;
  status: WorkoutStatus;
  currentExerciseIndex: number;
  currentSetIndex: number;
  totalPauseTime: number; // in seconds
  actualDuration: number; // in seconds
  notes?: string;
  rating?: number;
  caloriesBurned?: number;
  heartRateData?: HeartRateData[];
  environmentData?: EnvironmentData;
}

// Heart rate data
export interface HeartRateData {
  timestamp: Date;
  heartRate: number; // beats per minute
  zone?: HeartRateZone;
}

// Heart rate zones
export type HeartRateZone = 'resting' | 'fat-burn' | 'cardio' | 'peak' | 'maximum';

// Environment data
export interface EnvironmentData {
  temperature?: number; // in Celsius
  humidity?: number; // percentage
  altitude?: number; // in meters
  weather?: string;
  location?: string;
  indoor: boolean;
}

// Nutrition integration (basic)
export interface NutritionEntry {
  id: string;
  date: Date;
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fat: number; // in grams
  water: number; // in ml
  notes?: string;
}

// Body measurements
export interface BodyMeasurement extends BaseEntity {
  date: Date;
  weight?: number; // in kg
  bodyFat?: number; // percentage
  muscleMass?: number; // in kg
  measurements: BodyMeasurements;
  photos?: string[]; // URLs to progress photos
  notes?: string;
}

// Body measurements details
export interface BodyMeasurements {
  chest?: number; // in cm
  waist?: number; // in cm
  hips?: number; // in cm
  thighs?: number; // in cm
  arms?: number; // in cm
  forearms?: number; // in cm
  neck?: number; // in cm
  shoulders?: number; // in cm
  calves?: number; // in cm
}

// Workout templates and programs
export interface WorkoutProgram extends BaseEntity {
  name: string;
  description: string;
  duration: number; // in weeks
  difficulty: DifficultyLevel;
  goals: FitnessGoal[];
  workouts: ProgramWorkout[];
  author?: string;
  isPublic: boolean;
  rating?: number;
  reviews?: ProgramReview[];
  tags?: string[];
  equipment: Equipment[];
  targetMuscleGroups: MuscleGroup[];
}

// Program workout
export interface ProgramWorkout {
  id: string;
  week: number;
  day: number;
  workoutId: string;
  workout: Workout;
  isOptional: boolean;
  notes?: string;
}

// Program review
export interface ProgramReview {
  id: string;
  userId: string;
  rating: number; // 1-5
  comment?: string;
  date: Date;
  helpful: number;
}

// Social features (basic)
export interface WorkoutShare {
  id: string;
  workoutId: string;
  userId: string;
  sharedAt: Date;
  caption?: string;
  likes: number;
  comments: ShareComment[];
  isPublic: boolean;
}

// Share comment
export interface ShareComment {
  id: string;
  userId: string;
  comment: string;
  date: Date;
  likes: number;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: Date;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Search and filter types
export interface SearchFilters {
  query?: string;
  category?: ExerciseCategory | WorkoutCategory;
  muscleGroups?: MuscleGroup[];
  equipment?: Equipment[];
  difficulty?: DifficultyLevel;
  duration?: [number, number]; // min, max in seconds
  isFavorite?: boolean;
  isCustom?: boolean;
  tags?: string[];
  dateRange?: [Date, Date];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Export/Import types
export interface ExportData {
  version: string;
  exportDate: Date;
  userProfile?: UserProfile;
  exercises: Exercise[];
  workouts: Workout[];
  progressEntries: ProgressEntry[];
  achievements: Achievement[];
  bodyMeasurements: BodyMeasurement[];
  nutritionEntries?: NutritionEntry[];
  workoutPrograms?: WorkoutProgram[];
}

// Backup and sync
export interface BackupData {
  id: string;
  createdAt: Date;
  size: number; // in bytes
  checksum: string;
  data: ExportData;
  isAutomatic: boolean;
  description?: string;
}

// Error types
export interface FitnessError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
  userId?: string;
  context?: string;
}

// Validation types
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

// Form types
export interface ExerciseFormData {
  name: string;
  description?: string;
  category: ExerciseCategory;
  muscleGroups: MuscleGroup[];
  equipment?: Equipment[];
  difficulty: DifficultyLevel;
  instructions?: string[];
  tips?: string[];
  defaultSets?: number;
  defaultReps?: number;
  defaultWeight?: number;
  defaultDuration?: number;
  defaultRestTime?: number;
  tags?: string[];
}

export interface WorkoutFormData {
  name: string;
  description?: string;
  exercises: WorkoutExerciseFormData[];
  difficulty: DifficultyLevel;
  category: WorkoutCategory;
  tags?: string[];
  isTemplate?: boolean;
  estimatedDuration?: number;
}

export interface WorkoutExerciseFormData {
  exerciseId: string;
  targetSets?: number;
  targetReps?: number;
  targetWeight?: number;
  targetDuration?: number;
  restTime?: number;
  notes?: string;
}

// Chart and visualization types
export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  fill?: boolean;
  tension?: number;
}

export interface ChartOptions {
  responsive: boolean;
  maintainAspectRatio: boolean;
  scales?: any;
  plugins?: any;
  elements?: any;
}

// Utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type WithTimestamps<T> = T & {
  createdAt: Date;
  updatedAt: Date;
};

export type WithId<T> = T & {
  id: string;
};

// Constants and enums
export const EXERCISE_CATEGORIES: ExerciseCategory[] = [
  'strength',
  'cardio',
  'flexibility',
  'balance',
  'sports',
  'rehabilitation',
  'functional',
  'powerlifting',
  'bodybuilding',
  'crossfit',
  'yoga',
  'pilates',
  'martial-arts',
  'dance',
  'other'
];

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'lower-back',
  'glutes',
  'quadriceps',
  'hamstrings',
  'calves',
  'traps',
  'lats',
  'delts',
  'core',
  'legs',
  'arms',
  'full-body',
  'cardio',
  'other'
];

export const EQUIPMENT_TYPES: Equipment[] = [
  'bodyweight',
  'dumbbells',
  'barbell',
  'kettlebell',
  'resistance-bands',
  'pull-up-bar',
  'bench',
  'squat-rack',
  'cable-machine',
  'smith-machine',
  'leg-press',
  'treadmill',
  'stationary-bike',
  'elliptical',
  'rowing-machine',
  'medicine-ball',
  'foam-roller',
  'yoga-mat',
  'stability-ball',
  'suspension-trainer',
  'battle-ropes',
  'plyo-box',
  'agility-ladder',
  'other'
];

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  'beginner',
  'intermediate',
  'advanced',
  'expert'
];

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  'strength-training',
  'cardio',
  'hiit',
  'circuit',
  'superset',
  'pyramid',
  'drop-set',
  'endurance',
  'power',
  'hypertrophy',
  'rehabilitation',
  'warm-up',
  'cool-down',
  'stretching',
  'mobility',
  'sport-specific',
  'full-body',
  'upper-body',
  'lower-body',
  'push',
  'pull',
  'legs',
  'custom'
];

export const FITNESS_GOALS: FitnessGoal[] = [
  'weight-loss',
  'weight-gain',
  'muscle-gain',
  'strength',
  'endurance',
  'flexibility',
  'general-fitness',
  'sport-performance',
  'rehabilitation',
  'maintenance',
  'body-composition',
  'cardiovascular-health',
  'mental-health',
  'stress-relief',
  'energy-boost',
  'sleep-improvement',
  'posture-improvement',
  'balance-coordination',
  'functional-movement',
  'competition-prep'
];

export const PROGRESS_METRICS: ProgressMetric[] = [
  'weight',
  'reps',
  'duration',
  'distance',
  'calories',
  'volume',
  'one-rep-max',
  'body-weight',
  'body-fat',
  'muscle-mass',
  'heart-rate',
  'blood-pressure',
  'flexibility',
  'endurance',
  'strength',
  'power',
  'speed',
  'custom'
];

// Default values
export const DEFAULT_REST_TIME = 60; // seconds
export const DEFAULT_SETS = 3;
export const DEFAULT_REPS = 10;
export const DEFAULT_WEIGHT = 20; // kg
export const DEFAULT_DURATION = 30; // seconds

// Validation constants
export const MIN_EXERCISE_NAME_LENGTH = 2;
export const MAX_EXERCISE_NAME_LENGTH = 100;
export const MIN_WORKOUT_NAME_LENGTH = 2;
export const MAX_WORKOUT_NAME_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_INSTRUCTIONS_LENGTH = 1000;
export const MIN_SETS = 1;
export const MAX_SETS = 20;
export const MIN_REPS = 1;
export const MAX_REPS = 1000;
export const MIN_WEIGHT = 0;
export const MAX_WEIGHT = 1000; // kg
export const MIN_DURATION = 1; // seconds
export const MAX_DURATION = 86400; // 24 hours in seconds
export const MIN_REST_TIME = 0;
export const MAX_REST_TIME = 3600; // 1 hour in seconds