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
import { Plus, Search, Filter, Dumbbell, Target, Clock, Edit, Trash2, Star, StarOff } from 'lucide-react';
import { ExerciseManager } from '@/components/ExerciseManager';

interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  instructions: string;
  tips?: string;
  isFavorite: boolean;
  createdAt: Date;
  lastUsed?: Date;
  timesUsed: number;
}

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [newExercise, setNewExercise] = useState<Partial<Exercise>>({
    name: '',
    category: '',
    muscleGroups: [],
    equipment: '',
    difficulty: 'beginner',
    instructions: '',
    tips: '',
    isFavorite: false
  });

  // Load exercises from localStorage on component mount
  useEffect(() => {
    const savedExercises = localStorage.getItem('fitness-exercises');
    if (savedExercises) {
      const parsedExercises = JSON.parse(savedExercises).map((exercise: any) => ({
        ...exercise,
        createdAt: new Date(exercise.createdAt),
        lastUsed: exercise.lastUsed ? new Date(exercise.lastUsed) : undefined
      }));
      setExercises(parsedExercises);
    } else {
      // Initialize with some default exercises
      const defaultExercises: Exercise[] = [
        {
          id: '1',
          name: 'Push-ups',
          category: 'Strength',
          muscleGroups: ['Chest', 'Shoulders', 'Triceps'],
          equipment: 'Bodyweight',
          difficulty: 'beginner',
          instructions: '1. Start in a plank position with hands shoulder-width apart\n2. Lower your body until chest nearly touches the floor\n3. Push back up to starting position\n4. Repeat for desired reps',
          tips: 'Keep your core tight and maintain a straight line from head to heels',
          isFavorite: false,
          createdAt: new Date(),
          timesUsed: 0
        },
        {
          id: '2',
          name: 'Squats',
          category: 'Strength',
          muscleGroups: ['Quadriceps', 'Glutes', 'Hamstrings'],
          equipment: 'Bodyweight',
          difficulty: 'beginner',
          instructions: '1. Stand with feet shoulder-width apart\n2. Lower your body by bending knees and hips\n3. Go down until thighs are parallel to floor\n4. Push through heels to return to start',
          tips: 'Keep your chest up and knees tracking over your toes',
          isFavorite: true,
          createdAt: new Date(),
          timesUsed: 5
        },
        {
          id: '3',
          name: 'Deadlifts',
          category: 'Strength',
          muscleGroups: ['Hamstrings', 'Glutes', 'Lower Back'],
          equipment: 'Barbell',
          difficulty: 'intermediate',
          instructions: '1. Stand with feet hip-width apart, bar over mid-foot\n2. Bend at hips and knees to grip the bar\n3. Keep chest up and back straight\n4. Drive through heels to lift the bar',
          tips: 'Keep the bar close to your body throughout the movement',
          isFavorite: false,
          createdAt: new Date(),
          timesUsed: 3
        }
      ];
      setExercises(defaultExercises);
      localStorage.setItem('fitness-exercises', JSON.stringify(defaultExercises));
    }
  }, []);

  // Filter exercises based on search and filter criteria
  useEffect(() => {
    let filtered = exercises;

    if (searchTerm) {
      filtered = filtered.filter(exercise =>
        exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exercise.muscleGroups.some(muscle => 
          muscle.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        exercise.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(exercise => exercise.category === selectedCategory);
    }

    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter(exercise => exercise.difficulty === selectedDifficulty);
    }

    if (selectedMuscleGroup !== 'all') {
      filtered = filtered.filter(exercise => 
        exercise.muscleGroups.includes(selectedMuscleGroup)
      );
    }

    setFilteredExercises(filtered);
  }, [exercises, searchTerm, selectedCategory, selectedDifficulty, selectedMuscleGroup]);

  const saveExercises = (updatedExercises: Exercise[]) => {
    setExercises(updatedExercises);
    localStorage.setItem('fitness-exercises', JSON.stringify(updatedExercises));
  };

  const createExercise = () => {
    if (!newExercise.name || !newExercise.category) return;

    const exercise: Exercise = {
      id: Date.now().toString(),
      name: newExercise.name,
      category: newExercise.category,
      muscleGroups: newExercise.muscleGroups || [],
      equipment: newExercise.equipment || '',
      difficulty: newExercise.difficulty || 'beginner',
      instructions: newExercise.instructions || '',
      tips: newExercise.tips || '',
      isFavorite: false,
      createdAt: new Date(),
      timesUsed: 0
    };

    const updatedExercises = [...exercises, exercise];
    saveExercises(updatedExercises);
    setNewExercise({
      name: '',
      category: '',
      muscleGroups: [],
      equipment: '',
      difficulty: 'beginner',
      instructions: '',
      tips: '',
      isFavorite: false
    });
    setShowCreateDialog(false);
  };

  const updateExercise = (updatedExercise: Exercise) => {
    const updatedExercises = exercises.map(exercise =>
      exercise.id === updatedExercise.id ? updatedExercise : exercise
    );
    saveExercises(updatedExercises);
    setEditingExercise(null);
  };

  const deleteExercise = (exerciseId: string) => {
    const updatedExercises = exercises.filter(exercise => exercise.id !== exerciseId);
    saveExercises(updatedExercises);
  };

  const toggleFavorite = (exerciseId: string) => {
    const updatedExercises = exercises.map(exercise =>
      exercise.id === exerciseId 
        ? { ...exercise, isFavorite: !exercise.isFavorite }
        : exercise
    );
    saveExercises(updatedExercises);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = [...new Set(exercises.map(e => e.category))];
  const muscleGroups = [...new Set(exercises.flatMap(e => e.muscleGroups))];

  const CreateExerciseForm = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="exercise-name">Exercise Name</Label>
        <Input
          id="exercise-name"
          value={newExercise.name || ''}
          onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
          placeholder="Enter exercise name"
        />
      </div>

      <div>
        <Label htmlFor="exercise-category">Category</Label>
        <Select
          value={newExercise.category || ''}
          onValueChange={(value) => setNewExercise({ ...newExercise, category: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Strength">Strength</SelectItem>
            <SelectItem value="Cardio">Cardio</SelectItem>
            <SelectItem value="Flexibility">Flexibility</SelectItem>
            <SelectItem value="Balance">Balance</SelectItem>
            <SelectItem value="Sports">Sports</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="exercise-equipment">Equipment</Label>
        <Input
          id="exercise-equipment"
          value={newExercise.equipment || ''}
          onChange={(e) => setNewExercise({ ...newExercise, equipment: e.target.value })}
          placeholder="e.g., Barbell, Dumbbells, Bodyweight"
        />
      </div>

      <div>
        <Label htmlFor="exercise-difficulty">Difficulty</Label>
        <Select
          value={newExercise.difficulty || 'beginner'}
          onValueChange={(value: 'beginner' | 'intermediate' | 'advanced') => 
            setNewExercise({ ...newExercise, difficulty: value })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
            <SelectItem value="advanced">Advanced</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="exercise-muscles">Muscle Groups (comma-separated)</Label>
        <Input
          id="exercise-muscles"
          value={newExercise.muscleGroups?.join(', ') || ''}
          onChange={(e) => setNewExercise({ 
            ...newExercise, 
            muscleGroups: e.target.value.split(',').map(m => m.trim()).filter(m => m)
          })}
          placeholder="e.g., Chest, Shoulders, Triceps"
        />
      </div>

      <div>
        <Label htmlFor="exercise-instructions">Instructions</Label>
        <Textarea
          id="exercise-instructions"
          value={newExercise.instructions || ''}
          onChange={(e) => setNewExercise({ ...newExercise, instructions: e.target.value })}
          placeholder="Step-by-step instructions..."
          rows={4}
        />
      </div>

      <div>
        <Label htmlFor="exercise-tips">Tips (optional)</Label>
        <Textarea
          id="exercise-tips"
          value={newExercise.tips || ''}
          onChange={(e) => setNewExercise({ ...newExercise, tips: e.target.value })}
          placeholder="Additional tips and form cues..."
          rows={2}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button onClick={createExercise} className="flex-1">
          Create Exercise
        </Button>
        <Button 
          variant="outline" 
          onClick={() => setShowCreateDialog(false)}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Exercise Library</h1>
          <p className="text-muted-foreground">
            Manage your exercise database and discover new movements
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Exercise
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Exercise</DialogTitle>
              <DialogDescription>
                Add a new exercise to your library with detailed instructions and tips.
              </DialogDescription>
            </DialogHeader>
            <CreateExerciseForm />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search Exercises</Label>
              <Input
                id="search"
                placeholder="Search by name, muscle, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="category-filter">Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="difficulty-filter">Difficulty</Label>
              <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="muscle-filter">Muscle Group</Label>
              <Select value={selectedMuscleGroup} onValueChange={setSelectedMuscleGroup}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Muscles</SelectItem>
                  {muscleGroups.map(muscle => (
                    <SelectItem key={muscle} value={muscle}>{muscle}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Exercise Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Exercises</p>
                <p className="text-2xl font-bold">{exercises.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-sm text-muted-foreground">Favorites</p>
                <p className="text-2xl font-bold">
                  {exercises.filter(e => e.isFavorite).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Categories</p>
                <p className="text-2xl font-bold">{categories.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Most Used</p>
                <p className="text-sm font-medium">
                  {exercises.length > 0 
                    ? exercises.reduce((prev, current) => 
                        prev.timesUsed > current.timesUsed ? prev : current
                      ).name
                    : 'None'
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Exercise Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExercises.map((exercise) => (
          <Card key={exercise.id} className="exercise-card">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2">
                    {exercise.name}
                    {exercise.isFavorite && (
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    )}
                  </CardTitle>
                  <CardDescription>{exercise.category}</CardDescription>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleFavorite(exercise.id)}
                  >
                    {exercise.isFavorite ? (
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    ) : (
                      <StarOff className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingExercise(exercise)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteExercise(exercise.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  {exercise.muscleGroups.map((muscle) => (
                    <Badge key={muscle} variant="secondary" className="text-xs">
                      {muscle}
                    </Badge>
                  ))}
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Equipment:</span>
                  <span>{exercise.equipment || 'None'}</span>
                </div>

                <div className="flex justify-between items-center">
                  <Badge className={getDifficultyColor(exercise.difficulty)}>
                    {exercise.difficulty}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Used {exercise.timesUsed} times
                  </span>
                </div>

                {exercise.instructions && (
                  <div className="text-sm">
                    <p className="font-medium mb-1">Instructions:</p>
                    <p className="text-muted-foreground line-clamp-3">
                      {exercise.instructions}
                    </p>
                  </div>
                )}

                {exercise.tips && (
                  <div className="text-sm">
                    <p className="font-medium mb-1">Tips:</p>
                    <p className="text-muted-foreground line-clamp-2">
                      {exercise.tips}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredExercises.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Dumbbell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No exercises found</h3>
            <p className="text-muted-foreground mb-4">
              {exercises.length === 0 
                ? "Start building your exercise library by adding your first exercise."
                : "Try adjusting your search or filter criteria."
              }
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Exercise
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Edit Exercise Dialog */}
      {editingExercise && (
        <ExerciseManager
          exercise={editingExercise}
          onSave={updateExercise}
          onCancel={() => setEditingExercise(null)}
        />
      )}
    </div>
  );
}