export type UserRole = 'teacher' | 'student';
export type MaterialStatus = 'published' | 'draft';
export type OptionKey = 'A' | 'B' | 'C' | 'D';
export type QuestionDifficulty = 'mudah' | 'sedang' | 'sulit';
export type QuizDifficultyFilter = 'semua' | QuestionDifficulty;
export type TeacherRequestStatus = 'pending' | 'approved' | 'rejected';

export interface UserProfile {
  uid: string;
  name: string;
  email?: string;
  role: UserRole;
  inviteCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherInvite {
  code: string;
  label: string;
  createdByUid: string;
  isActive: boolean;
  maxUses: number;
  usedCount: number;
  lastUsedByUid?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherRequest {
  uid: string;
  name: string;
  email: string;
  status: TeacherRequestStatus;
  reviewedByUid?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  authUid: string;
  authorizedUids?: string[];
  studentCode: string;
  name: string;
  normalizedName: string;
  className: string;
  bestScore: number;
  averageScore: number;
  totalScore: number;
  quizCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudentCodeRecord {
  code: string;
  studentId: string;
  authUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardRecord {
  id: string;
  name: string;
  className: string;
  bestScore: number;
  averageScore: number;
  totalScore: number;
  quizCount: number;
  updatedAt: string;
}

export interface Material {
  id: string;
  title: string;
  description: string;
  content: string;
  chapter: string;
  imageUrl?: string;
  bookPage?: number;
  status: MaterialStatus;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Book {
  id: string;
  title: string;
  description?: string;
  fileName: string;
  fileUrl: string;
  totalPages: number;
  isActive: boolean;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  quizId: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: OptionKey;
  points: number;
  order: number;
  isPublished: boolean;
  difficulty?: QuestionDifficulty;
  chapter?: string;
  explanation?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  questionIds: string[];
  questionCount: number;
  pointsPerQuestion: number;
  maxScore: number;
  difficulty?: QuizDifficultyFilter;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuizAnswerRecord {
  questionId: string;
  selectedOption: OptionKey | '';
  correctOption: OptionKey;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface QuizResult {
  id: string;
  studentId: string;
  authUid: string;
  studentName: string;
  className: string;
  quizId: string;
  quizTitle: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  percentage: number;
  answers: QuizAnswerRecord[];
  createdAt: string;
}

export interface Reflection {
  id: string;
  studentId: string;
  authUid: string;
  studentName: string;
  className: string;
  topic: string;
  content: string;
  createdAt: string;
}

export interface ReadingProgress {
  id: string;
  studentId: string;
  authUid: string;
  bookId: string;
  lastPage: number;
  totalPages: number;
  completedMaterialIds: string[];
  updatedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  name: string;
  className: string;
  bestScore: number;
  averageScore: number;
  quizCount: number;
  predicate: string;
}
