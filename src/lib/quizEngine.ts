import {
  createEmptyQuizCategoryStats,
  createEmptyQuizClassStats,
  INITIAL_QUIZ_PROGRESS,
  QUIZ_CATEGORIES,
  QUIZ_CLASS_LEVELS,
} from '@/constants';
import { QUIZ_QUESTION_BANK } from '@/data/quizBank';
import { getLocalDateKey } from '@/lib/gamification';
import {
  QuizAttemptSummary,
  QuizCategory,
  QuizClassLevel,
  QuizDifficulty,
  QuizMode,
  QuizProgress,
  QuizQuestion,
  UserState,
} from '@/types';

export const DAILY_QUIZ_XP_BASE = 30;
export const DAILY_QUIZ_XP_HIGH_ACCURACY_BONUS = 10;
export const PRACTICE_QUIZ_XP = 15;
export const PRACTICE_XP_DAILY_CAP = 3;
export const MIN_PRACTICE_QUESTIONS_FOR_XP = 5;

function hashDateKey(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRng(seed: string): () => number {
  let state = hashDateKey(seed) || 1;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffleQuestions<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deterministically selects 5 balanced Daily Quiz questions from rotating categories
 * for a given local date key (YYYY-MM-DD), running 100% offline.
 */
export function buildDailyQuiz(
  dateKey: string = getLocalDateKey(),
  bank: QuizQuestion[] = QUIZ_QUESTION_BANK
): QuizQuestion[] {
  const rng = createSeededRng(`studyos-daily-${dateKey}`);
  const picked: QuizQuestion[] = [];
  const pickedIds = new Set<string>();

  const shuffledCategories = shuffleQuestions(QUIZ_CATEGORIES, rng);
  for (const cat of shuffledCategories) {
    if (picked.length >= 5) break;
    const pool = bank.filter(q => q.category === cat);
    if (pool.length > 0) {
      const idx = Math.floor(rng() * pool.length);
      const q = pool[idx];
      picked.push(q);
      pickedIds.add(q.id);
    }
  }

  const remaining = shuffleQuestions(
    bank.filter(q => !pickedIds.has(q.id)),
    rng
  );
  while (picked.length < 5 && remaining.length > 0) {
    const next = remaining.shift()!;
    picked.push(next);
    pickedIds.add(next.id);
  }

  return shuffleQuestions(picked, rng);
}

/**
 * Selects 5-20 unique questions for category practice, optionally filtered by difficulty, class level, and subtopic.
 */
export function buildPracticeQuiz(
  category: QuizCategory,
  difficulty: QuizDifficulty | 'All' = 'All',
  count: number = 5,
  bank: QuizQuestion[] = QUIZ_QUESTION_BANK,
  rng: () => number = Math.random,
  classLevel: QuizClassLevel | 'All' = 'All',
  subtopic: string | 'All' = 'All'
): QuizQuestion[] {
  const clampedCount = Math.min(20, Math.max(5, count));
  const pool = bank.filter(
    q =>
      q.category === category &&
      (difficulty === 'All' || q.difficulty === difficulty) &&
      (classLevel === 'All' || q.classLevel === classLevel) &&
      (subtopic === 'All' || q.subtopic === subtopic)
  );
  return shuffleQuestions(pool, rng).slice(0, clampedCount);
}

/**
 * Selects 5-20 unique questions for a selected class level (Class 6-12), optionally filtered by category, subtopic, and difficulty.
 */
export function buildClassLevelQuiz(
  classLevel: QuizClassLevel,
  count: number = 10,
  category: QuizCategory | 'All' = 'All',
  difficulty: QuizDifficulty | 'All' = 'All',
  subtopic: string | 'All' = 'All',
  bank: QuizQuestion[] = QUIZ_QUESTION_BANK,
  rng: () => number = Math.random
): QuizQuestion[] {
  const clampedCount = Math.min(20, Math.max(5, count));
  const pool = bank.filter(
    q =>
      q.classLevel === classLevel &&
      (category === 'All' || q.category === category) &&
      (difficulty === 'All' || q.difficulty === difficulty) &&
      (subtopic === 'All' || q.subtopic === subtopic)
  );
  return shuffleQuestions(pool, rng).slice(0, clampedCount);
}

/**
 * Selects 5-20 unique questions across categories matching a specific difficulty (and optional class level).
 */
export function buildDifficultyQuiz(
  difficulty: QuizDifficulty,
  count: number = 10,
  bank: QuizQuestion[] = QUIZ_QUESTION_BANK,
  rng: () => number = Math.random,
  classLevel: QuizClassLevel | 'All' = 'All'
): QuizQuestion[] {
  const clampedCount = Math.min(20, Math.max(5, count));
  const pool = bank.filter(
    q => q.difficulty === difficulty && (classLevel === 'All' || q.classLevel === classLevel)
  );
  return shuffleQuestions(pool, rng).slice(0, clampedCount);
}

/**
 * Selects 5-20 unique questions randomly across the entire offline bank (optionally scoped to a class level).
 */
export function buildRandomQuiz(
  count: number = 10,
  bank: QuizQuestion[] = QUIZ_QUESTION_BANK,
  rng: () => number = Math.random,
  classLevel: QuizClassLevel | 'All' = 'All'
): QuizQuestion[] {
  const clampedCount = Math.min(20, Math.max(5, count));
  const pool = classLevel === 'All' ? bank : bank.filter(q => q.classLevel === classLevel);
  return shuffleQuestions(pool, rng).slice(0, clampedCount);
}

/**
 * Selects previously missed questions for focused mastery review.
 */
export function buildWrongAnswerReviewQuiz(
  wrongQuestionIds: string[],
  count: number = 10,
  bank: QuizQuestion[] = QUIZ_QUESTION_BANK,
  rng: () => number = Math.random
): QuizQuestion[] {
  const wrongSet = new Set(wrongQuestionIds);
  const pool = bank.filter(q => wrongSet.has(q.id));
  const clampedCount = Math.min(20, Math.max(1, count));
  return shuffleQuestions(pool, rng).slice(0, clampedCount);
}

export interface QuizScoreResult {
  score: number;
  total: number;
  accuracy: number;
  byCategory: Record<QuizCategory, { attempted: number; correct: number }>;
  byClassLevel: Record<QuizClassLevel, { attempted: number; correct: number }>;
  wrongIds: string[];
  correctIds: string[];
}

export function scoreQuizAttempt(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>
): QuizScoreResult {
  const byCategory: Record<QuizCategory, { attempted: number; correct: number }> = Object.keys(
    createEmptyQuizCategoryStats()
  ).reduce((acc, cat) => {
    acc[cat as QuizCategory] = { attempted: 0, correct: 0 };
    return acc;
  }, {} as Record<QuizCategory, { attempted: number; correct: number }>);

  const byClassLevel: Record<QuizClassLevel, { attempted: number; correct: number }> = Object.keys(
    createEmptyQuizClassStats()
  ).reduce((acc, cls) => {
    acc[cls as QuizClassLevel] = { attempted: 0, correct: 0 };
    return acc;
  }, {} as Record<QuizClassLevel, { attempted: number; correct: number }>);

  let score = 0;
  const wrongIds: string[] = [];
  const correctIds: string[] = [];

  for (const q of questions) {
    const chosen = selectedAnswers[q.id];
    const isCorrect = chosen === q.correctIndex;
    byCategory[q.category].attempted += 1;
    if (byClassLevel[q.classLevel]) {
      byClassLevel[q.classLevel].attempted += 1;
    }
    if (isCorrect) {
      score += 1;
      byCategory[q.category].correct += 1;
      if (byClassLevel[q.classLevel]) {
        byClassLevel[q.classLevel].correct += 1;
      }
      correctIds.push(q.id);
    } else {
      wrongIds.push(q.id);
    }
  }

  const total = questions.length;
  const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
  return { score, total, accuracy, byCategory, byClassLevel, wrongIds, correctIds };
}

export type QuizXpReasonKey =
  | 'dailyRewardedAlreadyReason'
  | 'dailyCompletedBonusReason'
  | 'dailyCompletedReason'
  | 'shortPracticeReason'
  | 'practiceCapReachedReason'
  | 'practiceCompletedReason'
  | 'wrongReviewCompletedReason';

export function calculateQuizXpReward(
  progress: QuizProgress,
  mode: QuizMode,
  totalQuestions: number,
  accuracy: number,
  todayKey: string = getLocalDateKey()
): { xpAwarded: number; reason: string; reasonKey: QuizXpReasonKey; capReached: boolean } {
  if (mode === 'wrong_review') {
    return {
      xpAwarded: 0,
      reason: 'Mistake review completed — mastery strengthened',
      reasonKey: 'wrongReviewCompletedReason',
      capReached: false,
    };
  }

  if (mode === 'daily') {
    if (progress.lastDailyQuizDate === todayKey) {
      return {
        xpAwarded: 0,
        reason: 'Daily Quiz already rewarded today — practice replay completed',
        reasonKey: 'dailyRewardedAlreadyReason',
        capReached: true,
      };
    }
    const bonus = accuracy >= 80 ? DAILY_QUIZ_XP_HIGH_ACCURACY_BONUS : 0;
    return {
      xpAwarded: DAILY_QUIZ_XP_BASE + bonus,
      reason: bonus > 0 ? 'Daily Quiz completed (80%+ accuracy bonus)' : 'Daily Quiz completed',
      reasonKey: bonus > 0 ? 'dailyCompletedBonusReason' : 'dailyCompletedReason',
      capReached: false,
    };
  }

  if (totalQuestions < MIN_PRACTICE_QUESTIONS_FOR_XP) {
    return {
      xpAwarded: 0,
      reason: 'Short practice completed',
      reasonKey: 'shortPracticeReason',
      capReached: false,
    };
  }

  const usedToday = progress.practiceXpDate === todayKey ? progress.practiceXpCountToday : 0;
  if (usedToday >= PRACTICE_XP_DAILY_CAP) {
    return {
      xpAwarded: 0,
      reason: `Daily practice XP limit (${PRACTICE_XP_DAILY_CAP}/day) reached — free practice still open`,
      reasonKey: 'practiceCapReachedReason',
      capReached: true,
    };
  }

  return {
    xpAwarded: PRACTICE_QUIZ_XP,
    reason: 'Quiz practice completed',
    reasonKey: 'practiceCompletedReason',
    capReached: false,
  };
}

export function applyCompletedQuizToUser(
  prev: UserState,
  params: {
    mode: QuizMode;
    category: QuizCategory | 'Daily Mix' | 'All Categories' | 'Wrong Review';
    classLevel?: QuizClassLevel | 'All Classes';
    subtopic?: string;
    difficulty: QuizDifficulty | 'Mixed';
    questions: QuizQuestion[];
    selectedAnswers: Record<string, number>;
    durationSeconds?: number;
    todayKey?: string;
    now?: Date;
  }
): {
  nextUser: UserState;
  result: QuizScoreResult;
  xpAwarded: number;
  xpReason: string;
  xpReasonKey: QuizXpReasonKey;
  capReached: boolean;
} {
  const now = params.now ?? new Date();
  const todayKey = params.todayKey ?? getLocalDateKey(now);
  const currentProgress: QuizProgress = prev.quizProgress ?? INITIAL_QUIZ_PROGRESS;

  const result = scoreQuizAttempt(params.questions, params.selectedAnswers);
  const reward = calculateQuizXpReward(
    currentProgress,
    params.mode,
    result.total,
    result.accuracy,
    todayKey
  );

  const nextCategoryStats = { ...currentProgress.categoryStats };
  for (const cat of QUIZ_CATEGORIES) {
    const existing = nextCategoryStats[cat] ?? { attempted: 0, correct: 0, quizzes: 0 };
    const delta = result.byCategory[cat];
    nextCategoryStats[cat] = {
      attempted: existing.attempted + delta.attempted,
      correct: existing.correct + delta.correct,
      quizzes: existing.quizzes + (delta.attempted > 0 ? 1 : 0),
    };
  }

  const baseClassStats = currentProgress.classLevelStats ?? createEmptyQuizClassStats();
  const nextClassLevelStats = { ...baseClassStats };
  for (const cls of QUIZ_CLASS_LEVELS) {
    const existing = nextClassLevelStats[cls] ?? { attempted: 0, correct: 0, quizzes: 0 };
    const delta = result.byClassLevel[cls];
    nextClassLevelStats[cls] = {
      attempted: existing.attempted + delta.attempted,
      correct: existing.correct + delta.correct,
      quizzes: existing.quizzes + (delta.attempted > 0 ? 1 : 0),
    };
  }

  const attemptSummary: QuizAttemptSummary = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    mode: params.mode,
    category: params.category,
    classLevel: params.classLevel,
    subtopic: params.subtopic,
    difficulty: params.difficulty,
    score: result.score,
    total: result.total,
    accuracy: result.accuracy,
    xpAwarded: reward.xpAwarded,
    completedAt: now.toISOString(),
    durationSeconds: params.durationSeconds,
    questionIds: params.questions.map(q => q.id),
    selectedAnswers: { ...params.selectedAnswers },
  };

  const dailyDates = currentProgress.dailyQuizCompletedDates ?? [];
  const nextDailyDates =
    params.mode === 'daily' && !dailyDates.includes(todayKey)
      ? [todayKey, ...dailyDates].slice(0, 60)
      : dailyDates;

  const prevPracticeCountToday =
    currentProgress.practiceXpDate === todayKey ? currentProgress.practiceXpCountToday : 0;

  const isXpPracticeMode =
    params.mode === 'practice' ||
    params.mode === 'chapter_practice' ||
    params.mode === 'class_level' ||
    params.mode === 'difficulty' ||
    params.mode === 'random';

  // Update wrongQuestionIds: remove questions answered correctly now, add questions missed now
  const wrongSet = new Set(currentProgress.wrongQuestionIds ?? []);
  for (const id of result.correctIds) {
    wrongSet.delete(id);
  }
  for (const id of result.wrongIds) {
    wrongSet.add(id);
  }

  const nextProgress: QuizProgress = {
    totalQuizzesCompleted: currentProgress.totalQuizzesCompleted + 1,
    totalQuestionsAnswered: currentProgress.totalQuestionsAnswered + result.total,
    totalCorrect: currentProgress.totalCorrect + result.score,
    lastDailyQuizDate:
      params.mode === 'daily' ? todayKey : currentProgress.lastDailyQuizDate,
    dailyQuizCompletedDates: nextDailyDates,
    practiceXpDate:
      isXpPracticeMode && reward.xpAwarded > 0
        ? todayKey
        : currentProgress.practiceXpDate,
    practiceXpCountToday:
      isXpPracticeMode && reward.xpAwarded > 0
        ? prevPracticeCountToday + 1
        : prevPracticeCountToday,
    categoryStats: nextCategoryStats,
    classLevelStats: nextClassLevelStats,
    recentAttempts: [attemptSummary, ...(currentProgress.recentAttempts ?? [])].slice(0, 20),
    wrongQuestionIds: Array.from(wrongSet).slice(0, 200),
  };

  return {
    nextUser: {
      ...prev,
      quizProgress: nextProgress,
    },
    result,
    xpAwarded: reward.xpAwarded,
    xpReason: reward.reason,
    xpReasonKey: reward.reasonKey,
    capReached: reward.capReached,
  };
}

export function getWeakestQuizCategory(
  progress?: QuizProgress
): { category: QuizCategory; accuracy: number; attempted: number } | null {
  if (!progress) return null;
  let weakest: { category: QuizCategory; accuracy: number; attempted: number } | null = null;
  for (const cat of QUIZ_CATEGORIES) {
    const stat = progress.categoryStats[cat];
    if (!stat || stat.attempted < 2) continue;
    const acc = Math.round((stat.correct / stat.attempted) * 100);
    if (acc < 75 && (!weakest || acc < weakest.accuracy)) {
      weakest = { category: cat, accuracy: acc, attempted: stat.attempted };
    }
  }
  return weakest;
}

const STOP_WORDS = new Set([
  'and',
  'the',
  'for',
  'with',
  'from',
  'into',
  'about',
  'basic',
  'basics',
  'introduction',
  'intro',
  'part',
  'unit',
  'lesson',
  'chapter',
  'এবং',
  'ও',
  'এর',
  'পরিচিতি',
  'প্রাথমিক',
  'অধ্যায়',
  'অধ্যায়',
  'পাঠ',
]);

function normalizeText(value?: string): string {
  if (!value) return '';
  return value
    .toLowerCase()
    .replace(/[^\w\s\u0980-\u09FF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveAllowedClassLevels(userGrade?: string): QuizClassLevel[] | null {
  if (!userGrade) return null;
  const g = userGrade.toLowerCase();
  if (g.includes('class 6')) return ['Class 6'];
  if (g.includes('class 7')) return ['Class 7'];
  if (g.includes('class 8')) return ['Class 8'];
  if (g.includes('ssc') || g.includes('9-10')) return ['Class 9', 'Class 10'];
  if (g.includes('hsc') || g.includes('11-12')) return ['Class 11', 'Class 12'];
  if (g.includes('admission') || g.includes('university')) {
    return ['Class 9', 'Class 10', 'Class 11', 'Class 12'];
  }
  return null;
}

export function findQuestionsForChapter(
  subjectName: string,
  chapterName: string,
  userGrade?: string,
  bank: QuizQuestion[] = QUIZ_QUESTION_BANK
): QuizQuestion[] {
  if (!subjectName || !chapterName) return [];

  const cleanSubject = normalizeText(subjectName);
  const cleanChapter = normalizeText(
    chapterName
      .replace(/chapter\s*\d+[\s:.-]*/i, '')
      .replace(/অধ্যা[য়য়]\s*[\d০-৯]+[\s:.-]*/i, '')
  );

  if (!cleanChapter || cleanChapter.length < 2) return [];

  let domain: string | null = null;
  if (cleanSubject.includes('physic') || cleanSubject.includes('পদার্থ')) {
    domain = 'physics';
  } else if (cleanSubject.includes('chem') || cleanSubject.includes('রসায়ন') || cleanSubject.includes('রসায়ন')) {
    domain = 'chemistry';
  } else if (cleanSubject.includes('bio') || cleanSubject.includes('জীব')) {
    domain = 'biology';
  } else if (cleanSubject.includes('science') || cleanSubject.includes('বিজ্ঞান')) {
    domain = 'science';
  } else if (cleanSubject.includes('math') || cleanSubject.includes('গণিত') || cleanSubject.includes('হিসাব')) {
    domain = 'math';
  } else if (
    cleanSubject.includes('ict') ||
    cleanSubject.includes('তথ্য') ||
    cleanSubject.includes('computer') ||
    cleanSubject.includes('কম্পিউটার')
  ) {
    domain = 'ict';
  } else if (cleanSubject.includes('eng') || cleanSubject.includes('ইংরেজি') || cleanSubject.includes('ইংরেজী')) {
    domain = 'english';
  } else if (
    cleanSubject.includes('bangladesh') ||
    cleanSubject.includes('বাংলাদেশ') ||
    cleanSubject.includes('bgs') ||
    cleanSubject.includes('ইতিহাস') ||
    cleanSubject.includes('ভূগোল') ||
    cleanSubject.includes('gk') ||
    cleanSubject.includes('সাধারণ জ্ঞান')
  ) {
    domain = 'bgs';
  } else if (
    cleanSubject.includes('life skill') ||
    cleanSubject.includes('civic') ||
    cleanSubject.includes('নাগরিক') ||
    cleanSubject.includes('পৌরনীতি')
  ) {
    domain = 'lifeskills';
  }

  if (!domain) return [];

  const allowedClasses = resolveAllowedClassLevels(userGrade);

  const candidates = bank.filter(q => {
    if (allowedClasses && !allowedClasses.includes(q.classLevel)) {
      return false;
    }
    if (domain === 'physics') {
      return q.category === 'Science' && (q.subtopic === 'Physics' || q.subtopic === 'General Science');
    }
    if (domain === 'chemistry') {
      return q.category === 'Science' && (q.subtopic === 'Chemistry' || q.subtopic === 'General Science');
    }
    if (domain === 'biology') {
      return q.category === 'Science' && (q.subtopic === 'Biology' || q.subtopic === 'General Science');
    }
    if (domain === 'science') {
      return q.category === 'Science';
    }
    if (domain === 'math') {
      return q.category === 'Mathematics & Logic';
    }
    if (domain === 'ict') {
      return q.category === 'ICT & Technology';
    }
    if (domain === 'english') {
      return q.category === 'English';
    }
    if (domain === 'bgs') {
      return q.category === 'Bangladesh & World General Knowledge';
    }
    if (domain === 'lifeskills') {
      return q.category === 'Life Skills & Social Responsibility';
    }
    return false;
  });

  const chapterTokens = cleanChapter
    .split(' ')
    .filter(w => w.length >= 3 && !STOP_WORDS.has(w));

  const matched = candidates.filter(q => {
    const qTopic = normalizeText(q.topic);
    const qTopicBn = normalizeText(q.topicBn);
    const qSubtopic = normalizeText(q.subtopic);
    const qSubtopicBn = normalizeText(q.subtopicBn);

    const targets = [qTopic, qTopicBn, qSubtopic, qSubtopicBn].filter(Boolean);
    const compactChapter = cleanChapter.replace(/\s+/g, '');

    for (const target of targets) {
      if (cleanChapter === target) return true;
      if (target.length >= 4 && cleanChapter.includes(target)) return true;
      if (cleanChapter.length >= 4 && target.includes(cleanChapter)) return true;
      const compactTarget = target.replace(/\s+/g, '');
      if (compactChapter.length >= 4 && compactTarget.length >= 4) {
        if (compactChapter === compactTarget || compactChapter.includes(compactTarget)) return true;
      }
    }

    // Exact token match against topic/subtopic tokens (no partial substring guesses)
    const topicOnlyTokens = new Set([
      ...qTopic.split(' '),
      ...qTopicBn.split(' '),
    ].filter(t => t.length >= 3 && !STOP_WORDS.has(t)));

    for (const w of chapterTokens) {
      if (topicOnlyTokens.has(w)) return true;
    }

    return false;
  });

  return matched.slice(0, 10);
}
