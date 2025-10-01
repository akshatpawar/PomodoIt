import React from "react";
import { TasksSection } from "./components/TasksSection";
import { PomodoroTimer } from "./components/PomodoroTimer";
import { ThemeToggle } from "./components/ThemeToggle";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import { CheckSquare, Timer } from "lucide-react";

export default function App() {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="text-center flex-1">
            <h1>
              PomodoIt
            </h1>
            <h2 className="mb-2">Habit Tracker / Focus Assist</h2>
            <p className="text-muted-foreground">
              Manage your tasks and stay focused with the
              Pomodoro technique
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:grid lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)]">
          <div>
            <TasksSection />
          </div>
          <div>
            <PomodoroTimer />
          </div>
        </div>

        {/* Mobile Layout with Tabs */}
        <div className="lg:hidden h-[calc(100vh-12rem)]">
          <Tabs defaultValue="tasks" className="h-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="tasks" className="gap-2">
                <CheckSquare className="w-4 h-4" />
                Tasks
              </TabsTrigger>
              <TabsTrigger value="timer" className="gap-2">
                <Timer className="w-4 h-4" />
                Timer
              </TabsTrigger>
            </TabsList>
            <TabsContent
              value="tasks"
              className="h-[calc(100%-3rem)] mt-4"
            >
              <TasksSection />
            </TabsContent>
            <TabsContent
              value="timer"
              className="h-[calc(100%-3rem)] mt-4"
            >
              <PomodoroTimer />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}