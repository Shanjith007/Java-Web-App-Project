
"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { courses as initialCourses, grades } from "@/lib/data";
import { Course, Assessment, Grade } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Wand2, PlusCircle, Trash2, Calculator } from "lucide-react";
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
  const watchedFields = useWatch({ control: predictionForm.control });

  const [isReverseMode, setIsReverseMode] = useState(false);
  const [buttonText, setButtonText] = useState("Predict Score");
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [helperText, setHelperText] = useState("");


  useEffect(() => {
    if (!selectedCourse) return;
    
    const allAssessments = [
        ...selectedCourse.assessments.internal,
        selectedCourse.assessments.external,
    ];

    const emptyFields = allAssessments.filter(
      (a) => !watchedFields[a.formKey] || watchedFields[a.formKey] === ""
    );

    if (emptyFields.length === 0) {
      setIsReverseMode(false);
      setButtonText("Predict Score");
      setIsButtonDisabled(false);
      setHelperText("All fields are filled. Ready to predict your score.");
      predictionForm.clearErrors("expectedGrade");
    } else {
      setIsReverseMode(true);
      setButtonText("Calculate Required Marks");
      setIsButtonDisabled(!watchedFields.expectedGrade);
      setHelperText(`Leave one or more fields blank and select a target grade to calculate the required scores.`);
    }
}, [watchedFields, selectedCourse, predictionForm]);

  const handlePrediction = (data: any) => {
    if (!selectedCourse) return;

    if (isReverseMode) {
        handleReverseCalculation(data);
    } else {
        handleStandardPrediction(data);
    }
  };
  
  const handleStandardPrediction = (data: any) => {
      if (!selectedCourse) return;
      let currentScore = 0;
      
      const allAssessments = [
        ...selectedCourse.assessments.internal,
        selectedCourse.assessments.external,
      ];

      allAssessments.forEach(assessment => {
        const score = parseFloat(data[assessment.formKey] || 0);
        currentScore += (score / assessment.maxScore) * assessment.weight;
      });
      
      const predictedGrade = getGradeFromScore(currentScore, selectedCourse);
      
      toast({
        title: "Prediction Result",
        description: `Your total score is ${currentScore.toFixed(2)}. Predicted Grade: ${predictedGrade}`,
      });
  };

  const handleReverseCalculation = (data: any) => {
    if (!selectedCourse || !data.expectedGrade) {
      predictionForm.setError("expectedGrade", {type: "manual", message: "Please select a grade."});
      return;
    };

    const targetGrade = data.expectedGrade as Grade;
    const gradeBoundary = selectedCourse.gradeBoundaries.find(gb => gb.grade === targetGrade);
    if (!gradeBoundary) return;

    const targetScore = gradeBoundary.minScore;
    let currentScore = 0;
    let totalMissingWeight = 0;
    const missingAssessments: Assessment[] = [];

    const allAssessments = [...selectedCourse.assessments.internal, selectedCourse.assessments.external];

    allAssessments.forEach(assessment => {
        const scoreValue = data[assessment.formKey];
        if (!scoreValue || scoreValue === "") {
            missingAssessments.push(assessment);
            totalMissingWeight += assessment.weight;
        } else {
            currentScore += (parseFloat(scoreValue) / assessment.maxScore) * assessment.weight;
        }
    });
    
    if (missingAssessments.length === 0) return;

    const requiredScore = targetScore - currentScore;

    if (totalMissingWeight <= 0) {
      toast({
        variant: "destructive",
        title: "Calculation Error",
        description: "Cannot calculate required marks as the remaining assessments have no weight."
      });
      return;
    }

    if (requiredScore <= 0) {
      toast({
         title: "Calculation Result",
         description: `Good news! You've already secured a "${targetGrade}" grade. You need 0 marks in the remaining assessments.`
      });
      return;
    }

    const requiredPercentage = (requiredScore / totalMissingWeight) * 100;

    if (requiredPercentage > 100) {
        toast({
          variant: "destructive",
          title: "Heads Up!",
          description: `To get a "${targetGrade}", you would need to score an average of ${requiredPercentage.toFixed(2)}% on the remaining assessments, which is not possible.`
        });
        return;
    }
    
    let description = `To get a "${targetGrade}", you need an average of ${requiredPercentage.toFixed(2)}% in the remaining assessments. This means:\n`;
    missingAssessments.forEach(assessment => {
      const requiredMarks = (requiredPercentage / 100) * assessment.maxScore;
      description += `\n- ${assessment.name}: ${requiredMarks.toFixed(2)} / ${assessment.maxScore}`;
    });

     toast({
        title: "Your Study Plan",
        description: <div className="whitespace-pre-line">{description}</div>,
        duration: 9000,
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
    const formattedCourses: Course[] = data.newCourses.map((c: any, index: number) => ({
      id: `${c.name.toLowerCase().replace(/\s/g, '-')}-${index}`,
      name: c.name,
      credits: parseInt(c.credits, 10),
      assessments: {
        internal: parseInt(c.credits, 10) === 5 ? [
            { name: 'Internal Assessment 1', maxScore: 50, weight: 15, formKey: 'ia1' },
            { name: 'Internal Assessment 2', maxScore: 50, weight: 15, formKey: 'ia2' },
            { name: 'Project', maxScore: 10, weight: 5, formKey: 'project' },
            { name: 'Lab Assessment', maxScore: 10, weight: 5, formKey: 'lab' },
            { name: 'CA Lab Assessment', maxScore: 10, weight: 10, formKey: 'caLab' },
            { name: 'End Sem Lab', maxScore: 10, weight: 10, formKey: 'endSemLab' },
        ] : [
            { name: 'Internal Assessment 1', maxScore: 50, weight: 16, formKey: 'ia1' },
            { name: 'Internal Assessment 2', maxScore: 50, weight: 16, formKey: 'ia2' },
            { name: 'Assignment', maxScore: 8, weight: 8, formKey: 'assignment' },
        ],
        external: { name: 'End Semester Exam', maxScore: 100, weight: parseInt(c.credits, 10) === 5 ? 40 : 60, formKey: 'external' }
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
        step="0.1"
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
               <Separator />
               <div>
                 <h3 className="font-semibold mb-4 text-lg">Target</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="expectedGrade">Expected Grade</Label>
                        <Select 
                            onValueChange={(value) => predictionForm.setValue('expectedGrade', value)}
                            disabled={!isReverseMode}
                        >
                            <SelectTrigger id="expectedGrade">
                                <SelectValue placeholder="Select a grade..." />
                            </SelectTrigger>
                            <SelectContent>
                                {grades.map(grade => (
                                    <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {predictionForm.formState.errors.expectedGrade && <p className="text-sm text-destructive">{predictionForm.formState.errors.expectedGrade.message as string}</p>}
                    </div>
                 </div>
                  {helperText && <p className="text-sm text-muted-foreground mt-2">{helperText}</p>}
               </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isButtonDisabled}>
                 {isReverseMode ? <Calculator className="mr-2 h-4 w-4" /> : <Wand2 className="mr-2 h-4 w-4" />}
                {buttonText}
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}
    </div>
  );
}

    