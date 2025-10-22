
export type Deadline = {
  id: string;
  name: string;
  dueDate: Date;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
};

export type Course = {
  id: string;
  name: string;
  credits?: number;
};

export type Grade = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';

export type Goal = {
  id: string;
  name: string;
  targetHours: number;
  completedHours: number;
  deadline: Date;
  dailyStudyTime?: number;
  completed: boolean;
};

export type User = {
  name:string;
  email: string;
  studentId: string;
  coins: number;
  lastLogin: Date;
};

    

    