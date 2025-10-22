
export type Deadline = {
  id: string;
  name: string;
  dueDate: Date;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
};

export type Assessment = {
  name: string;
  maxScore: number;
  weight: number;
  formKey: string;
};

export type GradeBoundary = {
  grade: Grade;
  minScore: number;
};

export type Course = {
  id: string;
  name: string;
  credits: number;
  assessments: {
    internal: Assessment[];
    external: Assessment;
  };
  gradeBoundaries: GradeBoundary[];
};

export type Grade = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';

export type Goal = {
  id: string;
  name: string;
  targetHours: number;
  completedHours: number;
  deadline: Date;
  dailyStudyTime?: number;
  completed: boolean;
  notes?: string;
};

export type User = {
  name:string;
  email: string;
  studentId: string;
  coins: number;
  lastLogin: Date;
};
