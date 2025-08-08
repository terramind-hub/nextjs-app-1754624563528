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
import { Plus, Search, Filter, Dumbbell, Target, Clock, Edit, Trash2, Star, StarOff, MoreVertical, Copy } from 'lucide-react';

interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
  description: string;
  instructions: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipment: string[];
  duration?: number;
  sets?: number;
  reps?: number;
  weight?: number;
  restTime?: number;
  isFavorite?: boolean;
  createdAt: Date;
  lastUsed?: Date;
  timesUsed: number;
}

interface ExerciseManagerProps {
  exercises: Exercise[];
  onExerciseUpdate: (exercises: Exercise[]) => void;
  onExerciseSelect?: (exercise: Exercise) => void;
  selectionMode?: boolean;
  selectedExercises?: string[];
}

export default function ExerciseManager({
  exercises,
  onExerciseUpdate,
  onExerciseSelect,
  selectionMode = false,
  selectedExercises = []
}: ExerciseManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [muscleGroupFilter, setMuscleGroupFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [newExercise, setNewExercise] = useState<Partial<Exercise>>({
    name: '',
    category: '',
    muscleGroups: [],
    description: '',
    instructions: [''],
    difficulty: 'beginner',
    equipment: [],
    sets: 3,
    reps: 10,
    restTime: 60
  });

  // Filter and sort exercises
  const filteredExercises = exercises
    .filter(exercise => {
      const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           exercise.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || exercise.category === categoryFilter;
      const matchesDifficulty = difficultyFilter === 'all' || exercise.difficulty === difficultyFilter;
      const matchesMuscleGroup = muscleGroupFilter === 'all' || 
                                exercise.muscleGroups.includes(muscleGroupFilter);
      
      return matchesSearch && matchesCategory && matchesDifficulty && matchesMuscleGroup;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'difficulty':
          const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
          return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
        case 'category':
          return a.category.localeCompare(b.category);
        case 'lastUsed':
          return (b.lastUsed?.getTime() || 0) - (a.lastUsed?.getTime() || 0);
        case 'timesUsed':
          return b.timesUsed - a.timesUsed;
        case 'favorites':
          return (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0);
        default:
          return 0;
      }
    });

  const categories = Array.from(new Set(exercises.map(e => e.category))).filter(Boolean);
  const muscleGroups = Array.from(new Set(exercises.flatMap(e => e.muscleGroups))).filter(Boolean);

  const createExercise = () => {
    if (!newExercise.name || !newExercise.category) return;

    const exercise: Exercise = {
      id: Date.now().toString(),
      name: newExercise.name,
      category: newExercise.category,
      muscleGroups: newExercise.muscleGroups || [],
      description: newExercise.description || '',
      instructions: newExercise.instructions?.filter(i => i.trim()) || [],
      difficulty: newExercise.difficulty || 'beginner',
      equipment: newExercise.equipment || [],
      sets: newExercise.sets,
      reps: newExercise.reps,
      restTime: newExercise.restTime,
      createdAt: new Date(),
      timesUsed: 0,
      isFavorite: false
    };

    onExerciseUpdate([...exercises, exercise]);
    setNewExercise({
      name: '',
      category: '',
      muscleGroups: [],
      description: '',
      instructions: [''],
      difficulty: 'beginner',
      equipment: [],
      sets: 3,
      reps: 10,
      restTime: 60
    });
    setShowCreateDialog(false);
  };

  const updateExercise = (updatedExercise: Exercise) => {
    const updatedExercises = exercises.map(exercise =>
      exercise.id === updatedExercise.id ? updatedExercise : exercise
    );
    onExerciseUpdate(updatedExercises);
    setEditingExercise(null);
  };

  const deleteExercise = (exerciseId: string) => {
    const updatedExercises = exercises.filter(exercise => exercise.id !== exerciseId);
    onExerciseUpdate(updatedExercises);
  };

  const toggleFavorite = (exerciseId: string) => {
    const updatedExercises = exercises.map(exercise =>
      exercise.id === exerciseId
        ? { ...exercise, isFavorite: !exercise.isFavorite }
        : exercise
    );
    onExerciseUpdate(updatedExercises);
  };

  const duplicateExercise = (exercise: Exercise) => {
    const duplicated: Exercise = {
      ...exercise,
      id: Date.now().toString(),
      name: `${exercise.name} (Copy)`,
      createdAt: new Date(),
      timesUsed: 0,
      isFavorite: false
    };
    onExerciseUpdate([...exercises, duplicated]);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const addInstruction = () => {
    setNewExercise({
      ...newExercise,
      instructions: [...(newExercise.instructions || []), '']
    });
  };

  const updateInstruction = (index: number, value: string) => {
    const instructions = [...(newExercise.instructions || [])];
    instructions[index] = value;
    setNewExercise({ ...newExercise, instructions });
  };

  const removeInstruction = (index: number) => {
    const instructions = (newExercise.instructions || []).filter((_, i) => i !== index);
    setNewExercise({ ...newExercise, instructions });
  };

  const addMuscleGroup = (muscleGroup: string) => {
    if (!newExercise.muscleGroups?.includes(muscleGroup)) {
      setNewExercise({
        ...newExercise,
        muscleGroups: [...(newExercise.muscleGroups || []), muscleGroup]
      });
    }
  };

  const removeMuscleGroup = (muscleGroup: string) => {
    setNewExercise({
      ...newExercise,
      muscleGroups: (newExercise.muscleGroups || []).filter(mg => mg !== muscleGroup)
    });
  };

  const addEquipment = (equipment: string) => {
    if (!newExercise.equipment?.includes(equipment)) {
      setNewExercise({
        ...newExercise,
        equipment: [...(newExercise.equipment || []), equipment]
      });
    }
  };

  const removeEquipment = (equipment: string) => {
    setNewExercise({
      ...newExercise,
      equipment: (newExercise.equipment || []).filter(eq => eq !== equipment)
    });
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search exercises..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Exercise
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Exercise</DialogTitle>
                <DialogDescription>
                  Add a new exercise to your library
                </DialogDescription>
              </DialogHeader>
              <CreateExerciseForm />
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>

          <Select value={muscleGroupFilter} onValueChange={setMuscleGroupFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Muscle Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Muscles</SelectItem>
              {muscleGroups.map(muscle => (
                <SelectItem key={muscle} value={muscle}>{muscle}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="difficulty">Difficulty</SelectItem>
              <SelectItem value="category">Category</SelectItem>
              <SelectItem value="lastUsed">Last Used</SelectItem>
              <SelectItem value="timesUsed">Most Used</SelectItem>
              <SelectItem value="favorites">Favorites</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Exercise Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredExercises.map((exercise) => (
          <Card 
            key={exercise.id} 
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectionMode && selectedExercises.includes(exercise.id)
                ? 'ring-2 ring-primary bg-primary/5'
                : ''
            }`}
            onClick={() => selectionMode && onExerciseSelect?.(exercise)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Dumbbell className="h-4 w-4" />
                    {exercise.name}
                    {exercise.isFavorite && (
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    )}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {exercise.category}
                  </CardDescription>
                </div>
                {!selectionMode && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(exercise.id);
                      }}
                    >
                      {exercise.isFavorite ? (
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      ) : (
                        <StarOff className="h-4 w-4" />
                      )}
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Exercise Actions</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-2">
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => setEditingExercise(exercise)}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Exercise
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => duplicateExercise(exercise)}
                          >
                            <Copy className="h-4 w-4 mr-2" />
                            Duplicate Exercise
                          </Button>
                          <Button
                            variant="destructive"
                            className="w-full justify-start"
                            onClick={() => deleteExercise(exercise.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Exercise
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {exercise.description}
                </p>

                <div className="flex flex-wrap gap-1">
                  <Badge className={getDifficultyColor(exercise.difficulty)}>
                    {exercise.difficulty}
                  </Badge>
                  {exercise.muscleGroups.slice(0, 2).map(muscle => (
                    <Badge key={muscle} variant="secondary">
                      {muscle}
                    </Badge>
                  ))}
                  {exercise.muscleGroups.length > 2 && (
                    <Badge variant="secondary">
                      +{exercise.muscleGroups.length - 2}
                    </Badge>
                  )}
                </div>

                {(exercise.sets || exercise.reps || exercise.restTime) && (
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    {exercise.sets && (
                      <div className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        {exercise.sets} sets
                      </div>
                    )}
                    {exercise.reps && (
                      <div className="flex items-center gap-1">
                        <Dumbbell className="h-3 w-3" />
                        {exercise.reps} reps
                      </div>
                    )}
                    {exercise.restTime && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {exercise.restTime}s
                      </div>
                    )}
                  </div>
                )}

                {exercise.timesUsed > 0 && (
                  <div className="text-xs text-muted-foreground">
                    Used {exercise.timesUsed} times
                    {exercise.lastUsed && (
                      <span> • Last: {exercise.lastUsed.toLocaleDateString()}</span>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredExercises.length === 0 && (
        <div className="text-center py-12">
          <Dumbbell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No exercises found</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm || categoryFilter !== 'all' || difficultyFilter !== 'all' || muscleGroupFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Create your first exercise to get started'
            }
          </p>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Exercise
          </Button>
        </div>
      )}

      {/* Create Exercise Form */}
      function CreateExerciseForm() {
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Exercise Name *</Label>
                <Input
                  id="name"
                  value={newExercise.name}
                  onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                  placeholder="e.g., Push-ups"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={newExercise.category}
                  onValueChange={(value) => setNewExercise({ ...newExercise, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="strength">Strength</SelectItem>
                    <SelectItem value="cardio">Cardio</SelectItem>
                    <SelectItem value="flexibility">Flexibility</SelectItem>
                    <SelectItem value="balance">Balance</SelectItem>
                    <SelectItem value="sports">Sports</SelectItem>
                    <SelectItem value="rehabilitation">Rehabilitation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newExercise.description}
                onChange={(e) => setNewExercise({ ...newExercise, description: e.target.value })}
                placeholder="Brief description of the exercise"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Instructions</Label>
              {(newExercise.instructions || []).map((instruction, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={instruction}
                    onChange={(e) => updateInstruction(index, e.target.value)}
                    placeholder={`Step ${index + 1}`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeInstruction(index)}
                    disabled={(newExercise.instructions || []).length <= 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addInstruction}>
                <Plus className="h-4 w-4 mr-2" />
                Add Step
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select
                  value={newExercise.difficulty}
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
              <div className="space-y-2">
                <Label htmlFor="sets">Sets</Label>
                <Input
                  id="sets"
                  type="number"
                  value={newExercise.sets || ''}
                  onChange={(e) => setNewExercise({ ...newExercise, sets: parseInt(e.target.value) || undefined })}
                  placeholder="3"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reps">Reps</Label>
                <Input
                  id="reps"
                  type="number"
                  value={newExercise.reps || ''}
                  onChange={(e) => setNewExercise({ ...newExercise, reps: parseInt(e.target.value) || undefined })}
                  placeholder="10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="restTime">Rest Time (seconds)</Label>
              <Input
                id="restTime"
                type="number"
                value={newExercise.restTime || ''}
                onChange={(e) => setNewExercise({ ...newExercise, restTime: parseInt(e.target.value) || undefined })}
                placeholder="60"
              />
            </div>

            <div className="space-y-2">
              <Label>Muscle Groups</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {(newExercise.muscleGroups || []).map(muscle => (
                  <Badge key={muscle} variant="secondary" className="cursor-pointer">
                    {muscle}
                    <button
                      type="button"
                      onClick={() => removeMuscleGroup(muscle)}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
              <Select onValueChange={addMuscleGroup}>
                <SelectTrigger>
                  <SelectValue placeholder="Add muscle group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="chest">Chest</SelectItem>
                  <SelectItem value="back">Back</SelectItem>
                  <SelectItem value="shoulders">Shoulders</SelectItem>
                  <SelectItem value="arms">Arms</SelectItem>
                  <SelectItem value="legs">Legs</SelectItem>
                  <SelectItem value="core">Core</SelectItem>
                  <SelectItem value="glutes">Glutes</SelectItem>
                  <SelectItem value="calves">Calves</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Equipment</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {(newExercise.equipment || []).map(equipment => (
                  <Badge key={equipment} variant="outline" className="cursor-pointer">
                    {equipment}
                    <button
                      type="button"
                      onClick={() => removeEquipment(equipment)}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
              <Select onValueChange={addEquipment}>
                <SelectTrigger>
                  <SelectValue placeholder="Add equipment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Equipment</SelectItem>
                  <SelectItem value="dumbbells">Dumbbells</SelectItem>
                  <SelectItem value="barbell">Barbell</SelectItem>
                  <SelectItem value="resistance-bands">Resistance Bands</SelectItem>
                  <SelectItem value="kettlebell">Kettlebell</SelectItem>
                  <SelectItem value="pull-up-bar">Pull-up Bar</SelectItem>
                  <SelectItem value="bench">Bench</SelectItem>
                  <SelectItem value="cable-machine">Cable Machine</SelectItem>
                  <SelectItem value="medicine-ball">Medicine Ball</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={createExercise} disabled={!newExercise.name || !newExercise.category}>
                Create Exercise
              </Button>
            </div>
          </div>
        );
      }
    </div>
  );
}