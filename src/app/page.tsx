'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Activity, Dumbbell, TrendingUp, Calendar, Clock, Target } from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  totalWorkouts: number;
  totalExercises: number;
  weeklyGoal: number;
  weeklyProgress: number;
  lastWorkout: string | null;
  favoriteExercise: string | null;
}

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalWorkouts: 0,
    totalExercises: 0,
    weeklyGoal: 5,
    weeklyProgress: 0,
    lastWorkout: null,
    favoriteExercise: null
  });

  useEffect(() => {
    // Load stats from localStorage
    const loadStats = () => {
      try {
        const workouts = JSON.parse(localStorage.getItem('fitness-workouts') || '[]');
        const exercises = JSON.parse(localStorage.getItem('fitness-exercises') || '[]');
        
        // Calculate weekly progress (workouts this week)
        const now = new Date();
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        const weeklyWorkouts = workouts.filter((workout: any) => 
          new Date(workout.date) >= weekStart
        );

        // Find last workout
        const sortedWorkouts = workouts.sort((a: any, b: any) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        const lastWorkout = sortedWorkouts.length > 0 ? sortedWorkouts[0].date : null;

        // Find most common exercise
        const exerciseCounts: { [key: string]: number } = {};
        workouts.forEach((workout: any) => {
          workout.exercises?.forEach((exercise: any) => {
            exerciseCounts[exercise.name] = (exerciseCounts[exercise.name] || 0) + 1;
          });
        });
        const favoriteExercise = Object.keys(exerciseCounts).length > 0 
          ? Object.keys(exerciseCounts).reduce((a, b) => exerciseCounts[a] > exerciseCounts[b] ? a : b)
          : null;

        setStats({
          totalWorkouts: workouts.length,
          totalExercises: exercises.length,
          weeklyGoal: 5,
          weeklyProgress: weeklyWorkouts.length,
          lastWorkout,
          favoriteExercise
        });
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    };

    loadStats();
  }, []);

  const progressPercentage = Math.min((stats.weeklyProgress / stats.weeklyGoal) * 100, 100);

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Welcome to FitTracker
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Track your workouts, manage exercises, and visualize your fitness progress all in one place.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalWorkouts}</div>
            <p className="text-xs text-muted-foreground">
              Completed sessions
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Exercises</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalExercises}</div>
            <p className="text-xs text-muted-foreground">
              In your library
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Goal</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.weeklyProgress}/{stats.weeklyGoal}</div>
            <p className="text-xs text-muted-foreground">
              Workouts this week
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(progressPercentage)}%</div>
            <p className="text-xs text-muted-foreground">
              Weekly goal completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Progress */}
      <Card className="fitness-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Weekly Progress
          </CardTitle>
          <CardDescription>
            Track your weekly workout goal completion
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between text-sm">
            <span>Progress: {stats.weeklyProgress} of {stats.weeklyGoal} workouts</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <Progress value={progressPercentage} className="progress-bar" />
          {stats.weeklyProgress >= stats.weeklyGoal && (
            <Badge variant="default" className="bg-green-500">
              🎉 Weekly goal achieved!
            </Badge>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="fitness-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.lastWorkout ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Last workout:</p>
                <p className="font-medium">
                  {new Date(stats.lastWorkout).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                {stats.favoriteExercise && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground">Most performed exercise:</p>
                    <Badge variant="secondary" className="exercise-badge mt-1">
                      {stats.favoriteExercise}
                    </Badge>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Dumbbell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No workouts recorded yet</p>
                <p className="text-sm text-muted-foreground">Start your fitness journey today!</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="fitness-card">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Jump into your fitness routine
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/workouts" className="block">
              <Button className="w-full justify-start" variant="outline">
                <Dumbbell className="h-4 w-4 mr-2" />
                Start New Workout
              </Button>
            </Link>
            <Link href="/exercises" className="block">
              <Button className="w-full justify-start" variant="outline">
                <Activity className="h-4 w-4 mr-2" />
                Manage Exercises
              </Button>
            </Link>
            <Link href="/progress" className="block">
              <Button className="w-full justify-start" variant="outline">
                <TrendingUp className="h-4 w-4 mr-2" />
                View Progress
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Getting Started */}
      {stats.totalWorkouts === 0 && (
        <Card className="fitness-card border-dashed">
          <CardHeader className="text-center">
            <CardTitle>Get Started with FitTracker</CardTitle>
            <CardDescription>
              Follow these steps to begin your fitness journey
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium">1. Add Exercises</h3>
                <p className="text-sm text-muted-foreground">
                  Create your exercise library with custom exercises
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <Dumbbell className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium">2. Log Workouts</h3>
                <p className="text-sm text-muted-foreground">
                  Record your workout sessions and track performance
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium">3. Monitor Progress</h3>
                <p className="text-sm text-muted-foreground">
                  Visualize your improvements over time
                </p>
              </div>
            </div>
            <div className="flex justify-center pt-4">
              <Link href="/exercises">
                <Button>
                  <Activity className="h-4 w-4 mr-2" />
                  Add Your First Exercise
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}