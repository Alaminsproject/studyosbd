import { format, subDays } from 'date-fns';
import {
  ACHIEVEMENTS,
  createEmptyQuizCategoryStats,
  createEmptyQuizClassStats,
  INITIAL_CHARACTER_STATE,
  INITIAL_QUIZ_PROGRESS,
  INITIAL_STATE,
  LEGACY_QUIZ_CATEGORY_MAP,
  QUIZ_CATEGORIES,
  QUIZ_CLASS_LEVELS,
} from '@/constants';
import {
  AchievementDefinition,
  PomodoroMode,
  QuizCategory,
  QuizClassLevel,
  QuizProgress,
  StudySession,
  UserState,
} from '@/types';
import { getResolvedCharacterState } from '@/lib/characterSystem';

export const DAILY_FOCUS_XP_CAP = 400;
export const MAX_DAILY_REVIEW_XP_COUNT = 5;
export const MAX_DAILY_SETUP_XP_COUNT = 2;

export function getLocalDateKey(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

export function resolveQuizCategoryMigration(rawCategory: unknown): QuizCategory | null {
  if (typeof rawCategory !== 'string') return null;
  if ((QUIZ_CATEGORIES as string[]).includes(rawCategory)) {
    return rawCategory as QuizCategory;
  }
  return LEGACY_QUIZ_CATEGORY_MAP[rawCategory] ?? null;
}

export function hydrateUserState(raw: unknown): UserState {
  if (!raw || typeof raw !== 'object') {
    return INITIAL_STATE;
  }

  const parsed = raw as Partial<UserState>;

  const subjects = Array.isArray(parsed.subjects)
    ? parsed.subjects.map((sub) => {
        const chapters = Array.isArray(sub.chapters)
          ? sub.chapters.map((ch) => ({
              ...ch,
              notes: typeof ch.notes === 'string' ? ch.notes : undefined,
              notesUpdatedAt: typeof ch.notesUpdatedAt === 'string' ? ch.notesUpdatedAt : undefined,
              lastTestedAt: typeof ch.lastTestedAt === 'string' ? ch.lastTestedAt : undefined,
              testScore: typeof ch.testScore === 'number' ? ch.testScore : undefined,
              testTotal: typeof ch.testTotal === 'number' ? ch.testTotal : undefined,
              xpAwarded: ch.xpAwarded ?? Boolean(ch.completed),
            }))
          : [];
        const allDone = chapters.length > 0 && chapters.every((c) => c.completed);
        return {
          ...sub,
          chapters,
          masteryXpAwarded: sub.masteryXpAwarded ?? allDone,
        };
      })
    : [];

  const pomodoroConfig = {
    studyTime: Math.min(180, Math.max(1, Number(parsed.pomodoroConfig?.studyTime) || INITIAL_STATE.pomodoroConfig.studyTime)),
    breakTime: Math.min(60, Math.max(1, Number(parsed.pomodoroConfig?.breakTime) || INITIAL_STATE.pomodoroConfig.breakTime)),
    longBreakTime: Math.min(90, Math.max(5, Number(parsed.pomodoroConfig?.longBreakTime) || (INITIAL_STATE.pomodoroConfig.longBreakTime ?? 15))),
    longBreakInterval: Math.min(8, Math.max(2, Number(parsed.pomodoroConfig?.longBreakInterval) || (INITIAL_STATE.pomodoroConfig.longBreakInterval ?? 4))),
  };

  let lastStreakDate = parsed.lastStreakDate;
  if (!lastStreakDate && (parsed.streak ?? 0) > 0 && parsed.lastActiveDate) {
    const d = new Date(parsed.lastActiveDate);
    if (!Number.isNaN(d.getTime())) {
      lastStreakDate = getLocalDateKey(d);
    }
  }

  const studyGoals = {
    dailyStudyHours: Math.min(16, Math.max(0.5, Number(parsed.studyGoals?.dailyStudyHours) || INITIAL_STATE.studyGoals!.dailyStudyHours)),
    weeklyStudyHours: Math.min(112, Math.max(1, Number(parsed.studyGoals?.weeklyStudyHours) || INITIAL_STATE.studyGoals!.weeklyStudyHours)),
    weeklyExtracurricularHours: Math.min(40, Math.max(0.5, Number(parsed.studyGoals?.weeklyExtracurricularHours) || INITIAL_STATE.studyGoals!.weeklyExtracurricularHours)),
  };

  const rawQuiz = parsed.quizProgress;
  const hydratedCategoryStats = createEmptyQuizCategoryStats();
  if (rawQuiz?.categoryStats && typeof rawQuiz.categoryStats === 'object') {
    for (const [rawCat, existingCat] of Object.entries(rawQuiz.categoryStats as Record<string, any>)) {
      const targetCat = resolveQuizCategoryMigration(rawCat);
      if (targetCat && existingCat && typeof existingCat === 'object') {
        hydratedCategoryStats[targetCat] = {
          attempted: hydratedCategoryStats[targetCat].attempted + (Number(existingCat.attempted) || 0),
          correct: hydratedCategoryStats[targetCat].correct + (Number(existingCat.correct) || 0),
          quizzes: hydratedCategoryStats[targetCat].quizzes + (Number(existingCat.quizzes) || 0),
        };
      }
    }
  }

  const hydratedRecentAttempts = Array.isArray(rawQuiz?.recentAttempts)
    ? rawQuiz.recentAttempts.map((attempt) => {
        if (
          attempt.category === 'Daily Mix' ||
          attempt.category === 'All Categories' ||
          attempt.category === 'Wrong Review'
        ) {
          return attempt;
        }
        const migratedCat = resolveQuizCategoryMigration(attempt.category);
        return migratedCat ? { ...attempt, category: migratedCat } : attempt;
      })
    : [];

  const hydratedClassStats = createEmptyQuizClassStats();
  if (rawQuiz?.classLevelStats && typeof rawQuiz.classLevelStats === 'object') {
    for (const cls of QUIZ_CLASS_LEVELS) {
      const existingCls = (rawQuiz.classLevelStats as Record<string, any>)[cls];
      if (existingCls && typeof existingCls === 'object') {
        hydratedClassStats[cls as QuizClassLevel] = {
          attempted: Number(existingCls.attempted) || 0,
          correct: Number(existingCls.correct) || 0,
          quizzes: Number(existingCls.quizzes) || 0,
        };
      }
    }
  }

  const quizProgress: QuizProgress = {
    totalQuizzesCompleted: Number(rawQuiz?.totalQuizzesCompleted) || 0,
    totalQuestionsAnswered: Number(rawQuiz?.totalQuestionsAnswered) || 0,
    totalCorrect: Number(rawQuiz?.totalCorrect) || 0,
    lastDailyQuizDate: typeof rawQuiz?.lastDailyQuizDate === 'string' ? rawQuiz.lastDailyQuizDate : undefined,
    dailyQuizCompletedDates: Array.isArray(rawQuiz?.dailyQuizCompletedDates) ? rawQuiz.dailyQuizCompletedDates : [],
    practiceXpDate: typeof rawQuiz?.practiceXpDate === 'string' ? rawQuiz.practiceXpDate : undefined,
    practiceXpCountToday: Number(rawQuiz?.practiceXpCountToday) || 0,
    categoryStats: hydratedCategoryStats,
    classLevelStats: hydratedClassStats,
    recentAttempts: hydratedRecentAttempts,
    wrongQuestionIds: Array.isArray(rawQuiz?.wrongQuestionIds)
      ? Array.from(new Set(rawQuiz.wrongQuestionIds.filter((id): id is string => typeof id === 'string')))
      : [],
  };

  return {
    ...INITIAL_STATE,
    ...parsed,
    xp: typeof parsed.xp === 'number' && !Number.isNaN(parsed.xp) ? parsed.xp : INITIAL_STATE.xp,
    streak: typeof parsed.streak === 'number' && !Number.isNaN(parsed.streak) ? parsed.streak : INITIAL_STATE.streak,
    studyTime: typeof parsed.studyTime === 'number' && !Number.isNaN(parsed.studyTime) ? parsed.studyTime : INITIAL_STATE.studyTime,
    streakFreezeCount:
      typeof parsed.streakFreezeCount === 'number' && !Number.isNaN(parsed.streakFreezeCount)
        ? parsed.streakFreezeCount
        : INITIAL_STATE.streakFreezeCount,
    subjects,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    history: Array.isArray(parsed.history) ? parsed.history : [],
    examRoutine: Array.isArray(parsed.examRoutine) ? parsed.examRoutine : [],
    extracurriculars: Array.isArray(parsed.extracurriculars) ? parsed.extracurriculars : [],
    profile:
      parsed.profile && typeof parsed.profile === 'object'
        ? {
            ...parsed.profile,
            leaderboardOptIn: Boolean(parsed.profile.leaderboardOptIn),
          }
        : { leaderboardOptIn: false },
    studyGoals,
    dailyRoutine: Array.isArray(parsed.dailyRoutine) ? parsed.dailyRoutine : [],
    reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
    supportDrafts: Array.isArray(parsed.supportDrafts) ? parsed.supportDrafts : [],
    studyPlanner: {
      dailyAvailableMinutes: Math.min(
        720,
        Math.max(15, Number(parsed.studyPlanner?.dailyAvailableMinutes) || 90)
      ),
      placements:
        parsed.studyPlanner?.placements && typeof parsed.studyPlanner.placements === 'object'
          ? parsed.studyPlanner.placements
          : {},
      completedTasks:
        parsed.studyPlanner?.completedTasks && typeof parsed.studyPlanner.completedTasks === 'object'
          ? parsed.studyPlanner.completedTasks
          : {},
      xpAwardedTaskIds: Array.isArray(parsed.studyPlanner?.xpAwardedTaskIds)
        ? Array.from(
            new Set(
              parsed.studyPlanner.xpAwardedTaskIds.filter(
                (id): id is string => typeof id === 'string'
              )
            )
          )
        : [],
      lastPlannerDailyBonusDate:
        typeof parsed.studyPlanner?.lastPlannerDailyBonusDate === 'string'
          ? parsed.studyPlanner.lastPlannerDailyBonusDate
          : undefined,
      examPlan:
        parsed.studyPlanner?.examPlan && typeof parsed.studyPlanner.examPlan === 'object'
          ? parsed.studyPlanner.examPlan
          : null,
    },
    quizProgress,
    character: parsed.character && typeof parsed.character === 'object'
      ? getResolvedCharacterState({ ...INITIAL_STATE, character: parsed.character } as UserState)
      : INITIAL_CHARACTER_STATE,
    distractionLogs: Array.isArray(parsed.distractionLogs) ? parsed.distractionLogs : [],
    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    achievementDates:
      parsed.achievementDates && typeof parsed.achievementDates === 'object'
        ? parsed.achievementDates
        : {},
    pomodoroConfig,
    lastStreakDate,
    activeTimer: parsed.activeTimer ?? null,
    activeStopwatch: parsed.activeStopwatch ?? null,
  };
}

export function getSuggestedExtracurricularHours(grade?: string): number {
  if (!grade) return 4;
  if (grade.startsWith('Class 6') || grade.startsWith('Class 7') || grade.startsWith('Class 8')) return 5;
  if (grade.startsWith('SSC') || grade.startsWith('HSC') || grade.startsWith('Admission')) return 3;
  return 4;
}

export function reconcileStreakForToday(prev: UserState, now: Date = new Date()): UserState {
  if (!prev.lastStreakDate || prev.streak <= 0) return prev;

  const today = getLocalDateKey(now);
  const yesterday = getLocalDateKey(subDays(now, 1));
  const twoDaysAgo = getLocalDateKey(subDays(now, 2));

  if (prev.lastStreakDate === today || prev.lastStreakDate === yesterday) {
    return prev;
  }

  if (prev.lastStreakDate === twoDaysAgo && prev.streakFreezeCount > 0) {
    return prev;
  }

  return {
    ...prev,
    streak: 0,
  };
}

export function applyStudyActivityToStreak(
  prev: UserState,
  now: Date = new Date()
): { user: UserState; freezeUsed: boolean; streakIncreased: boolean } {
  const today = getLocalDateKey(now);
  const yesterday = getLocalDateKey(subDays(now, 1));
  const twoDaysAgo = getLocalDateKey(subDays(now, 2));

  if (prev.lastStreakDate === today) {
    return {
      user: { ...prev, lastActiveDate: now.toISOString() },
      freezeUsed: false,
      streakIncreased: false,
    };
  }

  if (prev.lastStreakDate === yesterday && prev.streak > 0) {
    return {
      user: {
        ...prev,
        streak: prev.streak + 1,
        lastStreakDate: today,
        lastActiveDate: now.toISOString(),
      },
      freezeUsed: false,
      streakIncreased: true,
    };
  }

  if (prev.lastStreakDate === twoDaysAgo && prev.streak > 0 && prev.streakFreezeCount > 0) {
    return {
      user: {
        ...prev,
        streak: prev.streak + 1,
        streakFreezeCount: prev.streakFreezeCount - 1,
        lastStreakDate: today,
        lastActiveDate: now.toISOString(),
      },
      freezeUsed: true,
      streakIncreased: true,
    };
  }

  return {
    user: {
      ...prev,
      streak: 1,
      lastStreakDate: today,
      lastActiveDate: now.toISOString(),
    },
    freezeUsed: false,
    streakIncreased: true,
  };
}

export function getAchievementProgress(
  achievement: AchievementDefinition,
  user: UserState
): { current: number; target: number; met: boolean } {
  const qp = user.quizProgress ?? INITIAL_QUIZ_PROGRESS;
  const level = Math.floor(user.xp / 1000) + 1;
  const studyHours = Math.floor(user.studyTime / 3600);

  const completedQuests = user.tasks.filter((t) => t.completed).length;
  const hasNightSession = user.history.some((s) => {
    const d = new Date(s.timestamp);
    return !Number.isNaN(d.getTime()) && d.getHours() >= 23;
  });

  const totalCompletedChaptersAndReviews = user.subjects.reduce((acc, sub) => {
    return (
      acc +
      sub.chapters.reduce((cAcc, ch) => {
        const base = ch.completed ? 1 : 0;
        const reviews = ch.reviewCount ?? 0;
        return cAcc + base + reviews;
      }, 0)
    );
  }, 0);

  const distinctQuizCategories = Object.values(qp.categoryStats).filter(
    (st) => st.quizzes > 0 || st.attempted > 0
  ).length;
  const hasSharpQuiz = qp.recentAttempts.some((a) => a.total >= 5 && a.accuracy >= 90);
  const dailyQuizCount = qp.dailyQuizCompletedDates?.length ?? 0;

  const routineCompletedCount = (user.dailyRoutine ?? []).filter((r) => Boolean(r.completedDate)).length;
  const reflectionCount = (user.reflections ?? []).length;

  const extras = user.extracurriculars ?? [];
  const personalActivityCount = extras.filter(
    (a) =>
      a.status === 'Completed' &&
      (a.category === 'Club' ||
        a.category === 'Sports' ||
        a.category === 'Competition' ||
        a.category === 'Arts' ||
        a.category === 'Other')
  ).length;

  const totalCompletedActivities = extras.filter(
    (a) => a.status === 'Completed' && a.category !== 'Donation'
  ).length;

  // Strictly self-reported completed volunteering/leadership acts (Donation excluded from service badge farming)
  const completedVolunteeringActs = extras.filter(
    (a) =>
      a.status === 'Completed' &&
      (a.category === 'Volunteering' || a.category === 'Leadership')
  ).length;

  const civicCorrectCount =
    qp.categoryStats['Life Skills & Social Responsibility']?.correct ?? 0;

  let current = 0;
  switch (achievement.id) {
    case 'first_quest':
      current = Math.min(1, completedQuests);
      break;
    case 'focus_hours_5':
    case 'focus_hours_25':
      current = studyHours;
      break;
    case 'streak_7':
    case 'streak_30':
      current = user.streak;
      break;
    case 'night_grinder':
      current = hasNightSession ? 1 : 0;
      break;
    case 'revision_king':
      current = totalCompletedChaptersAndReviews;
      break;
    case 'quiz_starter':
    case 'quiz_master_10':
    case 'quiz_scholar_25':
      current = qp.totalQuizzesCompleted;
      break;
    case 'quiz_sharp_90':
      current = hasSharpQuiz ? 1 : 0;
      break;
    case 'quiz_daily_5':
      current = dailyQuizCount;
      break;
    case 'quiz_explorer_5':
      current = distinctQuizCategories;
      break;
    case 'routine_builder':
      current = routineCompletedCount;
      break;
    case 'reflection_7':
      current = reflectionCount;
      break;
    case 'skill_explorer':
      current = personalActivityCount;
      break;
    case 'level_5_discipline':
      current = level;
      break;
    case 'all_rounder':
      current =
        (studyHours >= 3 ? 1 : 0) +
        (qp.totalQuizzesCompleted >= 3 ? 1 : 0) +
        (totalCompletedActivities >= 2 ? 1 : 0);
      break;
    case 'helping_hand':
    case 'community_builder':
    case 'social_guardian':
    case 'alor_sohojatri':
    case 'manobotar_feriwala':
      current = completedVolunteeringActs;
      break;
    case 'civic_learner':
      current = civicCorrectCount;
      break;
    default:
      current = user.achievements.includes(achievement.id) ? achievement.target : 0;
  }

  const target = achievement.target;
  return {
    current: Math.min(current, target),
    target,
    met: current >= target,
  };
}

export function evaluateAchievements(
  prev: UserState,
  now: Date = new Date()
): {
  user: UserState;
  newlyUnlocked: AchievementDefinition[];
} {
  const unlockedIds = new Set(prev.achievements || []);
  const nextDates: Record<string, string> = { ...(prev.achievementDates ?? {}) };
  const newlyUnlocked: AchievementDefinition[] = [];

  let bonusXp = 0;
  for (const ach of ACHIEVEMENTS) {
    if (!unlockedIds.has(ach.id)) {
      const progress = getAchievementProgress(ach, prev);
      if (progress.met) {
        unlockedIds.add(ach.id);
        nextDates[ach.id] = now.toISOString();
        newlyUnlocked.push(ach);
        bonusXp += ach.xp;
      }
    }
  }

  if (newlyUnlocked.length === 0) {
    return { user: prev, newlyUnlocked: [] };
  }

  return {
    user: {
      ...prev,
      xp: prev.xp + bonusXp,
      achievements: Array.from(unlockedIds),
      achievementDates: nextDates,
    },
    newlyUnlocked,
  };
}

export function completeActivePomodoroIfDue(
  prev: UserState,
  now: Date = new Date()
): {
  user: UserState;
  completedMode: PomodoroMode | null;
  awardedXp: number;
  completedDuration: number;
} {
  const timer = prev.activeTimer;
  if (!timer || !timer.endTime) {
    return { user: prev, completedMode: null, awardedXp: 0, completedDuration: 0 };
  }

  const endMs = Date.parse(timer.endTime);
  if (Number.isNaN(endMs) || now.getTime() < endMs) {
    return { user: prev, completedMode: null, awardedXp: 0, completedDuration: 0 };
  }

  const preset = timer.preset ?? 'custom';
  const longBreakInterval = prev.pomodoroConfig.longBreakInterval ?? 4;
  const longBreakMinutes = prev.pomodoroConfig.longBreakTime ?? 15;

  const studySecondsForPreset =
    preset === 'starter_10'
      ? 10 * 60
      : preset === 'starter_15'
      ? 15 * 60
      : preset === 'deep'
      ? 50 * 60
      : prev.pomodoroConfig.studyTime * 60;

  if (timer.mode === 'study') {
    const actualDuration = timer.totalDuration ?? studySecondsForPreset;
    const nextSessions = (timer.sessions ?? 0) + 1;
    const isLongBreakDue =
      preset === 'custom' && nextSessions % longBreakInterval === 0;
    const nextMode: PomodoroMode = isLongBreakDue ? 'longBreak' : 'break';
    const nextBreakDuration =
      preset === 'starter_10'
        ? 3 * 60
        : preset === 'starter_15'
        ? 5 * 60
        : preset === 'deep'
        ? 10 * 60
        : isLongBreakDue
        ? longBreakMinutes * 60
        : prev.pomodoroConfig.breakTime * 60;

    // Anti-farming & healthy study guard: scale fairly with session length (min 60s), cap at 100/session and DAILY_FOCUS_XP_CAP/day
    const todayKey = getLocalDateKey(now);
    const prevChar = getResolvedCharacterState(prev);
    const focusEarnedToday =
      prevChar.lastDailyFocusXpDate === todayKey ? (prevChar.dailyFocusXpEarned ?? 0) : 0;
    const rawXp =
      actualDuration >= 60
        ? Math.min(100, Math.max(20, Math.round((actualDuration / 60) * 4)))
        : 0;
    const earnedXp = Math.max(0, Math.min(rawXp, DAILY_FOCUS_XP_CAP - focusEarnedToday));

    const session: StudySession = {
      id: `${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
      duration: actualDuration,
      timestamp: now.toISOString(),
      type: 'pomodoro',
      xpEarnings: earnedXp,
      subjectId: timer.subjectId,
      subjectName: timer.subjectName ?? timer.mission?.subject,
    };

    // Important: Do NOT auto-mark timer.mission as completed when timer finishes.
    // Keep timer.mission attached so the student can honestly confirm completion in Focus Mode.
    const withSession: UserState = {
      ...prev,
      xp: prev.xp + earnedXp,
      studyTime: prev.studyTime + actualDuration,
      history: [session, ...prev.history].slice(0, 80),
      character: {
        ...prevChar,
        lastDailyFocusXpDate: todayKey,
        dailyFocusXpEarned: focusEarnedToday + earnedXp,
      },
      activeTimer: {
        endTime: null,
        timeLeft: nextBreakDuration,
        mode: nextMode,
        sessions: nextSessions,
        totalDuration: nextBreakDuration,
        preset,
        subjectId: timer.subjectId,
        subjectName: timer.subjectName,
        mission: timer.mission ?? null,
      },
    };

    const { user: withStreak } = applyStudyActivityToStreak(withSession, now);
    return {
      user: withStreak,
      completedMode: 'study',
      awardedXp: earnedXp,
      completedDuration: actualDuration,
    };
  }

  // Short or Long Break finished -> transition back to study, preserving any active mission
  return {
    user: {
      ...prev,
      activeTimer: {
        endTime: null,
        timeLeft: studySecondsForPreset,
        mode: 'study',
        sessions: timer.sessions ?? 0,
        totalDuration: studySecondsForPreset,
        preset,
        subjectId: timer.subjectId,
        subjectName: timer.subjectName,
        mission: timer.mission ?? null,
      },
    },
    completedMode: timer.mode,
    awardedXp: 0,
    completedDuration: 0,
  };
}
