
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  WHITEBOARD = 'WHITEBOARD',
  CHAT = 'CHAT',
  LMR = 'LMR',
  POSTER = 'POSTER',
  STITCH = 'STITCH',
  EXAM_PREP = 'EXAM_PREP'
}

export enum EducationBoard {
  CBSE = 'CBSE (NCERT)',
  ICSE = 'ICSE',
  STATE_MAHARASHTRA = 'Maharashtra State Board',
  STATE_TAMIL_NADU = 'Tamil Nadu State Board',
  STATE_UP = 'UP Board',
  OTHER = 'Other State Board'
}

export enum ExamType {
  JEE_MAIN = 'JEE Main',
  JEE_ADVANCED = 'JEE Advanced',
  NEET = 'NEET (UG)',
  UPSC_PRELIMS = 'UPSC CSE (Prelims)',
  SSC_CGL = 'SSC CGL',
  SSC_CHSL = 'SSC CHSL',
  SSC_GD = 'SSC GD',
  SSC_JE = 'SSC JE',
  SBI_PO = 'SBI PO',
  SBI_CLERK = 'SBI Clerk',
  IBPS_PO = 'IBPS PO',
  IBPS_CLERK = 'IBPS Clerk',
  RBI_GRADE_B = 'RBI Grade B',
  RRB_NTPC = 'RRB NTPC',
  RRB_GROUP_D = 'RRB Group D',
  NDA = 'NDA',
  CDS = 'CDS',
  AFCAT = 'AFCAT',
  CTET = 'CTET',
  STATE_PSC = 'State PSC'
}

export enum UserMode {
  STUDENT = 'Student',
  TEACHER = 'Teacher'
}

export enum DifficultyLevel {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard',
  ULTIMATE = 'Ultimate'
}

export interface Feedback {
  type: 'up' | 'down';
  text?: string;
  timestamp: Date;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  feedback?: Feedback;
  difficultyUsed?: DifficultyLevel;
}

export interface ChatSession {
  id: string;
  title: string;
  preview: string;
  timestamp: Date;
  messages: ChatMessage[];
  language: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
}

export interface GeneratedContent {
  summary: string;
  keyPoints: string[];
  quiz: QuizQuestion[];
  ncertReference?: string;
}

// --- EXAM ENGINE TYPES ---

export interface ExamConfig {
  id: ExamType;
  name: string;
  category: 'Engineering' | 'Medical' | 'Civil Services' | 'SSC' | 'Banking' | 'Railways' | 'Defence' | 'Teaching';
  subjects: string[];
  durationMinutes: number;
  totalQuestions: number;
  marksPerCorrect: number;
  marksPerWrong: number; // Positive number, e.g., 1 for -1
}

export interface ExamQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string; // Option text or index
  solution: string;
  hint: string;
  difficulty: DifficultyLevel;
  subject: string;
  topicTag: string;
  isPYQ?: boolean;
  pyqYear?: string;
}

export interface TestSession {
  id: string;
  examId: ExamType;
  startTime: number;
  durationMinutes: number;
  questions: ExamQuestion[];
  responses: Record<string, string>; // questionId -> selectedOption
  status: 'active' | 'completed';
  currentQuestionIndex: number;
  markedForReview: string[];
}

export interface TestResult {
  id: string;
  examId: ExamType;
  date: Date;
  score: number;
  totalMarks: number;
  accuracy: number;
  attempted: number;
  correct: number;
  wrong: number;
  timeTakenSeconds: number;
  difficultyBreakdown: Record<DifficultyLevel, number>; // Accuracy % per level
  // Full history for offline review
  questions: ExamQuestion[];
  responses: Record<string, string>;
}

// --- SYLLABUS & NOTES TYPES ---

export interface NoteData {
  short: string;
  detailed: string;
  lastUpdated: number;
}

export interface PYQData {
    id: string;
    year: string;
    question: string;
    answer: string;
    explanation: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  type: 'NCERT' | 'Reference' | 'User Upload';
  description?: string;
  data?: string; // Base64 data for user uploads
  fileName?: string;
  url?: string; // Online view URL
}

export interface SyllabusTopic {
  id: string;
  name: string;
  description?: string; // Syllabus breakdown / Sub-topics
  status: 'not-started' | 'in-progress' | 'completed';
  isImportant?: boolean;
  noteId?: string; // Link to stored note key
  content?: {      // Pre-loaded offline content
      short: string;
      detailed: string;
  };
  pyqs?: PYQData[]; // Offline Previous Year Questions
  books?: Book[];   // Recommended books and user materials
}

export interface SyllabusSubject {
  name: string;
  topics: SyllabusTopic[];
}

export interface SyllabusData {
  examId: ExamType;
  subjects: SyllabusSubject[];
}

export const SUPPORTED_LANGUAGES = [
  'English', 'Hindi', 'Hinglish', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Kannada', 'Malayalam', 'Punjabi', 'Odia', 'Assamese', 'Urdu'
];
