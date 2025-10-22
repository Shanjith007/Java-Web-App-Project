"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { courses, grades } from "@/lib/data";
import { Course, Grade } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Wand2 } from "lucide-react";

export default function PredictGradesPage() {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const { toast } = useToast();

  const handleCourseChange = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    setSelectedCourse(course || null);
  };
  
  const { register, control, handleSubmit } = useForm();
  
  const handlePrediction = (data: any) => {
    // Placeholder logic
    toast({
      title: "Prediction Complete!",
      description: `To get a grade of ${data.expectedGrade} in ${selectedCourse?.name}, you need to score approximately X in upcoming assessments.`,
    });
  };
  
  const notAttendedInternal = useWatch({ control, name: 'notAttendedInternal' });
  const notAttendedLab = useWatch({ control, name: 'notAttendedLab' });
  const notAttendedEndSem = useWatch({ control, name: 'notAttendedEndSem' });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Predict Your Grades</h1>
        <p className="text-muted-foreground">Select a course and enter your scores to predict your final grade.</p>
      </div>

      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <CardTitle>Select a Course</CardTitle>
        </CardHeader>
        <CardContent>
          <Select onValueChange={handleCourseChange}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a course..." />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedCourse && (
        <Card className="w-full max-w-lg mx-auto animate-in fade-in-50 duration-500">
          <form onSubmit={handleSubmit(handlePrediction)}>
            <CardHeader>
              <CardTitle>{selectedCourse.name}</CardTitle>
              <CardDescription>Enter your scores to get a prediction.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="internal-score">Internal Assessment Score</Label>
                  <Input id="internal-score" type="number" {...register('internalScore')} disabled={notAttendedInternal} />
                  <div className="flex items-center space-x-2">
                    <Checkbox id="not-attended-internal" {...register('notAttendedInternal')} />
                    <label htmlFor="not-attended-internal" className="text-sm font-medium leading-none">Not Attended</label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lab-score">Lab Assessment Score</Label>
                  <Input id="lab-score" type="number" {...register('labScore')} disabled={notAttendedLab} />
                  <div className="flex items-center space-x-2">
                    <Checkbox id="not-attended-lab" {...register('notAttendedLab')} />
                    <label htmlFor="not-attended-lab" className="text-sm font-medium leading-none">Not Attended</label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-sem-score">End Semester Score</Label>
                  <Input id="end-sem-score" type="number" {...register('endSemScore')} disabled={notAttendedEndSem} />
                  <div className="flex items-center space-x-2">
                    <Checkbox id="not-attended-end-sem" {...register('notAttendedEndSem')} />
                    <label htmlFor="not-attended-end-sem" className="text-sm font-medium leading-none">Not Attended</label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Expected Grade</Label>
                  <Select {...register('expectedGrade')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select expected grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {grades.map((grade) => (
                        <SelectItem key={grade} value={grade}>
                          {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">
                <Wand2 className="mr-2 h-4 w-4" />
                Predict Scores
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}
    </div>
  );
}
