'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Play, Pause, Square, Clock, Calendar, Dumbbell, Trash2, Edit } from 'lucide-react';
import { WorkoutTracker } from '@/components/WorkoutTracker';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  duration?: number;
  restTime?: number;
  notes?: string;
}

interface Workout {
  id: string;
  name: string;
  date: string;
  duration: number;
  exercises: Exercise[];
  status: 'planned' | 'in-progress' | 'completed';
  notes?: string;
}

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState('all');

  // Load workouts from localStorage on component mount
  useEffect(() => {
    const savedWorkouts = localStorage.getItem('fitness-workouts');
    if (savedWorkouts) {
      const parsedWorkouts = JSON.parse(savedWorkouts);
      setWorkouts(parsedWorkouts);
      
      // Check for active workout
      const active = parsedWorkouts.find((w: Workout) => w.status === 'in-progress');
      if (active) {
        setActiveWorkout(active);
      }
    }
  }, []);

  // Save workouts to localStorage whenever workouts change
  useEffect(() => {
    localStorage.setItem('fitness-workouts', JSON.stringify(workouts));
  }, [workouts]);

  const createWorkout = (workoutData: Omit<Workout, 'id' | 'date' | 'duration' | 'status'>) => {
    const newWorkout: Workout = {
      ...workoutData,
      id: Date.now().toString(),
      date: new Date().toISOString(),
      duration: 0,
      status: 'planned'
    };
    
    setWorkouts(prev => [newWorkout, ...prev]);
    setIsCreateDialogOpen(false);
  };

  const startWorkout = (workout: Workout) => {
    const updatedWorkout = { ...workout, status: 'in-progress' as const };
    setWorkouts(prev => prev.map(w => w.id === workout.id ? updatedWorkout : w));
    setActiveWorkout(updatedWorkout);
  };

  const completeWorkout = (workoutId: string, duration: number) => {
    setWorkouts(prev => prev.map(w => 
      w.id === workoutId 
        ? { ...w, status: 'completed' as const, duration }
        : w
    ));
    setActiveWorkout(null);
  };

  const deleteWorkout = (workoutId: string) => {
    setWorkouts(prev => prev.filter(w => w.id !== workoutId));
    if (activeWorkout?.id === workoutId) {
      setActiveWorkout(null);
    }
  };

  const filteredWorkouts = workouts.filter(workout => {
    switch (selectedTab) {
      case 'active':
        return workout.status === 'in-progress';
      case 'completed':
        return workout.status === 'completed';
      case 'planned':
        return workout.status === 'planned';
      default:
        return true;
    }
  });

  const getStatusColor = (status: Workout['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in-progress':
        return 'bg-blue-500';
      case 'planned':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Workouts</h1>
          <p className="text-muted-foreground">Track and manage your workout sessions</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Workout
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Workout</DialogTitle>
              <DialogDescription>
                Plan your workout session with exercises and sets
              </DialogDescription>
            </DialogHeader>
            <CreateWorkoutForm onSubmit={createWorkout} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Workout Tracker */}
      {activeWorkout && (
        <div className="mb-8">
          <WorkoutTracker 
            workout={activeWorkout}
            onComplete={(duration) => completeWorkout(activeWorkout.id, duration)}
            onUpdate={(updatedWorkout) => {
              setWorkouts(prev => prev.map(w => w.id === updatedWorkout.id ? updatedWorkout : w));
              setActiveWorkout(updatedWorkout);
            }}
          />
        </div>
      )}

      {/* Workout Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="mb-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All ({workouts.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({workouts.filter(w => w.status === 'in-progress').length})</TabsTrigger>
          <TabsTrigger value="planned">Planned ({workouts.filter(w => w.status === 'planned').length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({workouts.filter(w => w.status === 'completed').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Workouts Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredWorkouts.map((workout) => (
          <Card key={workout.id} className="fitness-card">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{workout.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(workout.date).toLocaleDateString()}
                  </CardDescription>
                </div>
                <Badge className={`${getStatusColor(workout.status)} text-white`}>
                  {workout.status}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Dumbbell className="w-4 h-4" />
                  {workout.exercises.length} exercises
                </div>
                {workout.duration > 0 && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatDuration(workout.duration)}
                  </div>
                )}
              </div>

              {workout.exercises.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Exercises:</p>
                  <div className="flex flex-wrap gap-1">
                    {workout.exercises.slice(0, 3).map((exercise) => (
                      <Badge key={exercise.id} variant="secondary" className="text-xs">
                        {exercise.name}
                      </Badge>
                    ))}
                    {workout.exercises.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{workout.exercises.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {workout.notes && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {workout.notes}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                {workout.status === 'planned' && (
                  <Button 
                    onClick={() => startWorkout(workout)}
                    className="flex-1"
                    disabled={!!activeWorkout}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start
                  </Button>
                )}
                
                {workout.status === 'in-progress' && (
                  <Button variant="outline" className="flex-1" disabled>
                    <Pause className="w-4 h-4 mr-2" />
                    In Progress
                  </Button>
                )}

                {workout.status === 'completed' && (
                  <Button variant="outline" className="flex-1" disabled>
                    <Square className="w-4 h-4 mr-2" />
                    Completed
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => deleteWorkout(workout.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredWorkouts.length === 0 && (
        <div className="text-center py-12">
          <Dumbbell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No workouts found</h3>
          <p className="text-muted-foreground mb-4">
            {selectedTab === 'all' 
              ? "Create your first workout to get started"
              : `No ${selectedTab} workouts available`
            }
          </p>
          {selectedTab === 'all' && (
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Workout
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function CreateWorkoutForm({ onSubmit }: { onSubmit: (workout: Omit<Workout, 'id' | 'date' | 'duration' | 'status'>) => void }) {
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      notes: notes.trim(),
      exercises
    });

    // Reset form
    setName('');
    setNotes('');
    setExercises([]);
  };

  const addExercise = () => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: '',
      sets: 3,
      reps: 10,
      weight: 0,
      restTime: 60
    };
    setExercises(prev => [...prev, newExercise]);
  };

  const updateExercise = (id: string, updates: Partial<Exercise>) => {
    setExercises(prev => prev.map(ex => ex.id === id ? { ...ex, ...updates } : ex));
  };

  const removeExercise = (id: string) => {
    setExercises(prev => prev.filter(ex => ex.id !== id));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="workout-name">Workout Name</Label>
        <Input
          id="workout-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Upper Body Strength"
          required
        />
      </div>

      <div>
        <Label htmlFor="workout-notes">Notes (optional)</Label>
        <Textarea
          id="workout-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any additional notes about this workout..."
          rows={3}
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <Label>Exercises</Label>
          <Button type="button" variant="outline" size="sm" onClick={addExercise}>
            <Plus className="w-4 h-4 mr-1" />
            Add Exercise
          </Button>
        </div>

        <div className="space-y-3 max-h-60 overflow-y-auto">
          {exercises.map((exercise) => (
            <div key={exercise.id} className="border rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center">
                <Input
                  value={exercise.name}
                  onChange={(e) => updateExercise(exercise.id, { name: e.target.value })}
                  placeholder="Exercise name"
                  className="flex-1 mr-2"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeExercise(exercise.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-xs">Sets</Label>
                  <Input
                    type="number"
                    value={exercise.sets}
                    onChange={(e) => updateExercise(exercise.id, { sets: parseInt(e.target.value) || 0 })}
                    min="1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Reps</Label>
                  <Input
                    type="number"
                    value={exercise.reps}
                    onChange={(e) => updateExercise(exercise.id, { reps: parseInt(e.target.value) || 0 })}
                    min="1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Weight (lbs)</Label>
                  <Input
                    type="number"
                    value={exercise.weight || ''}
                    onChange={(e) => updateExercise(exercise.id, { weight: parseInt(e.target.value) || 0 })}
                    min="0"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="flex-1">
          Create Workout
        </Button>
      </div>
    </form>
  );
}