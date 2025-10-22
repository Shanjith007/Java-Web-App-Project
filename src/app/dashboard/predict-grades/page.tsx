
"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { courses as initialCourses } from "@/lib/data";
import { Course, Assessment } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Wand2, PlusCircle, Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const getGradeFromScore = (score: number, course: Course): string => {
  for (const boundary of course.gradeBoundaries) {
    if (score >= boundary.minScore) {
      return boundary.grade;
    }
  }
  return "F";
};


export default function PredictGradesPage() {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showSetup, setShowSetup] = useState(courses.length === 0);
  const { toast } = useToast();

  const handleCourseChange = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    setSelectedCourse(course || null);
    predictionForm.reset();
  };

  const predictionForm = useForm();

  const handlePrediction = (data: any) => {
    if (!selectedCourse) return;

    let internalScore = 0;
    selectedCourse.assessments.internal.forEach(assessment => {
        const score = parseFloat(data[assessment.formKey] || 0);
        internalScore += score * assessment.weight;
    });
    
    const externalMark = parseFloat(data.external || 0);
    const externalMax = selectedCourse.assessments.external.maxScore;
    const externalWeight = selectedCourse.assessments.external.weight;
    const externalScore = (externalMark / externalMax) * externalWeight;

    const totalScore = internalScore + externalScore;
    const predictedGrade = getGradeFromScore(totalScore, selectedCourse);
    
    toast({
      title: "Prediction Result",
      description: `Your total score is ${totalScore.toFixed(2)}. Predicted Grade: ${predictedGrade}`,
    });
  };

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
      // Dummy data for assessments and grade boundaries
      assessments: {
        internal: [],
        external: { name: 'End Semester Exam', maxScore: 100, weight: parseInt(c.credits) === 5 ? 40 : 60, formKey: 'external' }
      },
      gradeBoundaries: [
        { grade: 'S', minScore: 90 }, { grade: 'A', minScore: 80 }, { grade: 'B', minScore: 70 },
        { grade: 'C', minScore: 60 }, { grade: 'D', minScore: 50 }, { grade: 'F', minScore: 0 }
      ]
    }));
    setCourses(formattedCourses);
    setShowSetup(false);
    toast({
      title: "Courses Saved!",
      description: "You can now predict your grades for the courses you've added.",
    });
  };
  
  const renderAssessmentField = (assessment: Assessment) => (
    <div key={assessment.formKey} className="space-y-2">
      <Label htmlFor={assessment.formKey}>{assessment.name} (Max: {assessment.maxScore})</Label>
      <Input
        id={assessment.formKey}
        type="number"
        max={assessment.maxScore}
        min={0}
        {...predictionForm.register(assessment.formKey)}
      />
    </div>
  );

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
                  {course.name} ({course.credits} credits)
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
              <CardDescription>Enter your scores for each assessment component.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

              <div>
                <h3 className="font-semibold mb-4 text-lg">Internal Assessments</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedCourse.assessments.internal.map(renderAssessmentField)}
                </div>
              </div>

              <Separator />

              <div>
                 <h3 className="font-semibold mb-4 text-lg">External Assessment</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderAssessmentField(selectedCourse.assessments.external)}
                 </div>
              </div>
              
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">
                <Wand2 className="mr-2 h-4 w-4" />
                Predict Score
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}
    </div>
  );
}
