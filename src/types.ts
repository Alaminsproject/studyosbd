export interface Chapter {
  id: string;
  name: string;
  completed: boolean;
  completedAt?: string;
  xpAwarded?: boolean;
  lastReviewedAt?: string;
  reviewCount?: number;
  notes?: string;
  notesUpdatedAt?: string;
  lastTestedAt?: string;
  testScore?: number;
  testTotal?: number;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  chapters: Chapter[];
  masteryXpAwarded?: boolean;
}

export interface StudySession {
  id: string;
  duration: number; // seconds
  timestamp: string;
  type: 'pomodoro' | 'stopwatch';
  xpEarnings: number;
  subjectId?: string;
  subjectName?: string;
}

export interface ExamRoutineItem {
  id: string;
  subject: string;
  date: string;
  time: string;
  type: string;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  completedAt?: string;
}

export type ExtracurricularCategory =
  | 'Club'
  | 'Sports'
  | 'Volunteering'
  | 'Competition'
  | 'Arts'
  | 'Leadership'
  | 'Donation'
  | 'Other';

export type ExtracurricularStatus = 'Planned' | 'In Progress' | 'Completed';

export interface ExtracurricularActivity {
  id: string;
  title: string;
  category: ExtracurricularCategory;
  date: string; // YYYY-MM-DD local date
  status: ExtracurricularStatus;
  hours?: number;
  donationType?: string;
  donationAmount?: number;
  note?: string;
  xpAwarded?: boolean;
  createdAt: string;
}

export interface StudentProfile {
  displayName?: string;
  board?: string;
  grade?: string;
  academicYear?: string;
  leaderboardOptIn?: boolean;
  leaderboardAlias?: string;
}

export interface StudentProfileDoc {
  uid: string;
  displayName: string;
  grade: string;
  institution?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyGoals {
  dailyStudyHours: number;
  weeklyStudyHours: number;
  weeklyExtracurricularHours: number;
}

export interface RoutineSlot {
  id: string;
  time: string;
  title: string;
  subject?: string;
  subjectId?: string;
  targetMinutes?: number;
  completedDate?: string; // YYYY-MM-DD local date
}

export interface DailyReflection {
  id: string;
  date: string; // YYYY-MM-DD local date
  note: string;
  createdAt: string;
}

export interface LocalSupportDraft {
  id: string;
  kind: 'feedback' | 'aid';
  subject: string;
  note: string;
  contactName?: string;
  contactInfo?: string;
  emailStatus?: 'sent' | 'failed' | 'offline';
  emailError?: string;
  updatedAt: string;
}

export type PomodoroMode = 'study' | 'break' | 'longBreak';
export type FocusPreset = 'starter_10' | 'starter_15' | 'custom' | 'deep';

export interface ActiveFocusMission {
  taskId: string;
  title: string;
  subject: string;
  topic: string;
  instructions: string;
  targetAmount?: string;
  steps?: string[];
  estimatedMinutes: number;
  kind?: 'weekly_task' | 'exam_item';
  examItemId?: string;
}

export type DistractionReason = 'phone' | 'hard_or_boring' | 'tired' | 'noise' | 'other';

export interface DistractionLogEntry {
  id: string;
  timestamp: string;
  reason: DistractionReason;
  missionTaskId?: string;
  missionTitle?: string;
  note?: string;
}

export interface ActiveTimerState {
  endTime: string | null;
  timeLeft: number;
  mode: PomodoroMode;
  sessions: number;
  totalDuration?: number;
  preset?: FocusPreset;
  subjectId?: string;
  subjectName?: string;
  mission?: ActiveFocusMission | null;
}

export interface ActiveStopwatchState {
  startTime: string | null;
  elapsedBeforePause: number;
  isRunning: boolean;
  awardedMinutes: number;
  subjectId?: string;
  subjectName?: string;
}

export type AchievementCategory = 'study' | 'quiz' | 'personal' | 'volunteering';
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'milestone';

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  xp: number;
  category: AchievementCategory;
  rarity: AchievementRarity;
  target: number;
  selfReportedOnly?: boolean;
}

export type QuizCategory =
  | 'English'
  | 'Science'
  | 'Mathematics & Logic'
  | 'Bangladesh & World General Knowledge'
  | 'ICT & Technology'
  | 'Life Skills & Social Responsibility';

export type QuizClassLevel =
  | 'Class 6'
  | 'Class 7'
  | 'Class 8'
  | 'Class 9'
  | 'Class 10'
  | 'Class 11'
  | 'Class 12';

export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Advanced';

export type QuizMode =
  | 'daily'
  | 'practice'
  | 'chapter_practice'
  | 'class_level'
  | 'difficulty'
  | 'random'
  | 'wrong_review';

export type QuizFactType = 'verified_fact' | 'general_guidance';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  subtopic: string;
  subtopicBn?: string;
  classLevel: QuizClassLevel;
  topic?: string;
  topicBn?: string;
  difficulty: QuizDifficulty;
  prompt: string;
  promptBn?: string;
  options: [string, string, string, string];
  optionsBn?: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  explanationBn?: string;
  tip?: string;
  tipBn?: string;
  factType: QuizFactType;
  source: string;
  sourceBn?: string;
  version?: number;
}

export interface QuizCategoryProgress {
  attempted: number;
  correct: number;
  quizzes: number;
}

export interface QuizAttemptSummary {
  id: string;
  mode: QuizMode;
  category: QuizCategory | 'Daily Mix' | 'All Categories' | 'Wrong Review';
  classLevel?: QuizClassLevel | 'All Classes';
  subtopic?: string;
  difficulty: QuizDifficulty | 'Mixed';
  score: number;
  total: number;
  accuracy: number;
  xpAwarded: number;
  completedAt: string;
  durationSeconds?: number;
  questionIds?: string[];
  selectedAnswers?: Record<string, number>;
}

export interface QuizProgress {
  totalQuizzesCompleted: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  lastDailyQuizDate?: string;
  dailyQuizCompletedDates: string[];
  practiceXpDate?: string;
  practiceXpCountToday: number;
  categoryStats: Record<QuizCategory, QuizCategoryProgress>;
  classLevelStats?: Record<QuizClassLevel, QuizCategoryProgress>;
  recentAttempts: QuizAttemptSummary[];
  wrongQuestionIds?: string[];
}

export type StudyTaskPriority = 'high' | 'medium' | 'low';

export type RecommendedWeekDay = 'any' | 'sat' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export interface AdminStudyTask {
  id: string;
  classLevel: string;
  subject: string;
  topic: string;
  title: string;
  instructions: string;
  targetAmount?: string;
  recommendedDay: RecommendedWeekDay;
  recommendedDate?: string; // YYYY-MM-DD
  estimatedMinutes: number;
  priority?: StudyTaskPriority;
  steps?: string[];
  published: boolean;
  createdAt: string;
  updatedAt: string;
  createdByUid?: string;
}

export interface ScheduledTaskPlacement {
  taskId: string;
  date: string; // YYYY-MM-DD
  preferredTime?: string; // HH:mm
  order: number;
}

export interface ExamPlanItem {
  id: string;
  sourceTaskId: string;
  subject: string;
  topic: string;
  title: string;
  instructions: string;
  targetAmount?: string;
  steps?: string[];
  date: string; // YYYY-MM-DD
  preferredTime?: string;
  estimatedMinutes: number;
  kind: 'study' | 'revision';
  partIndex?: number;
  totalParts?: number;
  priority?: StudyTaskPriority;
  completed?: boolean;
  completedAt?: string;
  xpAwarded?: boolean;
}

export interface ExamPrepPlan {
  id: string;
  title: string;
  examDate: string; // YYYY-MM-DD
  classLevel: string;
  selectedTaskIds: string[];
  dailyAvailableMinutes: number;
  items: ExamPlanItem[];
  createdAt: string;
  updatedAt: string;
}

export interface StudentStudyPlannerState {
  dailyAvailableMinutes: number;
  placements: Record<string, ScheduledTaskPlacement>;
  completedTasks: Record<string, { completedAt: string; xpAwarded: boolean }>;
  xpAwardedTaskIds?: string[];
  lastPlannerDailyBonusDate?: string;
  examPlan?: ExamPrepPlan | null;
}

export type CharacterId = 'ayan' | 'nabila' | 'rafi' | 'tasnima';
export type CharacterPose = 'calm' | 'studying' | 'determined' | 'celebrating';
export type CharacterOutfitId =
  | 'starter_hoodie'
  | 'scholar_blazer'
  | 'science_coat'
  | 'warrior_cape'
  | 'starlight_robe';
export type CharacterAccessoryId =
  | 'none'
  | 'study_glasses'
  | 'notebook_satchel'
  | 'compass_pin'
  | 'lantern_charm'
  | 'laurel_crest';
export type CharacterBackgroundId =
  | 'study_desk'
  | 'green_campus'
  | 'rooftop_breeze'
  | 'library_hall'
  | 'sunrise_peak';

export interface CharacterState {
  selectedCharacterId: CharacterId;
  customName: string;
  outfit: CharacterOutfitId;
  accessory: CharacterAccessoryId;
  background: CharacterBackgroundId;
  pose: CharacterPose;
  onboarded: boolean;
  seenUnlockIds: string[];
  lastDailyReviewXpDate?: string;
  dailyReviewXpCount?: number;
  lastDailySetupXpDate?: string;
  dailySetupXpCount?: number;
  lastDailyFocusXpDate?: string;
  dailyFocusXpEarned?: number;
}

export interface UserState {
  xp: number;
  streak: number;
  lastActiveDate: string;
  lastStreakDate?: string;
  lastDailyBonusDate?: string;
  studyTime: number; // total seconds
  subjects: Subject[];
  tasks: Task[];
  history: StudySession[];
  examRoutine: ExamRoutineItem[];
  extracurriculars?: ExtracurricularActivity[];
  profile?: StudentProfile;
  studyGoals?: StudyGoals;
  dailyRoutine?: RoutineSlot[];
  reflections?: DailyReflection[];
  supportDrafts?: LocalSupportDraft[];
  studyPlanner?: StudentStudyPlannerState;
  quizProgress?: QuizProgress;
  character?: CharacterState;
  distractionLogs?: DistractionLogEntry[];
  streakFreezeCount: number;
  achievements: string[];
  achievementDates?: Record<string, string>;
  activeTimer: ActiveTimerState | null;
  activeStopwatch?: ActiveStopwatchState | null;
  pomodoroConfig: {
    studyTime: number; // minutes
    breakTime: number; // minutes
    longBreakTime?: number; // minutes
    longBreakInterval?: number; // sessions
  };
}
