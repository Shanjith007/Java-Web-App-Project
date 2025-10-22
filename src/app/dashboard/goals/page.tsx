
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { goals as initialGoals } from "@/lib/data";
import type { Goal } from "@/lib/types";
import { PlusCircle, Target, Timer } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { useSidebar } from "@/components/ui/sidebar";

// Pomodoro Timer Component
function PomodoroTimer({ onComplete }: { onComplete: (minutes: number) => void }) {
    const [minutes, setMinutes] = useState(25);
    const [seconds, setSeconds] = useState(0);
    const [isActive, setIsActive] = useState(false);
    const [isBreak, setIsBreak] = useState(false);

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;
        if (isActive) {
            interval = setInterval(() => {
                if (seconds > 0) {
                    setSeconds((s) => s - 1);
                } else if (minutes > 0) {
                    setMinutes((m) => m - 1);
                    setSeconds(59);
                } else {
                    // Timer finished
                    if (!isBreak) {
                        onComplete(25); // Log 25 minutes for the completed session
                        alert("Time for a 5-minute break!");
                        setMinutes(5);
                        setSeconds(0);
                        setIsBreak(true);
                    } else {
                        alert("Break's over! Ready for another session?");
                        setMinutes(25);
                        setSeconds(0);
                        setIsBreak(false);
                        setIsActive(false);
                    }
                }
            }, 1000);
        } else if (!isActive && minutes !== 25) {
            // Can add reset logic if needed
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isActive, seconds, minutes, isBreak, onComplete]);

    return (
        <div className="flex flex-col items-center justify-center space-y-4">
            <div className={cn("text-8xl font-bold font-mono", isBreak && "text-green-500")}>
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
            <div className="flex space-x-4">
                <Button onClick={() => setIsActive(!isActive)}>{isActive ? 'Pause' : 'Start'}</Button>
                <Button variant="outline" onClick={() => {
                    setIsActive(false);
                    setIsBreak(false);
                    setMinutes(25);
                    setSeconds(0);
                }}>Reset</Button>
            </div>
            <p className="text-muted-foreground">{isBreak ? "Break Time!" : "Focus Session"}</p>
        </div>
    );
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [activeGoal, setActiveGoal] = useState<Goal | null>(null);
  
  // Form state
  const [goalName, setGoalName] = useState("");
  const [targetHours, setTargetHours] = useState<number | string>("");
  const [deadline, setDeadline] = useState<Date | undefined>();
  const [dailyTime, setDailyTime] = useState<number | string>("");

  const [isFocusMode, setIsFocusMode] = useState(false);
  const { setOpen } = useSidebar();

  useEffect(() => {
    const header = document.querySelector('header');
    if (header) {
      header.style.display = isFocusMode ? 'none' : 'flex';
    }
    setOpen(!isFocusMode);
    
    // Cleanup function to reset styles on component unmount
    return () => {
       if (header) {
          header.style.display = 'flex';
       }
       setOpen(true);
    }

  }, [isFocusMode, setOpen]);

  const handleAddGoal = () => {
      if (!goalName || !targetHours || !deadline) {
          alert("Please fill in all required fields.");
          return;
      }
      
      const newGoal: Goal = {
          id: `g${goals.length + 1}`,
          name: goalName,
          targetHours: Number(targetHours),
          completedHours: 0,
          deadline: deadline,
          dailyStudyTime: dailyTime ? Number(dailyTime) : undefined,
          completed: false,
      };

      setGoals([...goals, newGoal]);
      
      // Reset form and close dialog
      setGoalName("");
      setTargetHours("");
      setDeadline(undefined);
      setDailyTime("");
      setIsAddGoalOpen(false);
  };
  
  const handleSessionComplete = (minutes: number) => {
      if (activeGoal) {
          setGoals(goals.map(g => g.id === activeGoal.id ? {
              ...g,
              completedHours: g.completedHours + (minutes / 60)
          } : g));
      }
      setIsTimerOpen(false);
      setActiveGoal(null);
  };
  
  const getTodaysPlan = (goal: Goal) => {
    if (goal.dailyStudyTime) {
      return `${goal.dailyStudyTime} ${goal.dailyStudyTime > 1 ? 'hours' : 'hour'}`;
    }
    const daysRemaining = differenceInDays(goal.deadline, new Date());
    if (daysRemaining < 0) return "Deadline passed";
    const hoursRemaining = goal.targetHours - goal.completedHours;
    if (hoursRemaining <= 0) return "Goal Complete!";
    
    const hoursPerDay = (hoursRemaining / (daysRemaining + 1)).toFixed(1);
    return `${hoursPerDay} hours`;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold">Your Study Goals</h1>
            <p className="text-muted-foreground">Set targets, track your progress, and stay focused.</p>
        </div>
         <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
                <Switch id="focus-mode" checked={isFocusMode} onCheckedChange={setIsFocusMode} />
                <Label htmlFor="focus-mode">Focus Mode</Label>
            </div>
            <Dialog open={isAddGoalOpen} onOpenChange={setIsAddGoalOpen}>
                <DialogTrigger asChild>
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Goal
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create a New Study Goal</DialogTitle>
                        <DialogDescription>Define your objective and let us help you track it.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="goal-name" className="text-right">Goal Name</Label>
                            <Input id="goal-name" value={goalName} onChange={e => setGoalName(e.target.value)} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="total-hours" className="text-right">Total Hours</Label>
                            <Input id="total-hours" type="number" value={targetHours} onChange={e => setTargetHours(e.target.value)} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="deadline" className="text-right">Deadline</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" className={cn("col-span-3 justify-start text-left font-normal", !deadline && "text-muted-foreground")}>
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {deadline ? format(deadline, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={deadline} onSelect={setDeadline} initialFocus /></PopoverContent>
                            </Popover>
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="daily-time" className="text-right">Daily Time (Opt.)</Label>
                            <Input id="daily-time" type="number" placeholder="e.g., 2 hours" value={dailyTime} onChange={e => setDailyTime(e.target.value)} className="col-span-3" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleAddGoal}>Create Goal</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
      </div>

        {/* Pomodoro Timer Dialog */}
       <Dialog open={isTimerOpen} onOpenChange={setIsTimerOpen}>
            <DialogContent>
                 <DialogHeader>
                    <DialogTitle>Focus Session: {activeGoal?.name}</DialogTitle>
                    <DialogDescription>Start the timer and concentrate. We'll handle the tracking.</DialogDescription>
                </DialogHeader>
                <PomodoroTimer onComplete={handleSessionComplete} />
            </DialogContent>
        </Dialog>


      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => {
            const progress = goal.targetHours > 0 ? (goal.completedHours / goal.targetHours) * 100 : 0;
            const daysRemaining = differenceInDays(goal.deadline, new Date());
            
            return (
            <Card key={goal.id} className="flex flex-col">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <CardTitle className="text-xl">{goal.name}</CardTitle>
                        <Target className="h-6 w-6 text-primary" />
                    </div>
                    <CardDescription>
                        {`Due in ${daysRemaining >= 0 ? daysRemaining : 0} days`}
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                     <div className="space-y-1">
                        <div className="flex justify-between text-sm font-medium">
                            <span>Progress</span>
                            <span>{goal.completedHours.toFixed(1)} / {goal.targetHours} hrs</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                    </div>
                    
                    <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Today's Plan</p>
                        <p className="text-lg font-semibold">{getTodaysPlan(goal)}</p>
                    </div>

                    <div className="p-3 bg-green-100/50 dark:bg-green-900/20 rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Yesterday</p>
                        <p className="text-lg font-semibold">You completed 90% of your objective 🎯</p>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-center gap-2">
                    <Button onClick={() => { setActiveGoal(goal); setIsTimerOpen(true); }} className="w-full">
                        <Timer className="mr-2 h-4 w-4" /> Start Session
                    </Button>
                </CardFooter>
            </Card>
        )})}
      </div>
    </div>
  );
}
