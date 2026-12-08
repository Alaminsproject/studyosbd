import React from 'react';
import {
  Droplets, Activity, Timer as TimerIcon, Smile, Wind, X,
  Terminal, Cpu, Sparkles, Layout, Crown, Infinity as InfinityIcon, Zap,
  BarChart3, LayoutDashboard, BookOpen, HeartHandshake, User
} from 'lucide-react';
import {
  AchievementDefinition,
  CharacterState,
  ExtracurricularCategory,
  ExtracurricularStatus,
  QuizCategory,
  QuizCategoryProgress,
  QuizClassLevel,
  QuizDifficulty,
  QuizProgress,
  UserState,
} from './types';

export const QUIZ_CATEGORIES: QuizCategory[] = [
  'English',
  'Science',
  'Mathematics & Logic',
  'Bangladesh & World General Knowledge',
  'ICT & Technology',
  'Life Skills & Social Responsibility',
];

export const QUIZ_CLASS_LEVELS: QuizClassLevel[] = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
];

export const LEGACY_QUIZ_CATEGORY_MAP: Record<string, QuizCategory> = {
  'English Vocabulary': 'English',
  'English Vocabulary and Grammar': 'English',
  'Bangladesh General Knowledge': 'Bangladesh & World General Knowledge',
  'World General Knowledge': 'Bangladesh & World General Knowledge',
  'Science': 'Science',
  'Physics': 'Science',
  'Chemistry': 'Science',
  'Biology': 'Science',
  'Mathematics': 'Mathematics & Logic',
  'Logical Reasoning': 'Mathematics & Logic',
  'Problem Solving': 'Mathematics & Logic',
  'Technology and Computing': 'ICT & Technology',
  'Artificial Intelligence': 'ICT & Technology',
  'Cybersecurity and Digital Safety': 'ICT & Technology',
  'Environment and Climate': 'Science',
  'Leadership': 'Life Skills & Social Responsibility',
  'Communication Skills': 'Life Skills & Social Responsibility',
  'Volunteering and Social Service': 'Life Skills & Social Responsibility',
  'Volunteering & Social Service GK': 'Life Skills & Social Responsibility',
  'Human Values and Civic Responsibility': 'Life Skills & Social Responsibility',
  'Financial Literacy': 'Life Skills & Social Responsibility',
  'Entrepreneurship and Innovation': 'Life Skills & Social Responsibility',
  'General Knowledge (Science, Technology, Environment)': 'Science',
};

export const QUIZ_DIFFICULTIES: QuizDifficulty[] = ['Easy', 'Medium', 'Hard', 'Advanced'];

export function createEmptyQuizCategoryStats(): Record<QuizCategory, QuizCategoryProgress> {
  return QUIZ_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = { attempted: 0, correct: 0, quizzes: 0 };
    return acc;
  }, {} as Record<QuizCategory, QuizCategoryProgress>);
}

export function createEmptyQuizClassStats(): Record<QuizClassLevel, QuizCategoryProgress> {
  return QUIZ_CLASS_LEVELS.reduce((acc, cls) => {
    acc[cls] = { attempted: 0, correct: 0, quizzes: 0 };
    return acc;
  }, {} as Record<QuizClassLevel, QuizCategoryProgress>);
}

export const INITIAL_QUIZ_PROGRESS: QuizProgress = {
  totalQuizzesCompleted: 0,
  totalQuestionsAnswered: 0,
  totalCorrect: 0,
  lastDailyQuizDate: undefined,
  dailyQuizCompletedDates: [],
  practiceXpDate: undefined,
  practiceXpCountToday: 0,
  categoryStats: createEmptyQuizCategoryStats(),
  recentAttempts: [],
  wrongQuestionIds: [],
};

export const INITIAL_CHARACTER_STATE: CharacterState = {
  selectedCharacterId: 'ayan',
  customName: '',
  outfit: 'starter_hoodie',
  accessory: 'none',
  background: 'study_desk',
  pose: 'calm',
  onboarded: false,
  seenUnlockIds: [
    'outfit:starter_hoodie',
    'accessory:none',
    'background:study_desk',
    'pose:calm',
    'pose:studying',
  ],
};

export const INITIAL_STATE: UserState = {
  xp: 150,
  streak: 0,
  lastActiveDate: new Date().toISOString(),
  lastStreakDate: undefined,
  lastDailyBonusDate: undefined,
  studyTime: 0,
  subjects: [],
  tasks: [],
  history: [],
  examRoutine: [],
  extracurriculars: [],
  profile: {},
  studyGoals: {
    dailyStudyHours: 2,
    weeklyStudyHours: 14,
    weeklyExtracurricularHours: 4,
  },
  dailyRoutine: [],
  reflections: [],
  supportDrafts: [],
  studyPlanner: {
    dailyAvailableMinutes: 90,
    placements: {},
    completedTasks: {},
    examPlan: null,
  },
  quizProgress: INITIAL_QUIZ_PROGRESS,
  character: INITIAL_CHARACTER_STATE,
  distractionLogs: [],
  streakFreezeCount: 1,
  achievements: [],
  achievementDates: {},
  activeTimer: null,
  activeStopwatch: null,
  pomodoroConfig: {
    studyTime: 25,
    breakTime: 5,
    longBreakTime: 15,
    longBreakInterval: 4,
  }
};

export const EDUCATION_BOARDS = [
  'Dhaka Board',
  'Chattogram Board',
  'Rajshahi Board',
  'Cumilla Board',
  'Jashore Board',
  'Sylhet Board',
  'Dinajpur Board',
  'Barishal Board',
  'Mymensingh Board',
  'Madrasah Board',
  'Technical Board',
  'English Medium / Other',
];

export const STUDENT_GRADES = [
  'Class 6',
  'Class 7',
  'Class 8',
  'SSC (Class 9-10)',
  'HSC (Class 11-12)',
  'Admission / University',
  'Other',
];

export const EXTRACURRICULAR_CATEGORIES: ExtracurricularCategory[] = [
  'Club',
  'Sports',
  'Volunteering',
  'Competition',
  'Arts',
  'Leadership',
  'Donation',
  'Other',
];

export const EXTRACURRICULAR_STATUSES: ExtracurricularStatus[] = [
  'Planned',
  'In Progress',
  'Completed',
];

export const DONATION_TYPES = [
  'Books / Study Supplies',
  'Charity / Zakat / Sadaqah',
  'Food / Essentials',
  'Community Help',
  'Other',
];

export const PROJECT_FACEBOOK_HANDLE = 'abdullah0al0mamun';
export const PROJECT_CONTACT_URL = 'https://www.facebook.com/abdullah0al0mamun';
export const PROJECT_WHATSAPP_HANDLE = 'abdullah0al0mamun';
export const PROJECT_YOUTUBE_HANDLE = '@bedeftup';
export const PROJECT_YOUTUBE_URL = 'https://www.youtube.com/@bedeftup';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // Study
  { id: 'first_quest', name: 'Focused Learner', description: 'Complete your first study quest', icon: '🎯', xp: 50, category: 'study', rarity: 'common', target: 1 },
  { id: 'focus_hours_5', name: 'Steady Focus', description: 'Log 5 hours of study focus time', icon: '⏱️', xp: 120, category: 'study', rarity: 'common', target: 5 },
  { id: 'streak_7', name: '7 Day Streak', description: 'Maintain study consistency for 7 days', icon: '🔥', xp: 200, category: 'study', rarity: 'rare', target: 7 },
  { id: 'night_grinder', name: 'Night Grinder', description: 'Complete a study session after 11 PM', icon: '🌙', xp: 100, category: 'study', rarity: 'rare', target: 1 },
  { id: 'revision_king', name: 'Revision King', description: 'Complete 10 chapters or reviews', icon: '👑', xp: 150, category: 'study', rarity: 'rare', target: 10 },
  { id: 'focus_hours_25', name: 'Deep Scholar', description: 'Log 25 hours of dedicated study time', icon: '📚', xp: 350, category: 'study', rarity: 'epic', target: 25 },
  { id: 'streak_30', name: '30 Day Discipline', description: 'Maintain your study streak for 30 days', icon: '🛡️', xp: 400, category: 'study', rarity: 'milestone', target: 30 },

  // Quiz
  { id: 'quiz_starter', name: 'Curious Mind', description: 'Complete your first quiz in Quiz Zone', icon: '💡', xp: 50, category: 'quiz', rarity: 'common', target: 1 },
  { id: 'quiz_sharp_90', name: 'Sharp Recall', description: 'Score 90%+ on a quiz of 5+ questions', icon: '🎯', xp: 120, category: 'quiz', rarity: 'rare', target: 1 },
  { id: 'quiz_daily_5', name: 'Daily Challenger', description: 'Complete 5 Daily Quizzes', icon: '📅', xp: 150, category: 'quiz', rarity: 'rare', target: 5 },
  { id: 'quiz_explorer_5', name: 'Knowledge Explorer', description: 'Practice across 5 different quiz categories', icon: '🧭', xp: 180, category: 'quiz', rarity: 'milestone', target: 5 },
  { id: 'quiz_master_10', name: 'Quiz Builder', description: 'Complete 10 quizzes', icon: '🧠', xp: 150, category: 'quiz', rarity: 'rare', target: 10 },
  { id: 'quiz_scholar_25', name: 'Quiz Scholar', description: 'Complete 25 quizzes across subjects', icon: '🏅', xp: 250, category: 'quiz', rarity: 'epic', target: 25 },

  // Personal Development
  { id: 'routine_builder', name: 'Routine Architect', description: 'Complete at least 3 daily routine blocks', icon: '🗓️', xp: 60, category: 'personal', rarity: 'common', target: 3 },
  { id: 'reflection_7', name: 'Mindful Journaler', description: 'Write 7 daily self-reflections', icon: '📝', xp: 120, category: 'personal', rarity: 'rare', target: 7 },
  { id: 'skill_explorer', name: 'Balanced Grower', description: 'Complete 3 club, sports, arts, or competition activities', icon: '🌱', xp: 80, category: 'personal', rarity: 'common', target: 3 },
  { id: 'level_5_discipline', name: 'Rising Disciplined', description: 'Reach Level 5 through consistent growth', icon: '⚡', xp: 150, category: 'personal', rarity: 'milestone', target: 5 },
  { id: 'all_rounder', name: 'All-Rounder Student', description: 'Combine 3h study, 3 quizzes, and 2 completed activities', icon: '🌟', xp: 250, category: 'personal', rarity: 'epic', target: 3 },

  // Volunteering & Social Service (strictly self-reported completed volunteering/leadership or civic quizzes)
  { id: 'helping_hand', name: 'Helping Hand', description: 'Complete 1 self-reported volunteering or leadership activity', icon: '🤝', xp: 75, category: 'volunteering', rarity: 'common', target: 1, selfReportedOnly: true },
  { id: 'civic_learner', name: 'Civic Aware', description: 'Answer 10 volunteering & civic quiz questions correctly', icon: '🏛️', xp: 100, category: 'volunteering', rarity: 'rare', target: 10 },
  { id: 'community_builder', name: 'Community Builder', description: 'Complete 3 self-reported volunteering or leadership activities', icon: '🏘️', xp: 150, category: 'volunteering', rarity: 'rare', target: 3, selfReportedOnly: true },
  { id: 'social_guardian', name: 'Social Guardian', description: 'Complete 5 self-reported volunteering or leadership activities', icon: '🕊️', xp: 250, category: 'volunteering', rarity: 'epic', target: 5, selfReportedOnly: true },
  { id: 'alor_sohojatri', name: 'আলোর সহযাত্রী', description: 'Complete 10 self-reported volunteering or leadership acts of service', icon: '🕯️', xp: 300, category: 'volunteering', rarity: 'milestone', target: 10, selfReportedOnly: true },
  { id: 'manobotar_feriwala', name: 'মানবতার ফেরিওয়ালা', description: 'Complete 15 self-reported volunteering or leadership acts of service', icon: '❤️', xp: 400, category: 'volunteering', rarity: 'epic', target: 15, selfReportedOnly: true },
];

export const BREAK_SUGGESTIONS = [
  { icon: <Droplets className="w-5 h-5 text-cyan-400" />, text: "পানি পান করো", desc: "মনোযোগ ধরে রাখতে হাইড্রেশন জরুরি।" },
  { icon: <Activity className="w-5 h-5 text-green-400" />, text: "শরীর স্ট্রেচ করো", desc: "ঘাড় এবং পিঠের টান কমাতে সাহায্য করবে।" },
  { icon: <TimerIcon className="w-5 h-5 text-orange-400" />, text: "২ মিনিট হাঁটো", desc: "রক্ত সঞ্চালন বৃদ্ধি করে ক্লান্তি দূর করবে।" },
  { icon: <Smile className="w-5 h-5 text-yellow-400" />, text: "গভীর শ্বাস নাও", desc: "৫ বার গভীর শ্বাস নিয়ে মন শান্ত করো।" },
  { icon: <Wind className="w-5 h-5 text-purple-400" />, text: "চোখকে বিশ্রাম দাও", desc: "২০ সেকেন্ড দূরে কোথাও তাকিয়ে থাকো।" },
  { icon: <X className="w-5 h-5 text-red-500" />, text: "ফোন স্ক্রলিং থেকে দূরে থাকো", desc: "বিরতির সময় সোশ্যাল মিডিয়া মস্তিষ্ককে আরও ক্লান্ত করে।" }
];

export const RANKS = [
  { level: 1, name: 'Learning Warrior', icon: <Droplets className="w-4 h-4" />, color: 'text-slate-400', bg: 'bg-slate-400/10', glow: 'shadow-slate-500/20' },
  { level: 5, name: 'Steady Explorer', icon: <Terminal className="w-4 h-4" />, color: 'text-emerald-400', bg: 'bg-emerald-400/10', glow: 'shadow-emerald-500/20' },
  { level: 10, name: 'Goal Seeker', icon: <Cpu className="w-4 h-4" />, color: 'text-cyan-400', bg: 'bg-cyan-400/10', glow: 'shadow-cyan-500/20' },
  { level: 20, name: 'Focused Scholar', icon: <Sparkles className="w-4 h-4" />, color: 'text-sky-400', bg: 'bg-sky-400/10', glow: 'shadow-sky-500/20' },
  { level: 35, name: 'Habit Architect', icon: <Layout className="w-4 h-4" />, color: 'text-indigo-400', bg: 'bg-indigo-400/10', glow: 'shadow-indigo-500/20' },
  { level: 50, name: 'Master Learning Warrior', icon: <Zap className="w-4 h-4" />, color: 'text-purple-400', bg: 'bg-purple-400/10', glow: 'shadow-purple-500/20' },
  { level: 75, name: 'Wisdom Mentor', icon: <Crown className="w-4 h-4" />, color: 'text-amber-400', bg: 'bg-amber-400/10', glow: 'shadow-amber-500/20' },
  { level: 100, name: 'Legendary Learning Warrior', icon: <InfinityIcon className="w-4 h-4" />, color: 'text-rose-400', bg: 'bg-rose-400/10', glow: 'shadow-rose-500/20' },
];

export const TABS = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
  { id: 'syllabus', icon: BookOpen, label: 'Study' },
  { id: 'focus', icon: TimerIcon, label: 'Focus' },
  { id: 'community', icon: HeartHandshake, label: 'Community' },
  { id: 'analytics', icon: BarChart3, label: 'Stats' },
  { id: 'settings', icon: User, label: 'Dev' }
];
