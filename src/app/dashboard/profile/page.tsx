"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { user as initialUser, goals as allGoals } from "@/lib/data";
import { User, Goal } from "@/lib/types";
import { Coins, Trophy } from "lucide-react";
import { isToday } from "date-fns";

export default function ProfilePage() {
  const [user, setUser] = useState<User>(initialUser);
  const avatarImage = PlaceHolderImages.find(p => p.id === 'user-avatar');

  // Find completed goals to display as badges
  const completedBadges = allGoals.filter(goal => goal.completed);

  useEffect(() => {
    // Award daily login coin
    if (!isToday(user.lastLogin)) {
      setUser(currentUser => ({
        ...currentUser,
        coins: currentUser.coins + 1,
        lastLogin: new Date()
      }));
    }
  }, [user.lastLogin]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your account settings and rewards.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Information</CardTitle>
          <CardDescription>This is a placeholder for your profile information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
                 <Avatar className="h-20 w-20 border-2 border-primary/50">
                    {avatarImage && (
                    <AvatarImage 
                        src={avatarImage.imageUrl} 
                        alt="User avatar" 
                        data-ai-hint={avatarImage.imageHint}
                    />
                    )}
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">SC</AvatarFallback>
                </Avatar>
                <Button variant="outline">Change Photo</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" defaultValue={user.name} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="student-id">Student ID</Label>
                    <Input id="student-id" defaultValue={user.studentId} disabled />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue={user.email} />
                </div>
            </div>
            <Button>Save Changes</Button>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
              <CardDescription>Badges you've unlocked by completing your goals.</CardDescription>
            </CardHeader>
            <CardContent>
              {completedBadges.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {completedBadges.map((badge) => (
                    <Card key={badge.id} className="flex flex-col items-center justify-center p-4 text-center bg-yellow-400/10 border-yellow-400/20">
                      <Trophy className="h-8 w-8 text-yellow-500" />
                      <p className="mt-2 font-semibold text-sm">{badge.name}</p>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">You haven't unlocked any badges yet. Keep completing your goals!</p>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Rewards</h2>
             <Card className="flex flex-col items-center justify-center p-6 bg-yellow-400/10 border-yellow-400/20">
              <Coins className="h-10 w-10 text-yellow-500" />
              <p className="mt-2 text-3xl font-bold">{user.coins} Coins</p>
              <p className="text-sm text-muted-foreground">Your rewards balance</p>
          </Card>
        </div>
      </div>

    </div>
  );
}
