
import type { Deadline, Course, Goal, Grade, User } from '@/lib/types';

export const deadlines: Deadline[] = [
  { id: '1', name: 'Data Structures Assignment 1', dueDate: new Date(new Date().setDate(new Date().getDate() + 2)), priority: 'High', completed: false },
  { id: '2', name: 'Submit Project Proposal', dueDate: new Date(new Date().setDate(new Date().getDate() + 5)), priority: 'High', completed: false },
  { id: '3', name: 'Algorithms Mid-term Exam', dueDate: new Date(new Date().setDate(new Date().getDate() + 7)), priority: 'Medium', completed: false },
  { id: '4', name: 'Linear Algebra Homework', dueDate: new Date(new Date().setDate(new Date().getDate() + 10)), priority: 'Low', completed: true },
  { id: '5', name: 'Operating Systems Lab Report', dueDate: new Date(new Date().setDate(new Date().getDate() + 14)), priority: 'Medium', completed: false },
];

export const courses: Course[] = [
  {
    id: 'ds',
    name: 'Data Structures',
    credits: 5,
    assessments: {
      internal: [
        { name: 'Internal Assessment 1', maxScore: 50, weight: 15, formKey: 'ia1' },
        { name: 'Internal Assessment 2', maxScore: 50, weight: 15, formKey: 'ia2' },
        { name: 'Project', maxScore: 10, weight: 5, formKey: 'project' },
        { name: 'Lab Assessment', maxScore: 10, weight: 5, formKey: 'lab' },
        { name: 'CA Lab Assessment', maxScore: 10, weight: 10, formKey: 'caLab' },
        { name: 'End Sem Lab', maxScore: 10, weight: 10, formKey: 'endSemLab' },
      ],
      external: { name: 'End Semester Exam', maxScore: 100, weight: 40, formKey: 'external' }
    },
    gradeBoundaries: [
      { grade: 'S', minScore: 90 },
      { grade: 'A', minScore: 80 },
      { grade: 'B', minScore: 70 },
      { grade: 'C', minScore: 60 },
      { grade: 'D', minScore: 50 },
      { grade: 'F', minScore: 0 },
    ]
  },
  {
    id: 'algo',
    name: 'Algorithms',
    credits: 4,
    assessments: {
      internal: [
        { name: 'Internal Assessment 1', maxScore: 50, weight: 16, formKey: 'ia1' },
        { name: 'Internal Assessment 2', maxScore: 50, weight: 16, formKey: 'ia2' },
        { name: 'Assignment', maxScore: 8, weight: 8, formKey: 'assignment' },
      ],
      external: { name: 'End Semester Exam', maxScore: 100, weight: 60, formKey: 'external' }
    },
    gradeBoundaries: [
      { grade: 'S', minScore: 90 },
      { grade: 'A', minScore: 80 },
      { grade: 'B', minScore: 70 },
      { grade: 'C', minScore: 60 },
      { grade: 'D', minScore: 50 },
      { grade: 'F', minScore: 0 },
    ]
  },
   {
    id: 'os',
    name: 'Operating Systems',
    credits: 4,
    assessments: {
      internal: [
        { name: 'Internal Assessment 1', maxScore: 50, weight: 16, formKey: 'ia1' },
        { name: 'Internal Assessment 2', maxScore: 50, weight: 16, formKey: 'ia2' },
        { name: 'Assignment', maxScore: 8, weight: 8, formKey: 'assignment' },
      ],
      external: { name: 'End Semester Exam', maxScore: 100, weight: 60, formKey: 'external' }
    },
    gradeBoundaries: [
      { grade: 'S', minScore: 90 },
      { grade: 'A', minScore: 80 },
      { grade: 'B', minScore: 70 },
      { grade: 'C', minScore: 60 },
      { grade: 'D', minScore: 50 },
      { grade: 'F', minScore: 0 },
    ]
  },
  {
    id: 'dbms',
    name: 'Database Management Systems',
    credits: 5,
    assessments: {
      internal: [
        { name: 'Internal Assessment 1', maxScore: 50, weight: 15, formKey: 'ia1' },
        { name: 'Internal Assessment 2', maxScore: 50, weight: 15, formKey: 'ia2' },
        { name: 'Project', maxScore: 10, weight: 5, formKey: 'project' },
        { name: 'Lab Assessment', maxScore: 10, weight: 5, formKey: 'lab' },
        { name: 'CA Lab Assessment', maxScore: 10, weight: 10, formKey: 'caLab' },
        { name: 'End Sem Lab', maxScore: 10, weight: 10, formKey: 'endSemLab' },
      ],
      external: { name: 'End Semester Exam', maxScore: 100, weight: 40, formKey: 'external' }
    },
    gradeBoundaries: [
      { grade: 'S', minScore: 90 },
      { grade: 'A', minScore: 80 },
      { grade: 'B', minScore: 70 },
      { grade: 'C', minScore: 60 },
      { grade: 'D', minScore: 50 },
      { grade: 'F', minScore: 0 },
    ]
  },
];

export const grades: Grade[] = ['S', 'A', 'B', 'C', 'D', 'F'];

export const goals: Goal[] = [
  {
    id: 'g1',
    name: 'Finish DSA Revision',
    targetHours: 20,
    completedHours: 8,
    deadline: new Date(new Date().setDate(new Date().getDate() + 10)),
    completed: false,
    notes: 'Revised arrays and linked lists.'
  },
  {
    id: 'g2',
    name: 'Complete OS Project',
    targetHours: 40,
    completedHours: 15,
    deadline: new Date(new Date().setDate(new Date().getDate() + 30)),
    dailyStudyTime: 1,
    completed: false,
    notes: 'Set up project structure and initial modules.'
  },
];

export const user: User = {
    name: 'Student Name',
    email: 'student.id@example.com',
    studentId: '123456',
    coins: 42,
    lastLogin: new Date(new Date().setDate(new Date().getDate() - 1)), // Yesterday
};
