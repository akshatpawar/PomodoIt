import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { TaskItem } from './TaskItem';
import { Plus } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';

export interface Task {
  id: string;
  name: string;
  type: 'single' | 'multiple';
  subtasks?: Subtask[];
  completed?: boolean;
  repeat?: {
    type: 'none' | 'daily' | 'custom';
    days?: string[]; // ['monday', 'tuesday', etc.]
  };
  createdAt: string;
  completedAt?: string;
}

export interface Subtask {
  id: string;
  name: string;
  completed: boolean;
}

export const TasksSection: React.FC = () => {
  const [tasks, setTasks] = useLocalStorage<Task[]>('habitTracker_tasks', []);
  const [newTaskName, setNewTaskName] = useState('');
  const [showInput, setShowInput] = useState(false);

  const addTask = () => {
    if (newTaskName.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        name: newTaskName.trim(),
        type: 'single',
        completed: false,
        repeat: { type: 'none' },
        createdAt: new Date().toISOString()
      };
      setTasks([...tasks, newTask]);
      setNewTaskName('');
      setShowInput(false);
    }
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        const updatedTask = { ...task, ...updates };
        // Set completedAt timestamp when task is completed
        if (updates.completed === true && !task.completed) {
          updatedTask.completedAt = new Date().toISOString();
        } else if (updates.completed === false) {
          updatedTask.completedAt = undefined;
        }
        return updatedTask;
      }
      return task;
    }));
  };

  const addSubtask = (taskId: string, subtaskName: string) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        const newSubtask: Subtask = {
          id: Date.now().toString(),
          name: subtaskName,
          completed: false
        };
        return {
          ...task,
          subtasks: [...(task.subtasks || []), newSubtask]
        };
      }
      return task;
    }));
  };

  const updateSubtask = (taskId: string, subtaskId: string, completed: boolean) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId && task.subtasks) {
        const updatedSubtasks = task.subtasks.map(subtask =>
          subtask.id === subtaskId ? { ...subtask, completed } : subtask
        );
        
        // Check if all subtasks are completed to auto-complete the main task
        const allCompleted = updatedSubtasks.every(subtask => subtask.completed);
        
        const updatedTask = {
          ...task,
          subtasks: updatedSubtasks,
          completed: allCompleted
        };

        // Set completedAt timestamp when task becomes completed
        if (allCompleted && !task.completed) {
          updatedTask.completedAt = new Date().toISOString();
        } else if (!allCompleted && task.completed) {
          updatedTask.completedAt = undefined;
        }

        return updatedTask;
      }
      return task;
    }));
  };

  const deleteSubtask = (taskId: string, subtaskId: string) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId && task.subtasks) {
        return {
          ...task,
          subtasks: task.subtasks.filter(subtask => subtask.id !== subtaskId)
        };
      }
      return task;
    }));
  };

  return (
    <Card className="p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <h2>Tasks</h2>
        <Button
          onClick={() => setShowInput(true)}
          size="sm"
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      {showInput && (
        <div className="mb-4 flex gap-2">
          <Input
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
            placeholder="Enter task name..."
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === 'Enter') addTask();
              if (e.key === 'Escape') {
                setShowInput(false);
                setNewTaskName('');
              }
            }}
            autoFocus
          />
          <Button onClick={addTask} size="sm">
            Add
          </Button>
          <Button 
            onClick={() => {
              setShowInput(false);
              setNewTaskName('');
            }} 
            variant="outline" 
            size="sm"
          >
            Cancel
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No tasks yet. Create your first task to get started!</p>
          </div>
        ) : (
          // Sort tasks: incomplete tasks first, then completed tasks
          tasks
            .sort((a, b) => {
              if (a.completed === b.completed) {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
              }
              return a.completed ? 1 : -1;
            })
            .map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onDelete={deleteTask}
                onUpdate={updateTask}
                onAddSubtask={addSubtask}
                onUpdateSubtask={updateSubtask}
                onDeleteSubtask={deleteSubtask}
              />
            ))
        )}
      </div>
    </Card>
  );
};