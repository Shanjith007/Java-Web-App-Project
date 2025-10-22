
"use client";

import { useState } from "react";
import { useForm, useWatch, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { courses as initialCourses, grades } from "@/lib/data";
import { Course, Grade } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Wand2, PlusCircle, Trash2 } from "lucide-react";

export default function PredictGradesPage() {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showSetup, setShowSetup] = useState(courses.length === 0);
  const { toast } = useToast();

  const handleCourseChange = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    setSelectedCourse(course || null);
    // Reset prediction form when course changes
    predictionForm.reset();
  };

  // Form for existing user prediction
  const predictionForm = useForm();
  const notAttendedInternal = useWatch({ control: predictionForm.control, name: 'notAttendedInternal' });
  const notAttendedLab = useWatch({ control: predictionForm.control, name: 'notAttendedLab' });
  const notAttendedEndSem = useWatch({ control: predictionForm.control, name: 'notAttendedEndSem' });

  const handlePrediction = (data: any) => {
    // Placeholder logic
    toast({
      title: "Prediction Complete!",
      description: `To get a grade of ${data.expectedGrade} in ${selectedCourse?.name}, you need to score approximately X in upcoming assessments.`,
    });
  };

  // Form for new user course setup
  const setupForm = useForm({
    defaultValues: {
      semester: "",
      newCourses: [{ name: "", credits: "" }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: setupForm.control,
    name: "newCourses"
  });

  const handleCourseSetup = (data: any) => {
    console.log("Course setup data:", data);
    const formattedCourses: Course[] = data.newCourses.map((c: any, index: number) => ({
      id: `${c.name.toLowerCase().replace(/\s/g, '-')}-${index}`,
      name: c.name,
      credits: parseInt(c.credits, 10),
    }));
    setCourses(formattedCourses);
    setShowSetup(false);
    toast({
      title: "Courses Saved!",
      description: "You can now predict your grades for the courses you've added.",
    });
  };

  if (showSetup) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Setup Your Courses</h1>
          <p className="text-muted-foreground">First, let's get your course details for this semester.</p>
        </div>
        <Card className="w-full max-w-2xl mx-auto">
          <form onSubmit={setupForm.handleSubmit(handleCourseSetup)}>
            <CardHeader>
              <CardTitle>Your Semester Details</CardTitle>
              <CardDescription>Enter your current semester and the courses you are enrolled in.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="semester">Current Semester</Label>
                <Input id="semester" placeholder="e.g., 4" {...setupForm.register("semester")} />
              </div>

              <div className="space-y-4">
                <Label>Courses</Label>
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <Input placeholder="Course Name" {...setupForm.register(`newCourses.${index}.name`)} className="flex-1" />
                    <Input type="number" placeholder="Credits" {...setupForm.register(`newCourses.${index}.credits`)} className="w-24" />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => append({ name: "", credits: "" })}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Course
                </Button>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">
                Setup Course Details
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    );
  }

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
          <form onSubmit={predictionForm.handleSubmit(handlePrediction)}>
            <CardHeader>
              <CardTitle>{selectedCourse.name}</CardTitle>
              <CardDescription>Enter your scores to get a prediction.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="internal-score">Internal Assessment Score</Label>
                  <Input id="internal-score" type="number" {...predictionForm.register('internalScore')} disabled={notAttendedInternal} />
                  <div className="flex items-center space-x-2">
                    <Checkbox id="not-attended-internal" {...predictionForm.register('notAttendedInternal')} />
                    <label htmlFor="not-attended-internal" className="text-sm font-medium leading-none">Not Attended</label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lab-score">Lab Assessment Score</Label>
                  <Input id="lab-score" type="number" {...predictionForm.register('labScore')} disabled={notAttendedLab} />
                  <div className="flex items-center space-x-2">
                    <Checkbox id="not-attended-lab" {...predictionForm.register('notAttendedLab')} />
                    <label htmlFor="not-attended-lab" className="text-sm font-medium leading-none">Not Attended</label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-sem-score">End Semester Score</Label>
                  <Input id="end-sem-score" type="number" {...predictionForm.register('endSemScore')} disabled={notAttendedEndSem} />
                  <div className="flex items-center space-x-2">
                    <Checkbox id="not-attended-end-sem" {...predictionForm.register('notAttendedEndSem')} />
                    <label htmlFor="not-attended-end-sem" className="text-sm font-medium leading-none">Not Attended</label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Expected Grade</Label>
                  <Select {...predictionForm.register('expectedGrade')}>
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

    