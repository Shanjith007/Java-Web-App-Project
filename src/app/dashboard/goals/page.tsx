
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { goals as initialGoals } from "@/lib/data";
import type { Goal } from "@/lib/types";
import { PlusCircle, Target, Timer, Play, Pause, RefreshCw, Trophy, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";


const PomodoroTimer = ({ totalMinutes, onSessionComplete, objective, sessionDuration, onEndSession }: { totalMinutes: number, onSessionComplete: (completedMinutes: number) => void, objective: string, sessionDuration: number, onEndSession: (minutesStudied: number) => void }) => {
    const [minutes, setMinutes] = useState(sessionDuration);
    const [seconds, setSeconds] = useState(0);
    const [isActive, setIsActive] = useState(false);
    const [isBreak, setIsBreak] = useState(false);
    const [totalCompleted, setTotalCompleted] = useState(0);
    const numSessions = useMemo(() => Math.ceil(totalMinutes / sessionDuration), [totalMinutes, sessionDuration]);
    const [currentSession, setCurrentSession] = useState(1);
    const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

    useEffect(() => {
        setMinutes(sessionDuration);
    }, [sessionDuration]);
    
    useEffect(() => {
        if(isActive && !isBreak && sessionStartTime === null) {
            setSessionStartTime(new Date());
        }
        if(!isActive || isBreak) {
            setSessionStartTime(null);
        }
    }, [isActive, isBreak, sessionStartTime]);

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;
        if (isActive) {
            interval = setInterval(() => {
                if (seconds === 0) {
                    if (minutes === 0) {
                        clearInterval(interval!);
                        if (isBreak) { // Break finished
                            setIsBreak(false);
                            setMinutes(sessionDuration);
                            setSeconds(0);
                            setCurrentSession(prev => prev + 1);
                        } else { // Work session finished
                            const minutesToComplete = Math.min(sessionDuration, totalMinutes - totalCompleted);
                            setTotalCompleted(prev => prev + minutesToComplete);
                            onSessionComplete(minutesToComplete);
                            setIsBreak(true);
                            setMinutes(5);
                            setSeconds(0);
                        }
                         if (currentSession >= numSessions) {
                            setIsActive(false);
                        }
                    } else {
                        setMinutes(minutes - 1);
                        setSeconds(59);
                    }
                } else {
                    setSeconds(seconds - 1);
                }
            }, 1000);
        } else if (!isActive && seconds !== 0) {
            clearInterval(interval!);
        }
        return () => clearInterval(interval!);
    }, [isActive, seconds, minutes, isBreak, onSessionComplete, currentSession, numSessions, totalMinutes, totalCompleted, sessionDuration]);

    const toggle = () => setIsActive(!isActive);
    const reset = () => {
        setIsActive(false);
        setIsBreak(false);
        setMinutes(sessionDuration);
        setSeconds(0);
        setCurrentSession(1);
    };

    const handleEndSessionConfirm = () => {
        let minutesStudied = 0;
        if (sessionStartTime && !isBreak) {
             const now = new Date();
             const elapsedSeconds = (now.getTime() - sessionStartTime.getTime()) / 1000;
             minutesStudied = Math.floor(elapsedSeconds / 60);
        }
        onEndSession(minutesStudied);
    };

    return (
        <DialogPortal>
            <DialogOverlay className="bg-black/80 backdrop-blur-sm" />
            <DialogContent className="flex flex-col items-center text-center bg-transparent border-none shadow-none text-white outline-none max-w-md mx-auto">
                 <DialogHeader className="sr-only">
                  <DialogTitle>Focus Session Timer</DialogTitle>
                  <DialogDescription>A Pomodoro timer to help you focus on your study objective.</DialogDescription>
                </DialogHeader>
                <p className="text-xl text-muted-foreground mb-4">{objective}</p>
                <div className="text-8xl font-bold mb-4">{`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}</div>
                <div className="text-lg mb-8">{isBreak ? "Break Time!" : `Focus Session ${currentSession}/${numSessions}`}</div>
                <div className="flex space-x-4">
                    <Button onClick={toggle} variant="outline" size="lg" className="bg-transparent text-white hover:bg-white/10 hover:text-white">
                        {isActive ? <Pause className="mr-2" /> : <Play className="mr-2" />}
                        {isActive ? 'Pause' : 'Start'}
                    </Button>
                    <Button onClick={reset} variant="outline" size="lg" className="bg-transparent text-white hover:bg-white/10 hover:text-white">
                        <RefreshCw className="mr-2" />
                        Reset
                    </Button>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" size="lg">
                                <X className="mr-2" />
                                End
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure you want to end the session?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will stop the timer. The time you've studied in this current session will be saved.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleEndSessionConfirm}>Yes, End Session</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </DialogContent>
        </DialogPortal>
    );
};


export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [isUpdateGoalOpen, setIsUpdateGoalOpen] = useState(false);
  const [activeGoal, setActiveGoal] = useState<Goal | null>(null);

  // Form state for adding a goal
  const [goalName, setGoalName] = useState("");
  const [targetHours, setTargetHours] = useState<number | string>("");
  const [deadline, setDeadline] = useState<Date | undefined>();
  const [dailyTime, setDailyTime] = useState<number | string>("");
  
  // Form state for updating progress
  const [completedHoursToday, setCompletedHoursToday] = useState<number | string>("");
  const [notes, setNotes] = useState("");

  // Focus Mode State
  const [focusGoal, setFocusGoal] = useState<Goal | null>(null);
  const [sessionObjective, setSessionObjective] = useState("");
  const [sessionDuration, setSessionDuration] = useState<number | string>(25);
  const [isObjectiveModalOpen, setIsObjectiveModalOpen] = useState(false);
  const isTimerRunning = focusGoal !== null && !isObjectiveModalOpen;

  // Feedback Dialog State
  const [isFeedbackDialogOpen, setIsFeedbackDialogOpen] = useState(false);
  const [minutesStudiedFromSession, setMinutesStudiedFromSession] = useState(0);

  const { toast } = useToast();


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
          notes: "",
      };

      setGoals([...goals, newGoal]);
      
      // Reset form and close dialog
      setGoalName("");
      setTargetHours("");
      setDeadline(undefined);
      setDailyTime("");
      setIsAddGoalOpen(false);
  };
  
  const handleOpenUpdateModal = (goal: Goal) => {
    setActiveGoal(goal);
    setCompletedHoursToday("");
    setNotes("");
    setIsUpdateGoalOpen(true);
  };
  
  const handleUpdateProgress = () => {
    if (activeGoal && completedHoursToday) {
      setGoals(goals.map(g => {
        if (g.id === activeGoal.id) {
          const newCompletedHours = g.completedHours + Number(completedHoursToday);
          const isNowCompleted = !g.completed && newCompletedHours >= g.targetHours;
          
          if (isNowCompleted) {
             toast({
              title: "Badge Unlocked!",
              description: `You've completed the goal: "${g.name}"!`,
            });
          }

          return {
            ...g,
            completedHours: newCompletedHours,
            completed: isNowCompleted || g.completed,
            notes: notes ? `${g.notes ? g.notes + '\n' : ''}${format(new Date(), 'PPP')}: ${notes}` : g.notes
          };
        }
        return g;
      }));
    }
    // Reset and close
    setIsUpdateGoalOpen(false);
    setActiveGoal(null);
    setCompletedHoursToday("");
    setNotes("");
  }
  
  const getTodaysPlan = (goal: Goal) => {
    if (goal.completed) return { text: "Goal Complete!", minutes: 0 };
    if (goal.dailyStudyTime) {
      return { text: `${goal.dailyStudyTime} ${goal.dailyStudyTime > 1 ? 'hours' : 'hour'}`, minutes: goal.dailyStudyTime * 60 };
    }
    const daysRemaining = differenceInDays(goal.deadline, new Date());
    if (daysRemaining < 0) return { text: "Deadline passed", minutes: 0 };
    const hoursRemaining = goal.targetHours - goal.completedHours;
    if (hoursRemaining <= 0) return { text: "Goal Complete!", minutes: 0 };
    
    if (daysRemaining === 0) return { text: `${hoursRemaining.toFixed(1)} hours`, minutes: hoursRemaining * 60 };

    const hoursPerDay = (hoursRemaining / (daysRemaining + 1));
    return { text: `${hoursPerDay.toFixed(1)} hours`, minutes: hoursPerDay * 60 };
  }
  
  const handleFocusToggle = (checked: boolean, goal: Goal) => {
    if (checked) {
      setFocusGoal(goal);
      setIsObjectiveModalOpen(true);
    } else {
      setFocusGoal(null);
      setSessionObjective("");
    }
  };
  
  const handleStartFocusSession = () => {
    if (sessionObjective) {
      setIsObjectiveModalOpen(false);
    }
  }

  const updateGoalProgress = (goalId: string, minutesCompleted: number) => {
    if (minutesCompleted <= 0) return;

    const hoursCompleted = minutesCompleted / 60;
      setGoals(goals.map(g => {
        if (g.id === goalId) {
            const newCompletedHours = g.completedHours + hoursCompleted;
            const isNowCompleted = !g.completed && newCompletedHours >= g.targetHours;

            if (isNowCompleted) {
                toast({
                    title: "Badge Unlocked!",
                    description: `You've completed the goal: "${g.name}"!`,
                });
            }

            return {
                ...g,
                completedHours: newCompletedHours,
                completed: isNowCompleted || g.completed,
            };
        }
        return g;
    }));
  }
  
  const handleSessionComplete = (minutesCompleted: number) => {
    if (focusGoal) {
      updateGoalProgress(focusGoal.id, minutesCompleted);
    }
  };

  const handleEndSession = (minutesStudied: number) => {
      // Close the timer
      handleTimerDialogChange(false);
      // Store minutes and open feedback dialog
      setMinutesStudiedFromSession(minutesStudied);
      setIsFeedbackDialogOpen(true);
  };

  const handleTimerDialogChange = (open: boolean) => {
      if (!open) {
          setFocusGoal(null);
          setSessionObjective("");
          setSessionDuration(25);
      }
  }

  const handleFeedbackSubmit = () => {
    if (focusGoal) {
        updateGoalProgress(focusGoal.id, minutesStudiedFromSession);
    }
    // Reset feedback state and close dialog
    setIsFeedbackDialogOpen(false);
    setMinutesStudiedFromSession(0);
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold">Your Study Goals</h1>
            <p className="text-muted-foreground">Set targets, track your progress, and stay focused.</p>
        </div>
         <div className="flex items-center space-x-4">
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

       {/* Progress Update Dialog */}
      <Dialog open={isUpdateGoalOpen} onOpenChange={setIsUpdateGoalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Today's Progress</DialogTitle>
            <DialogDescription>Goal: {activeGoal?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm font-medium">Planned for today: <span className="font-bold">{activeGoal && getTodaysPlan(activeGoal).text}</span></p>
            <div className="space-y-2">
                <Label htmlFor="completed-hours">How many hours did you complete today?</Label>
                <Input id="completed-hours" type="number" value={completedHoursToday} onChange={(e) => setCompletedHoursToday(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="notes">Optional notes (what you studied):</Label>
                <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsUpdateGoalOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateProgress}>Save Progress</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
       {/* Objective Setting Dialog */}
        <Dialog open={isObjectiveModalOpen} onOpenChange={setIsObjectiveModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Set Session Objective</DialogTitle>
                    <DialogDescription>What is your main goal for this focus session?</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div>
                        <Label htmlFor="objective">Objective</Label>
                        <Input id="objective" value={sessionObjective} onChange={(e) => setSessionObjective(e.target.value)} placeholder="e.g., 'Finish chapter 3 practice problems'" />
                    </div>
                    <div>
                        <Label htmlFor="session-duration">Session Length (minutes)</Label>
                        <Input id="session-duration" type="number" value={sessionDuration} onChange={(e) => setSessionDuration(e.target.value)} placeholder="e.g., 25" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => { setIsObjectiveModalOpen(false); setFocusGoal(null); }}>Cancel</Button>
                    <Button onClick={handleStartFocusSession}>Start Focusing</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        
        {/* Pomodoro Timer Dialog */}
        <Dialog open={isTimerRunning} onOpenChange={handleTimerDialogChange}>
           {focusGoal && <PomodoroTimer 
              totalMinutes={getTodaysPlan(focusGoal).minutes} 
              onSessionComplete={handleSessionComplete}
              objective={sessionObjective}
              sessionDuration={Number(sessionDuration) || 25}
              onEndSession={handleEndSession}
           />}
        </Dialog>

        {/* Session Feedback Dialog */}
        <Dialog open={isFeedbackDialogOpen} onOpenChange={setIsFeedbackDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Session Feedback</DialogTitle>
                    <DialogDescription>How did your study session go?</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <RadioGroup defaultValue="completed">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="completed" id="r1" />
                            <Label htmlFor="r1">Completed</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="partially-completed" id="r2" />
                            <Label htmlFor="r2">Partially Completed</Label>
                        </div>
                    </RadioGroup>
                </div>
                <DialogFooter>
                    <Button onClick={handleFeedbackSubmit}>Submit Feedback</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>


      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => {
            const progress = goal.targetHours > 0 ? (goal.completedHours / goal.targetHours) * 100 : 0;
            const daysRemaining = differenceInDays(goal.deadline, new Date());
            const todaysPlan = getTodaysPlan(goal);
            
            return (
            <Card key={goal.id} className={cn("flex flex-col", goal.completed && "bg-green-100/50 dark:bg-green-900/20")}>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <CardTitle className="text-xl">{goal.name}</CardTitle>
                        {goal.completed ? <Trophy className="h-6 w-6 text-yellow-500" /> : <Target className="h-6 w-6 text-primary" />}
                    </div>
                    <CardDescription>
                        {goal.completed ? `Completed!` : `Due in ${daysRemaining >= 0 ? daysRemaining : 0} days`}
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
                        <p className="text-lg font-semibold">{todaysPlan.text}</p>
                    </div>

                    {goal.completed && (
                      <Badge className="w-full flex justify-center items-center gap-2 bg-yellow-400/20 border-yellow-500/50 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-400/30">
                        <Trophy className="h-4 w-4" />
                        Badge Unlocked
                      </Badge>
                    )}
                </CardContent>
                <CardFooter className="flex-col items-stretch gap-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`focus-mode-${goal.id}`}>Focus Mode</Label>
                      <Switch 
                        id={`focus-mode-${goal.id}`} 
                        checked={focusGoal?.id === goal.id}
                        onCheckedChange={(checked) => handleFocusToggle(checked, goal)}
                        disabled={todaysPlan.minutes <= 0 || goal.completed}
                      />
                    </div>
                    <Button onClick={() => handleOpenUpdateModal(goal)} className="w-full" disabled={goal.completed}>
                        <Timer className="mr-2 h-4 w-4" /> Update Today's status
                    </Button>
                </CardFooter>
            </Card>
        )})}
      </div>
    </div>
  );
}

    

    

    

    