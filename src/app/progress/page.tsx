'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, Calendar, Target, Award, Activity, BarChart3, LineChart, PieChart } from 'lucide-react';
import { ProgressChart } from '@/components/ProgressChart';

interface WorkoutStats {
  totalWorkouts: number;
  totalDuration: number;
  averageDuration: number;
  weeklyWorkouts: number;
  monthlyWorkouts: number;
  favoriteExercise: string;
  totalExercises: number;
  streak: number;
}

interface ExerciseProgress {
  name: string;
  category: string;
  totalSets: number;
  totalReps: number;
  maxWeight: number;
  averageWeight: number;
  improvement: number;
}

interface WeeklyData {
  week: string;
  workouts: number;
  duration: number;
  exercises: number;
}

export default function ProgressPage() {
  const [stats, setStats] = useState<WorkoutStats>({
    totalWorkouts: 0,
    totalDuration: 0,
    averageDuration: 0,
    weeklyWorkouts: 0,
    monthlyWorkouts: 0,
    favoriteExercise: 'None',
    totalExercises: 0,
    streak: 0
  });
  
  const [exerciseProgress, setExerciseProgress] = useState<ExerciseProgress[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [timeRange, setTimeRange] = useState('month');
  const [selectedMetric, setSelectedMetric] = useState('workouts');

  useEffect(() => {
    loadProgressData();
  }, [timeRange]);

  const loadProgressData = () => {
    try {
      // Load workouts data
      const savedWorkouts = localStorage.getItem('fitness-workouts');
      const workouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];
      
      // Load exercises data
      const savedExercises = localStorage.getItem('fitness-exercises');
      const exercises = savedExercises ? JSON.parse(savedExercises) : [];

      // Calculate workout statistics
      const now = new Date();
      const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const completedWorkouts = workouts.filter((w: any) => w.status === 'completed');
      const weeklyWorkouts = completedWorkouts.filter((w: any) => new Date(w.completedAt) >= weekStart);
      const monthlyWorkouts = completedWorkouts.filter((w: any) => new Date(w.completedAt) >= monthStart);
      
      const totalDuration = completedWorkouts.reduce((sum: number, w: any) => sum + (w.duration || 0), 0);
      const averageDuration = completedWorkouts.length > 0 ? totalDuration / completedWorkouts.length : 0;

      // Calculate exercise statistics
      const exerciseStats = new Map<string, any>();
      completedWorkouts.forEach((workout: any) => {
        workout.exercises?.forEach((exercise: any) => {
          const key = exercise.name;
          if (!exerciseStats.has(key)) {
            exerciseStats.set(key, {
              name: exercise.name,
              category: exercise.category || 'Other',
              totalSets: 0,
              totalReps: 0,
              weights: [],
              count: 0
            });
          }
          
          const stat = exerciseStats.get(key);
          stat.totalSets += exercise.sets || 0;
          stat.totalReps += exercise.reps || 0;
          if (exercise.weight) {
            stat.weights.push(exercise.weight);
          }
          stat.count += 1;
        });
      });

      // Process exercise progress
      const progressData: ExerciseProgress[] = Array.from(exerciseStats.values()).map(stat => {
        const maxWeight = stat.weights.length > 0 ? Math.max(...stat.weights) : 0;
        const averageWeight = stat.weights.length > 0 ? stat.weights.reduce((a: number, b: number) => a + b, 0) / stat.weights.length : 0;
        const improvement = stat.weights.length > 1 ? 
          ((stat.weights[stat.weights.length - 1] - stat.weights[0]) / stat.weights[0]) * 100 : 0;
        
        return {
          name: stat.name,
          category: stat.category,
          totalSets: stat.totalSets,
          totalReps: stat.totalReps,
          maxWeight,
          averageWeight,
          improvement
        };
      }).sort((a, b) => b.totalSets - a.totalSets);

      // Find favorite exercise
      const favoriteExercise = progressData.length > 0 ? progressData[0].name : 'None';

      // Calculate streak
      const sortedWorkouts = completedWorkouts
        .sort((a: any, b: any) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
      
      let streak = 0;
      let currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      
      for (const workout of sortedWorkouts) {
        const workoutDate = new Date(workout.completedAt);
        workoutDate.setHours(0, 0, 0, 0);
        
        const daysDiff = Math.floor((currentDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === streak || (streak === 0 && daysDiff <= 1)) {
          streak++;
          currentDate = new Date(workoutDate.getTime() - 24 * 60 * 60 * 1000);
        } else {
          break;
        }
      }

      // Generate weekly data for charts
      const weeks: WeeklyData[] = [];
      const weeksToShow = timeRange === 'year' ? 52 : timeRange === 'month' ? 4 : 12;
      
      for (let i = weeksToShow - 1; i >= 0; i--) {
        const weekStart = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
        
        const weekWorkouts = completedWorkouts.filter((w: any) => {
          const workoutDate = new Date(w.completedAt);
          return workoutDate >= weekStart && workoutDate < weekEnd;
        });
        
        const weekDuration = weekWorkouts.reduce((sum: number, w: any) => sum + (w.duration || 0), 0);
        const weekExercises = weekWorkouts.reduce((sum: number, w: any) => sum + (w.exercises?.length || 0), 0);
        
        weeks.push({
          week: `Week ${i + 1}`,
          workouts: weekWorkouts.length,
          duration: Math.round(weekDuration / 60), // Convert to minutes
          exercises: weekExercises
        });
      }

      setStats({
        totalWorkouts: completedWorkouts.length,
        totalDuration: Math.round(totalDuration / 60), // Convert to minutes
        averageDuration: Math.round(averageDuration / 60), // Convert to minutes
        weeklyWorkouts: weeklyWorkouts.length,
        monthlyWorkouts: monthlyWorkouts.length,
        favoriteExercise,
        totalExercises: exercises.length,
        streak
      });
      
      setExerciseProgress(progressData);
      setWeeklyData(weeks);
    } catch (error) {
      console.error('Error loading progress data:', error);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getImprovementColor = (improvement: number) => {
    if (improvement > 10) return 'text-green-600';
    if (improvement > 0) return 'text-blue-600';
    if (improvement < -10) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getImprovementIcon = (improvement: number) => {
    if (improvement > 0) return '↗️';
    if (improvement < 0) return '↘️';
    return '➡️';
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Progress Tracking</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Monitor your fitness journey and achievements
          </p>
        </div>
        
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="quarter">Quarter</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalWorkouts}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {stats.weeklyWorkouts} this week
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Time</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(stats.totalDuration)}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Avg: {formatDuration(stats.averageDuration)}
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Award className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.streak}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {stats.streak === 1 ? 'day' : 'days'} in a row
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Favorite Exercise</CardTitle>
            <Target className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold truncate">{stats.favoriteExercise}</div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Most performed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Analytics */}
      <Tabs value={selectedMetric} onValueChange={setSelectedMetric} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="workouts" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Workouts
          </TabsTrigger>
          <TabsTrigger value="duration" className="flex items-center gap-2">
            <LineChart className="h-4 w-4" />
            Duration
          </TabsTrigger>
          <TabsTrigger value="exercises" className="flex items-center gap-2">
            <PieChart className="h-4 w-4" />
            Exercises
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workouts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Workout Frequency
              </CardTitle>
              <CardDescription>
                Track your workout consistency over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressChart 
                data={weeklyData} 
                dataKey="workouts" 
                color="#3b82f6"
                title="Workouts per Week"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="duration" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Workout Duration
              </CardTitle>
              <CardDescription>
                Monitor your workout duration trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressChart 
                data={weeklyData} 
                dataKey="duration" 
                color="#10b981"
                title="Duration (minutes)"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exercises" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Exercise Volume
              </CardTitle>
              <CardDescription>
                Track the number of exercises performed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressChart 
                data={weeklyData} 
                dataKey="exercises" 
                color="#8b5cf6"
                title="Exercises per Week"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Exercise Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Exercise Progress
          </CardTitle>
          <CardDescription>
            Detailed breakdown of your exercise performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          {exerciseProgress.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No exercise data available yet.</p>
              <p className="text-sm">Complete some workouts to see your progress!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {exerciseProgress.slice(0, 10).map((exercise, index) => (
                <div key={exercise.name} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-semibold">{exercise.name}</span>
                      <Badge variant="outline">{exercise.category}</Badge>
                      {exercise.improvement !== 0 && (
                        <span className={`text-sm font-medium ${getImprovementColor(exercise.improvement)}`}>
                          {getImprovementIcon(exercise.improvement)} {Math.abs(exercise.improvement).toFixed(1)}%
                        </span>
                      )}
                    </div>
                    <div className="flex gap-6 mt-2 text-sm text-gray-600 dark:text-gray-400">
                      <span>Sets: {exercise.totalSets}</span>
                      <span>Reps: {exercise.totalReps}</span>
                      {exercise.maxWeight > 0 && (
                        <>
                          <span>Max Weight: {exercise.maxWeight}kg</span>
                          <span>Avg Weight: {exercise.averageWeight.toFixed(1)}kg</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">#{index + 1}</div>
                    <div className="text-xs text-gray-500">Most Used</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monthly Goals Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Monthly Goals
          </CardTitle>
          <CardDescription>
            Track your progress towards monthly fitness goals
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Workout Goal (12 workouts)</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {stats.monthlyWorkouts}/12
              </span>
            </div>
            <Progress value={(stats.monthlyWorkouts / 12) * 100} className="h-2" />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Duration Goal (8 hours)</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {formatDuration(stats.totalDuration)}/8h
              </span>
            </div>
            <Progress value={(stats.totalDuration / 480) * 100} className="h-2" />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Streak Goal (7 days)</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {stats.streak}/7 days
              </span>
            </div>
            <Progress value={(stats.streak / 7) * 100} className="h-2" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}