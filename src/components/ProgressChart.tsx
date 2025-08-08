'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, Minus, BarChart3, LineChart, Calendar, Target, Activity } from 'lucide-react';

interface ProgressData {
  date: string;
  workouts: number;
  duration: number;
  exercises: number;
  weight?: number;
  reps?: number;
}

interface ExerciseProgress {
  name: string;
  data: ProgressData[];
  improvement: number;
  category: string;
}

interface ProgressChartProps {
  data?: ProgressData[];
  exerciseData?: ExerciseProgress[];
  timeRange?: 'week' | 'month' | '3months' | 'year';
  chartType?: 'line' | 'bar' | 'area';
}

export default function ProgressChart({ 
  data = [], 
  exerciseData = [], 
  timeRange = 'month',
  chartType = 'line' 
}: ProgressChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<'workouts' | 'duration' | 'exercises' | 'weight'>('workouts');
  const [selectedExercise, setSelectedExercise] = useState<string>('all');
  const [chartData, setChartData] = useState<ProgressData[]>([]);

  useEffect(() => {
    // Filter and process data based on time range
    const now = new Date();
    const timeRanges = {
      week: 7,
      month: 30,
      '3months': 90,
      year: 365
    };

    const daysBack = timeRanges[timeRange];
    const startDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));

    const filteredData = data.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= startDate && itemDate <= now;
    });

    setChartData(filteredData);
  }, [data, timeRange]);

  const getMetricValue = (item: ProgressData, metric: string): number => {
    switch (metric) {
      case 'workouts':
        return item.workouts;
      case 'duration':
        return item.duration;
      case 'exercises':
        return item.exercises;
      case 'weight':
        return item.weight || 0;
      default:
        return 0;
    }
  };

  const calculateTrend = (data: ProgressData[], metric: string): number => {
    if (data.length < 2) return 0;
    
    const recent = data.slice(-7); // Last 7 data points
    const previous = data.slice(-14, -7); // Previous 7 data points
    
    if (recent.length === 0 || previous.length === 0) return 0;
    
    const recentAvg = recent.reduce((sum, item) => sum + getMetricValue(item, metric), 0) / recent.length;
    const previousAvg = previous.reduce((sum, item) => sum + getMetricValue(item, metric), 0) / previous.length;
    
    if (previousAvg === 0) return 0;
    
    return ((recentAvg - previousAvg) / previousAvg) * 100;
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 5) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend < -5) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const getTrendColor = (trend: number): string => {
    if (trend > 5) return 'text-green-500';
    if (trend < -5) return 'text-red-500';
    return 'text-gray-500';
  };

  const formatMetricValue = (value: number, metric: string): string => {
    switch (metric) {
      case 'duration':
        const hours = Math.floor(value / 60);
        const minutes = value % 60;
        return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
      case 'weight':
        return `${value}kg`;
      default:
        return value.toString();
    }
  };

  const maxValue = Math.max(...chartData.map(item => getMetricValue(item, selectedMetric)));
  const trend = calculateTrend(chartData, selectedMetric);

  // Simple chart visualization using CSS
  const renderChart = () => {
    if (chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No data available for the selected time range</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Chart Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold capitalize">{selectedMetric} Progress</h3>
            {getTrendIcon(trend)}
            <span className={`text-sm font-medium ${getTrendColor(trend)}`}>
              {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
            </span>
          </div>
          <Badge variant="outline" className="text-xs">
            {chartData.length} data points
          </Badge>
        </div>

        {/* Simple Bar Chart */}
        <div className="space-y-2">
          {chartData.slice(-10).map((item, index) => {
            const value = getMetricValue(item, selectedMetric);
            const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
            const date = new Date(item.date);
            
            return (
              <div key={index} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="font-medium">
                    {formatMetricValue(value, selectedMetric)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {chartData.reduce((sum, item) => sum + getMetricValue(item, selectedMetric), 0)}
            </p>
            <p className="text-xs text-gray-500">Total</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {chartData.length > 0 ? Math.round(chartData.reduce((sum, item) => sum + getMetricValue(item, selectedMetric), 0) / chartData.length) : 0}
            </p>
            <p className="text-xs text-gray-500">Average</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">
              {maxValue}
            </p>
            <p className="text-xs text-gray-500">Best</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Progress Analytics
            </CardTitle>
            <CardDescription>
              Track your fitness progress over time
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Controls */}
        <div className="flex flex-wrap gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Metric</Label>
            <Select value={selectedMetric} onValueChange={(value: any) => setSelectedMetric(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="workouts">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Workouts
                  </div>
                </SelectItem>
                <SelectItem value="duration">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Duration
                  </div>
                </SelectItem>
                <SelectItem value="exercises">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Exercises
                  </div>
                </SelectItem>
                <SelectItem value="weight">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Weight
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {exerciseData.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Exercise</Label>
              <Select value={selectedExercise} onValueChange={setSelectedExercise}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Exercises</SelectItem>
                  {exerciseData.map((exercise) => (
                    <SelectItem key={exercise.name} value={exercise.name}>
                      {exercise.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="min-h-[300px]">
          {renderChart()}
        </div>

        {/* Exercise Progress */}
        {exerciseData.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-semibold">Exercise Progress</h3>
            <div className="grid gap-4">
              {exerciseData.slice(0, 5).map((exercise) => (
                <div key={exercise.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{exercise.name}</p>
                    <p className="text-sm text-gray-500">{exercise.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(exercise.improvement)}
                    <span className={`text-sm font-medium ${getTrendColor(exercise.improvement)}`}>
                      {exercise.improvement > 0 ? '+' : ''}{exercise.improvement.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}