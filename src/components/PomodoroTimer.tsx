import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';

interface TimerPreset {
  name: string;
  work: number;
  break: number;
}

const presets: TimerPreset[] = [
  { name: '9/1', work: 9, break: 1 },
  { name: '25/5', work: 25, break: 5 }
];

export const PomodoroTimer: React.FC = () => {
  const [timerSettings, setTimerSettings] = useLocalStorage('habitTracker_timer', {
    workDuration: 25,
    breakDuration: 5,
    longBreakDuration: 15
  });
  
  const [timeLeft, setTimeLeft] = useState(timerSettings.workDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [customWorkDuration, setCustomWorkDuration] = useState(timerSettings.workDuration);
  const [customBreakDuration, setCustomBreakDuration] = useState(timerSettings.breakDuration);
  const [showCustomDialog, setShowCustomDialog] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Auto-switch between work and break
      if (isBreak) {
        setIsBreak(false);
        setTimeLeft(timerSettings.workDuration * 60);
      } else {
        setIsBreak(true);
        setTimeLeft(timerSettings.breakDuration * 60);
      }
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft, isBreak, timerSettings.workDuration, timerSettings.breakDuration]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(timerSettings.workDuration * 60);
  };

  const selectPreset = (preset: TimerPreset) => {
    const newSettings = {
      ...timerSettings,
      workDuration: preset.work,
      breakDuration: preset.break
    };
    setTimerSettings(newSettings);
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(preset.work * 60);
  };

  const startLongBreak = () => {
    setIsActive(false);
    setIsBreak(true);
    setTimeLeft(timerSettings.longBreakDuration * 60);
  };

  const applyCustomTimer = () => {
    const newSettings = {
      ...timerSettings,
      workDuration: customWorkDuration,
      breakDuration: customBreakDuration
    };
    setTimerSettings(newSettings);
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(customWorkDuration * 60);
    setShowCustomDialog(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isBreak 
    ? ((timerSettings.breakDuration * 60 - timeLeft) / (timerSettings.breakDuration * 60)) * 100
    : ((timerSettings.workDuration * 60 - timeLeft) / (timerSettings.workDuration * 60)) * 100;

  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <Card className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2>Pomodoro Timer</h2>
        <Dialog open={showCustomDialog} onOpenChange={setShowCustomDialog}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Custom Timer Settings</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="work-duration">Work Duration (minutes)</Label>
                <Input
                  id="work-duration"
                  type="number"
                  min="1"
                  max="120"
                  value={customWorkDuration}
                  onChange={(e) => setCustomWorkDuration(parseInt(e.target.value) || 25)}
                />
              </div>
              <div>
                <Label htmlFor="break-duration">Break Duration (minutes)</Label>
                <Input
                  id="break-duration"
                  type="number"
                  min="1"
                  max="60"
                  value={customBreakDuration}
                  onChange={(e) => setCustomBreakDuration(parseInt(e.target.value) || 5)}
                />
              </div>
              <Button onClick={applyCustomTimer} className="w-full">
                Apply Custom Timer
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {/* Circular Timer */}
        <div className="relative mb-8">
          <svg width="280" height="280" className="transform -rotate-90">
            <circle
              cx="140"
              cy="140"
              r="120"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-muted"
            />
            <circle
              cx="140"
              cy="140"
              r="120"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className={`transition-all duration-300 ${isBreak ? 'text-green-500' : 'text-blue-500'}`}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl mb-2">
              {formatTime(timeLeft)}
            </div>
            <div className="text-sm text-muted-foreground">
              {isBreak ? 'Break Time' : 'Work Time'}
            </div>
          </div>
        </div>

        {/* Timer Controls */}
        <div className="flex gap-3 mb-6">
          <Button
            onClick={toggleTimer}
            size="lg"
            className="gap-2"
          >
            {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {isActive ? 'Pause' : 'Start'}
          </Button>
          <Button
            onClick={resetTimer}
            variant="outline"
            size="lg"
            className="gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Reset
          </Button>
        </div>

        {/* Preset Buttons */}
        <div className="w-full space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {presets.map(preset => (
              <Button
                key={preset.name}
                onClick={() => selectPreset(preset)}
                variant="outline"
                className="h-12"
              >
                <div className="text-center">
                  <div>{preset.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {preset.work}m work / {preset.break}m break
                  </div>
                </div>
              </Button>
            ))}
          </div>
          
          <Button
            onClick={startLongBreak}
            variant="outline"
            className="w-full h-12"
          >
            <div className="text-center">
              <div>Long Break</div>
              <div className="text-xs text-muted-foreground">
                {timerSettings.longBreakDuration} minutes
              </div>
            </div>
          </Button>
        </div>
      </div>
    </Card>
  );
};