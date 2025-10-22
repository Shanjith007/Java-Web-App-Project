
import type { Deadline, Course, Goal, Grade, User } from '@/lib/types';

export const deadlines: Deadline[] = [
  { id: '1', name: 'Data Structures Assignment 1', dueDate: new Date(new Date().setDate(new Date().getDate() + 2)), priority: 'High', completed: false },
  { id: '2', name: 'Submit Project Proposal', dueDate: new Date(new Date().setDate(new Date().getDate() + 5)), priority: 'High', completed: false },
  { id: '3', name: 'Algorithms Mid-term Exam', dueDate: new Date(new Date().setDate(new Date().getDate() + 7)), priority: 'Medium', completed: false },
  { id: '4', name: 'Linear Algebra Homework', dueDate: new Date(new Date().setDate(new Date().getDate() + 10)), priority: 'Low', completed: true },
  { id: '5', name: 'Operating Systems Lab Report', dueDate: new Date(new Date().setDate(new Date().getDate() + 14)), priority: 'Medium', completed: false },
];

export const courses: Course[] = [
  { id: 'ds', name: 'Data Structures' },
  { id: 'algo', name: 'Algorithms' },
  { id: 'os', name: 'Operating Systems' },
  { id: 'dbms', name: 'Database Management Systems' },
];

export const grades: Grade[] = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];

export const goals: Goal[] = [
  { 
    id: 'g1', 
    name: 'Finish DSA Revision', 
    targetHours: 20, 
    completedHours: 8, 
    deadline: new Date(new Date().setDate(new Date().getDate() + 10)),
    completed: false,
  },
  { 
    id: 'g2', 
    name: 'Complete OS Project', 
    targetHours: 40, 
    completedHours: 15, 
    deadline: new Date(new Date().setDate(new Date().getDate() + 30)),
    dailyStudyTime: 1,
    completed: false,
  },
];

export const user: User = {
    name: 'Student Name',
    email: 'student.id@example.com',
    studentId: '123456',
    coins: 42,
    lastLogin: new Date(new Date().setDate(new Date().getDate() - 1)), // Yesterday
};

    