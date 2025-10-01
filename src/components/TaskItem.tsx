import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Trash2, ChevronDown, ChevronRight, Plus, Repeat, Calendar } from 'lucide-react';
import { Task, Subtask } from './TasksSection';

interface TaskItemProps {
  task: Task;
  onDelete: (taskId: string) => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onAddSubtask: (taskId: string, subtaskName: string) => void;
  onUpdateSubtask: (taskId: string, subtaskId: string, completed: boolean) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onDelete,
  onUpdate,
  onAddSubtask,
  onUpdateSubtask,
  onDeleteSubtask
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubtaskName, setNewSubtaskName] = useState('');
  const [showSubtaskInput, setShowSubtaskInput] = useState(false);
  const [showRepeatDialog, setShowRepeatDialog] = useState(false);
  const [repeatType, setRepeatType] = useState(task.repeat?.type || 'none');
  const [selectedDays, setSelectedDays] = useState<string[]>(task.repeat?.days || []);

  const weekDays = [
    'monday', 'tuesday', 'wednesday', 'thursday', 
    'friday', 'saturday', 'sunday'
  ];

  const handleTypeChange = (newType: 'single' | 'multiple') => {
    if (newType === 'multiple' && !task.subtasks) {
      onUpdate(task.id, { type: newType, subtasks: [] });
    } else {
      onUpdate(task.id, { type: newType });
    }
  };

  const handleAddSubtask = () => {
    if (newSubtaskName.trim()) {
      onAddSubtask(task.id, newSubtaskName.trim());
      setNewSubtaskName('');
      setShowSubtaskInput(false);
    }
  };

  const handleRepeatSave = () => {
    onUpdate(task.id, {
      repeat: {
        type: repeatType as 'none' | 'daily' | 'custom',
        days: repeatType === 'custom' ? selectedDays : undefined
      }
    });
    setShowRepeatDialog(false);
  };

  const toggleDay = (day: string) => {
    setSelectedDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
  };

  const completedSubtasks = task.subtasks?.filter(subtask => subtask.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  // Handle main task checkbox for multiple type tasks
  const handleMainTaskToggle = (checked: boolean) => {
    if (task.type === 'multiple' && task.subtasks) {
      // Update all subtasks to match the main task completion status
      const updatedSubtasks = task.subtasks.map(subtask => ({
        ...subtask,
        completed: checked
      }));
      onUpdate(task.id, { 
        completed: checked, 
        subtasks: updatedSubtasks 
      });
    } else {
      onUpdate(task.id, { completed: checked });
    }
  };

  // Enhanced subtask update that checks if all subtasks are completed
  const handleSubtaskToggle = (subtaskId: string, completed: boolean) => {
    if (!task.subtasks) return;
    
    const updatedSubtasks = task.subtasks.map(subtask =>
      subtask.id === subtaskId ? { ...subtask, completed } : subtask
    );
    
    // Check if all subtasks are now completed
    const allCompleted = updatedSubtasks.every(subtask => subtask.completed);
    const anyCompleted = updatedSubtasks.some(subtask => subtask.completed);
    
    // Update the main task completion status based on subtask completion
    onUpdate(task.id, { 
      subtasks: updatedSubtasks,
      completed: allCompleted
    });
  };

  return (
    <div className="border rounded-lg p-3 sm:p-4 bg-card">
      <div className="flex items-start gap-2 sm:gap-3">
        <div className="flex items-center gap-1 sm:gap-2 mt-1">
          <Checkbox
            checked={task.completed || false}
            onCheckedChange={(checked) => 
              handleMainTaskToggle(checked as boolean)
            }
          />
          
          {task.type === 'multiple' && (
            <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="p-1 h-auto">
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
            </Collapsible>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`${task.completed ? 'line-through text-muted-foreground' : ''} break-words`}>
              {task.name}
            </span>
            {task.type === 'multiple' && totalSubtasks > 0 && (
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                ({completedSubtasks}/{totalSubtasks})
              </span>
            )}
            <div className="flex items-center gap-1">
              {task.repeat?.type === 'daily' && (
                <Repeat className="w-4 h-4 text-blue-500" />
              )}
              {task.repeat?.type === 'custom' && (
                <Calendar className="w-4 h-4 text-green-500" />
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Select
              value={task.type}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger className="w-32 sm:w-40 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single Task</SelectItem>
                <SelectItem value="multiple">Multiple Subtasks</SelectItem>
              </SelectContent>
            </Select>
            
            <Dialog open={showRepeatDialog} onOpenChange={setShowRepeatDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1 px-2 sm:px-3 text-sm">
                  <Repeat className="w-3 h-3" />
                  <span className="hidden sm:inline">Repeat</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Set Task Repeat</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Repeat Type</Label>
                    <Select value={repeatType} onValueChange={setRepeatType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Repeat</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="custom">Custom Days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {repeatType === 'custom' && (
                    <div>
                      <Label>Select Days</Label>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {weekDays.map(day => (
                          <div key={day} className="flex items-center space-x-2">
                            <Checkbox
                              id={day}
                              checked={selectedDays.includes(day)}
                              onCheckedChange={() => toggleDay(day)}
                            />
                            <Label htmlFor={day} className="capitalize text-sm">
                              {day}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <Button onClick={handleRepeatSave} className="w-full">
                    Save Repeat Settings
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(task.id)}
          className="text-destructive hover:text-destructive p-1 sm:p-2 mt-1 shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {task.type === 'multiple' && (
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <CollapsibleContent className="mt-4">
            <div className="ml-6 space-y-2">
              {task.subtasks?.map(subtask => (
                <div key={subtask.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={subtask.completed}
                    onCheckedChange={(checked) =>
                      handleSubtaskToggle(subtask.id, checked as boolean)
                    }
                  />
                  <span className={`flex-1 ${subtask.completed ? 'line-through text-muted-foreground' : ''}`}>
                    {subtask.name}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteSubtask(task.id, subtask.id)}
                    className="text-destructive hover:text-destructive p-1"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}

              {showSubtaskInput ? (
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newSubtaskName}
                    onChange={(e) => setNewSubtaskName(e.target.value)}
                    placeholder="Enter subtask name..."
                    className="flex-1"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddSubtask();
                      if (e.key === 'Escape') {
                        setShowSubtaskInput(false);
                        setNewSubtaskName('');
                      }
                    }}
                    autoFocus
                  />
                  <Button onClick={handleAddSubtask} size="sm">
                    Add
                  </Button>
                  <Button 
                    onClick={() => {
                      setShowSubtaskInput(false);
                      setNewSubtaskName('');
                    }} 
                    variant="outline" 
                    size="sm"
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSubtaskInput(true)}
                  className="gap-2 mt-2"
                >
                  <Plus className="w-3 h-3" />
                  Add Subtask
                </Button>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
};