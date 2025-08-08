'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Pause, Square, Clock, Plus, Minus, Check, X, Timer, Dumbbell, Target, RotateCcw } from 'lucide-react';

interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroup: string;
  sets?: number;
  reps?: number;
  weight?: number;
  duration?: number;
  restTime?: number;
  notes?: string;
}

interface WorkoutSession {
  id: string;
  name: string;
  exercises: Exercise[];
  startTime?: Date;
  endTime?: Date;
  status: 'planned' | 'active' | 'completed' | 'paused';
  currentExerciseIndex: number;
  currentSet: number;
  totalSets: number;
  notes?: string;
}

interface WorkoutTrackerProps {
  workout?: WorkoutSession;
  onWorkoutUpdate?: (workout: WorkoutSession) => void;
  onWorkoutComplete?: (workout: WorkoutSession) => void;
}

export default function WorkoutTracker({ workout, onWorkoutUpdate, onWorkoutComplete }: WorkoutTrackerProps) {
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutSession | null>(workout || null);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [restTimer, setRestTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [exerciseData, setExerciseData] = useState<{ [key: string]: { weight: number; reps: number; completed: boolean } }>({});
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [workoutNotes, setWorkoutNotes] = useState('');

  // Timer effect for workout duration
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && currentWorkout?.status === 'active') {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, currentWorkout?.status]);

  // Rest timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer(prev => {
          if (prev <= 1) {
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isResting, restTimer]);

  const startWorkout = () => {
    if (!currentWorkout) return;
    
    const updatedWorkout = {
      ...currentWorkout,
      status: 'active' as const,
      startTime: new Date(),
      currentExerciseIndex: 0,
      currentSet: 1
    };
    
    setCurrentWorkout(updatedWorkout);
    setIsTimerRunning(true);
    onWorkoutUpdate?.(updatedWorkout);
  };

  const pauseWorkout = () => {
    if (!currentWorkout) return;
    
    const updatedWorkout = {
      ...currentWorkout,
      status: 'paused' as const
    };
    
    setCurrentWorkout(updatedWorkout);
    setIsTimerRunning(false);
    onWorkoutUpdate?.(updatedWorkout);
  };

  const resumeWorkout = () => {
    if (!currentWorkout) return;
    
    const updatedWorkout = {
      ...currentWorkout,
      status: 'active' as const
    };
    
    setCurrentWorkout(updatedWorkout);
    setIsTimerRunning(true);
    onWorkoutUpdate?.(updatedWorkout);
  };

  const completeSet = () => {
    if (!currentWorkout) return;

    const currentExercise = currentWorkout.exercises[currentWorkout.currentExerciseIndex];
    const exerciseKey = `${currentWorkout.currentExerciseIndex}-${currentWorkout.currentSet}`;
    
    // Mark current set as completed
    setExerciseData(prev => ({
      ...prev,
      [exerciseKey]: {
        ...prev[exerciseKey],
        completed: true
      }
    }));

    // Start rest timer if there's a rest time defined
    if (currentExercise.restTime && currentWorkout.currentSet < (currentExercise.sets || 1)) {
      setRestTimer(currentExercise.restTime);
      setIsResting(true);
    }

    // Move to next set or exercise
    if (currentWorkout.currentSet < (currentExercise.sets || 1)) {
      const updatedWorkout = {
        ...currentWorkout,
        currentSet: currentWorkout.currentSet + 1
      };
      setCurrentWorkout(updatedWorkout);
      onWorkoutUpdate?.(updatedWorkout);
    } else {
      nextExercise();
    }
  };

  const nextExercise = () => {
    if (!currentWorkout) return;

    if (currentWorkout.currentExerciseIndex < currentWorkout.exercises.length - 1) {
      const updatedWorkout = {
        ...currentWorkout,
        currentExerciseIndex: currentWorkout.currentExerciseIndex + 1,
        currentSet: 1
      };
      setCurrentWorkout(updatedWorkout);
      onWorkoutUpdate?.(updatedWorkout);
    } else {
      // Workout completed
      setShowCompleteDialog(true);
    }
  };

  const previousExercise = () => {
    if (!currentWorkout || currentWorkout.currentExerciseIndex === 0) return;

    const prevExercise = currentWorkout.exercises[currentWorkout.currentExerciseIndex - 1];
    const updatedWorkout = {
      ...currentWorkout,
      currentExerciseIndex: currentWorkout.currentExerciseIndex - 1,
      currentSet: prevExercise.sets || 1
    };
    setCurrentWorkout(updatedWorkout);
    onWorkoutUpdate?.(updatedWorkout);
  };

  const finishWorkout = () => {
    if (!currentWorkout) return;

    const completedWorkout = {
      ...currentWorkout,
      status: 'completed' as const,
      endTime: new Date(),
      notes: workoutNotes
    };

    setCurrentWorkout(completedWorkout);
    setIsTimerRunning(false);
    setShowCompleteDialog(false);
    onWorkoutComplete?.(completedWorkout);
  };

  const updateExerciseData = (exerciseIndex: number, set: number, field: 'weight' | 'reps', value: number) => {
    const key = `${exerciseIndex}-${set}`;
    setExerciseData(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
        weight: field === 'weight' ? value : prev[key]?.weight || 0,
        reps: field === 'reps' ? value : prev[key]?.reps || 0,
        completed: false
      }
    }));
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateProgress = () => {
    if (!currentWorkout) return 0;
    
    const totalSets = currentWorkout.exercises.reduce((sum, exercise) => sum + (exercise.sets || 1), 0);
    const completedSets = Object.values(exerciseData).filter(data => data.completed).length;
    
    return Math.round((completedSets / totalSets) * 100);
  };

  if (!currentWorkout) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Dumbbell className="h-5 w-5" />
            Workout Tracker
          </CardTitle>
          <CardDescription>
            No active workout. Start a workout from your workout plans.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const currentExercise = currentWorkout.exercises[currentWorkout.currentExerciseIndex];
  const progress = calculateProgress();

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Workout Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5" />
                {currentWorkout.name}
              </CardTitle>
              <CardDescription>
                Exercise {currentWorkout.currentExerciseIndex + 1} of {currentWorkout.exercises.length}
              </CardDescription>
            </div>
            <Badge variant={currentWorkout.status === 'active' ? 'default' : 'secondary'}>
              {currentWorkout.status}
            </Badge>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>
      </Card>

      {/* Timer and Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-2xl font-mono font-bold">{formatTime(timer)}</div>
                <div className="text-sm text-muted-foreground">Workout Time</div>
              </div>
              
              {isResting && (
                <div className="text-center">
                  <div className="text-xl font-mono font-bold text-orange-500">{formatTime(restTimer)}</div>
                  <div className="text-sm text-muted-foreground">Rest Time</div>
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              {currentWorkout.status === 'planned' && (
                <Button onClick={startWorkout} className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  Start Workout
                </Button>
              )}
              
              {currentWorkout.status === 'active' && (
                <Button onClick={pauseWorkout} variant="outline" className="flex items-center gap-2">
                  <Pause className="h-4 w-4" />
                  Pause
                </Button>
              )}
              
              {currentWorkout.status === 'paused' && (
                <Button onClick={resumeWorkout} className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  Resume
                </Button>
              )}
              
              <Button 
                onClick={() => setShowCompleteDialog(true)} 
                variant="destructive" 
                className="flex items-center gap-2"
              >
                <Square className="h-4 w-4" />
                Finish
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Exercise */}
      {currentExercise && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{currentExercise.name}</span>
              <Badge variant="outline">{currentExercise.category}</Badge>
            </CardTitle>
            <CardDescription>
              {currentExercise.muscleGroup} • Set {currentWorkout.currentSet} of {currentExercise.sets || 1}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Exercise Input */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="weight">Weight (lbs)</Label>
                <Input
                  id="weight"
                  type="number"
                  value={exerciseData[`${currentWorkout.currentExerciseIndex}-${currentWorkout.currentSet}`]?.weight || currentExercise.weight || ''}
                  onChange={(e) => updateExerciseData(
                    currentWorkout.currentExerciseIndex, 
                    currentWorkout.currentSet, 
                    'weight', 
                    parseInt(e.target.value) || 0
                  )}
                  placeholder="Enter weight"
                />
              </div>
              
              <div>
                <Label htmlFor="reps">Reps</Label>
                <Input
                  id="reps"
                  type="number"
                  value={exerciseData[`${currentWorkout.currentExerciseIndex}-${currentWorkout.currentSet}`]?.reps || currentExercise.reps || ''}
                  onChange={(e) => updateExerciseData(
                    currentWorkout.currentExerciseIndex, 
                    currentWorkout.currentSet, 
                    'reps', 
                    parseInt(e.target.value) || 0
                  )}
                  placeholder="Enter reps"
                />
              </div>
            </div>
            
            {/* Set Controls */}
            <div className="flex gap-2 justify-center">
              <Button 
                onClick={previousExercise} 
                variant="outline" 
                disabled={currentWorkout.currentExerciseIndex === 0}
                className="flex items-center gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Previous
              </Button>
              
              <Button 
                onClick={completeSet} 
                className="flex items-center gap-2"
                disabled={!exerciseData[`${currentWorkout.currentExerciseIndex}-${currentWorkout.currentSet}`]?.weight || 
                         !exerciseData[`${currentWorkout.currentExerciseIndex}-${currentWorkout.currentSet}`]?.reps}
              >
                <Check className="h-4 w-4" />
                Complete Set
              </Button>
              
              <Button 
                onClick={nextExercise} 
                variant="outline"
                className="flex items-center gap-2"
              >
                Skip
                <Target className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exercise List */}
      <Card>
        <CardHeader>
          <CardTitle>Exercise List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {currentWorkout.exercises.map((exercise, index) => {
              const isActive = index === currentWorkout.currentExerciseIndex;
              const completedSets = Object.entries(exerciseData)
                .filter(([key, data]) => key.startsWith(`${index}-`) && data.completed)
                .length;
              
              return (
                <div 
                  key={exercise.id} 
                  className={`p-3 rounded-lg border ${isActive ? 'border-primary bg-primary/5' : 'border-border'}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{exercise.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {exercise.sets} sets × {exercise.reps} reps
                        {exercise.weight && ` @ ${exercise.weight} lbs`}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge variant={completedSets === exercise.sets ? 'default' : 'secondary'}>
                        {completedSets}/{exercise.sets || 1}
                      </Badge>
                      {isActive && <Badge variant="outline">Current</Badge>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Complete Workout Dialog */}
      <Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Workout</DialogTitle>
            <DialogDescription>
              Great job! You've completed your workout. Add any notes about your session.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="notes">Workout Notes</Label>
              <textarea
                id="notes"
                className="w-full p-2 border rounded-md"
                rows={3}
                value={workoutNotes}
                onChange={(e) => setWorkoutNotes(e.target.value)}
                placeholder="How did the workout feel? Any observations?"
              />
            </div>
            
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowCompleteDialog(false)}>
                Continue Workout
              </Button>
              <Button onClick={finishWorkout}>
                Complete Workout
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}