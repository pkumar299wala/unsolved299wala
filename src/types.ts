export type LanguageMode = 'both' | 'hindi' | 'english';
export type ActiveLanguage = 'hindi' | 'english';
export type UserRole = 'student' | 'teacher' | 'admin';

export interface QuestionItem {
  qNo: number;
  type: 'mcq' | 'descriptive';
  questionTextHi: string;
  questionTextEn: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: 'A' | 'B' | 'C' | 'D' | string;
  explanationHi: string;
  explanationEn: string;
  questionPicUrl?: string;
  solutionPicUrl?: string;
  marks: number;
  negativeMarks: number;
  language?: 'Hindi' | 'English' | 'Both';
}

export interface Paper {
  id: string;
  board: string;
  boardLabel: string;
  classLevel: string;
  classLabel: string;
  subject: string;
  subjectLabel: string;
  year: number;
  setNo: number;
  title: string;
  language: LanguageMode;
  status: 'published' | 'draft' | 'unpublished' | 'deleted';
  isFree: boolean;
  price: number;
  showAnswerKey: boolean;
  durationMinutes: number;
  negativeMarking: number;
  instructions?: string;
  questions: QuestionItem[];
  questionCount: number;
  totalMarks: number;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isStarter?: boolean;
}

export interface UserProfile {
  uid: string;
  name: string;
  mobile?: string;
  email?: string;
  role: UserRole;
  classLevel?: string;
  board?: string;
  schoolName?: string;
  mobileVerified?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaperProgress {
  id: string;
  userId: string;
  paperId: string;
  paperTitle: string;
  seoPath: string;
  answers: Record<string, string>;
  markedForReview: number[];
  bookmarked: number[];
  visited: number[];
  remainingSeconds: number;
  status: 'in_progress' | 'completed';
  updatedAt?: unknown;
}

export interface ExamAttempt {
  id: string;
  userId: string;
  displayName: string;
  boardLabel?: string;
  classLabel?: string;
  subjectLabel?: string;
  year?: number;
  setNo?: number;
  paperId: string;
  paperTitle: string;
  score: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  accuracy: number;
  timeTakenSeconds: number;
  answers?: Record<string, string>;
  schoolTeacherId?: string;
  createdAt?: unknown;
}

export interface SubmissionFile {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface AnswerSubmission {
  id: string;
  userId: string;
  studentName: string;
  mobile: string;
  boardLabel: string;
  classLabel: string;
  subjectLabel: string;
  year: number;
  setNo: number;
  paperId: string;
  answerText?: string;
  files: SubmissionFile[];
  status: 'pending' | 'checked';
  marksAwarded?: number;
  teacherRemark?: string;
  checkedBy?: string;
  schoolTeacherId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentDoubt {
  id: string;
  userId: string;
  studentName: string;
  studentMobile?: string;
  paperId?: string;
  paperTitle?: string;
  questionNo?: number;
  doubtText: string;
  doubtImageUrl?: string;
  status: 'open' | 'replied';
  replyText?: string;
  replyImageUrl?: string;
  repliedBy?: string;
  schoolTeacherId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaperUnlock {
  id: string;
  userId: string;
  paperId: string;
  amount: number;
  paymentMethod: 'UPI QR' | 'PhonePe' | 'Google Pay' | 'Paytm';
  utrNumber: string;
  status: 'unlocked' | 'verified';
  createdAt?: unknown;
}

export interface TeacherAccount {
  uid: string;
  schoolName: string;
  teacherName: string;
  mobile: string;
  board?: string;
  status: 'active' | 'suspended';
  createdAt?: unknown;
}

export interface TeacherStudent {
  id: string;
  teacherId: string;
  name: string;
  mobile: string;
  classLabel: string;
  boardLabel: string;
  rollNo?: string;
  createdAt?: unknown;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'new_paper' | 'result' | 'doubt_reply';
  linkPath?: string;
  targetUserId: string;
  createdAt?: unknown;
}

export interface ExamConfig {
  id: string;
  boardSlug: string;
  boardLabel: string;
  negativeMarks: number;
  positiveMarks: number;
  durationMinutes: number;
  updatedAt?: unknown;
}

export interface ExamBoardOption {
  slug: string;
  label: string;
  category: 'School Board' | 'Competitive Exam';
  defaultNegative: number;
  defaultPositive: number;
  defaultDuration: number;
  classes: { slug: string; label: string; subjects: { slug: string; label: string }[] }[];
}
