"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { goals as initialGoals } from "@/lib/data";
import type { Goal } from "@/lib/types";
import { Flame, Star, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);

  const toggleGoal = (id: string) => {
    setGoals(goals.map((goal) => (goal.id === id ? { ...goal, completed: !goal.completed } : goal)));
  };

  const completedGoals = goals.filter(g => g.completed).length;
  const progress = (completedGoals / goals.length) * 100;
  const streak = 7; // Mock data

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Your Daily Goals</h1>
        <p className="text-muted-foreground">Complete your goals to build a streak and earn badges!</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center p-6 bg-primary/10 border-primary/20">
            <Flame className="h-12 w-12 text-primary" />
            <p className="mt-2 text-3xl font-bold">{streak}-day streak!</p>
            <p className="text-muted-foreground">Keep it up!</p>
        </Card>
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Progress to Next Badge</CardTitle>
                <CardDescription>Complete 3 more daily goal sets to earn the 'Consistent Learner' badge.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-4">
                    <Star className="h-8 w-8 text-yellow-400" />
                    <Progress value={60} className="h-4" />
                    <Star className="h-8 w-8 text-yellow-400 opacity-50" />
                </div>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today's To-Do List</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {goals.map((goal) => (
            <div
              key={goal.id}
              className={cn("flex items-center justify-between rounded-lg border p-4 transition-colors", goal.completed && "bg-muted/50")}
            >
              <div className="flex items-center space-x-4">
                <Checkbox
                  id={`goal-${goal.id}`}
                  checked={goal.completed}
                  onCheckedChange={() => toggleGoal(goal.id)}
                  className="h-6 w-6"
                />
                <label
                  htmlFor={`goal-${goal.id}`}
                  className={cn("text-lg font-medium", goal.completed && "line-through text-muted-foreground")}
                >
                  {goal.text}
                </label>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" aria-label="Snooze goal">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
