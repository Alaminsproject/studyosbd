import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Atom,
  BookOpenCheck,
  Briefcase,
  Calculator,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Dna,
  FlaskConical,
  Globe2,
  HeartHandshake,
  HelpCircle,
  Landmark,
  Layers,
  Leaf,
  Lightbulb,
  MessageSquare,
  Puzzle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Target,
  Trophy,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  INITIAL_QUIZ_PROGRESS,
  QUIZ_CATEGORIES,
  QUIZ_DIFFICULTIES,
} from '@/constants';
import { QUIZ_BANK_BY_ID, QUIZ_BANK_STATS, QUIZ_QUESTION_BANK } from '@/data/quizBank';
import { getLocalizedQuizQuestion } from '@/data/quizTranslations';
import { getLocalDateKey } from '@/lib/gamification';
import {
  applyCompletedQuizToUser,
  buildDailyQuiz,
  buildDifficultyQuiz,
  buildPracticeQuiz,
  buildRandomQuiz,
  buildWrongAnswerReviewQuiz,
  getWeakestQuizCategory,
  PRACTICE_XP_DAILY_CAP,
  QuizScoreResult,
  QuizXpReasonKey,
} from '@/lib/quizEngine';
import {
  QuizAttemptSummary,
  QuizCategory,
  QuizDifficulty,
  QuizMode,
  QuizQuestion,
  UserState,
} from '@/types';
import { GlassCard } from '@/components/ui/GlassComponents';
import { useLanguage } from '@/i18n/LanguageContext';

type QuizPhase = 'setup' | 'playing' | 'summary' | 'past_review';
type QuizCategoryLabel = QuizCategory | 'Daily Mix' | 'All Categories' | 'Wrong Review';

interface ActiveQuizSession {
  mode: QuizMode;
  categoryLabel: QuizCategoryLabel;
  difficultyLabel: QuizDifficulty | 'Mixed';
  questions: QuizQuestion[];
}

interface CompletedQuizSummary {
  session: ActiveQuizSession;
  selectedAnswers: Record<string, number>;
  result: QuizScoreResult;
  xpAwarded: number;
  xpReasonKey: QuizXpReasonKey;
  durationSeconds: number;
}

const CATEGORY_STYLE: Record<
  QuizCategory,
  { icon: React.ComponentType<{ className?: string }>; accent: string }
> = {
  'English': { icon: BookOpenCheck, accent: 'text-cyan-400' },
  'Science': { icon: Atom, accent: 'text-indigo-400' },
  'Mathematics & Logic': { icon: Calculator, accent: 'text-purple-400' },
  'Bangladesh & World General Knowledge': { icon: Globe2, accent: 'text-emerald-400' },
  'ICT & Technology': { icon: Cpu, accent: 'text-cyan-300' },
  'Life Skills & Social Responsibility': { icon: HeartHandshake, accent: 'text-purple-300' },
};

const OPTION_LETTERS_BY_LANG = {
  en: ['A', 'B', 'C', 'D'] as const,
  bn: ['ক', 'খ', 'গ', 'ঘ'] as const,
};

const QUESTION_COUNTS = [5, 10, 15, 20] as const;

function formatElapsed(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const QuizView = ({
  user,
  setUser,
  addXp,
  notify,
}: {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
}) => {
  const { language, tr, formatMsg } = useLanguage();
  const optionLetters = OPTION_LETTERS_BY_LANG[language];

  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory>('English');
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuizDifficulty | 'All'>('All');
  const [questionCount, setQuestionCount] = useState<5 | 10 | 15 | 20>(5);

  const [activeSession, setActiveSession] = useState<ActiveQuizSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});
  const [lastSummary, setLastSummary] = useState<CompletedQuizSummary | null>(null);
  const [reviewingAttempt, setReviewingAttempt] = useState<QuizAttemptSummary | null>(null);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const quizStartMsRef = useRef<number>(Date.now());

  const todayKey = getLocalDateKey();
  const quizProgress = user.quizProgress ?? INITIAL_QUIZ_PROGRESS;
  const dailyDoneToday = quizProgress.lastDailyQuizDate === todayKey;
  const practiceRewardedToday =
    quizProgress.practiceXpDate === todayKey ? quizProgress.practiceXpCountToday : 0;
  const wrongIds = quizProgress.wrongQuestionIds ?? [];

  const overallAccuracy =
    quizProgress.totalQuestionsAnswered > 0
      ? Math.round((quizProgress.totalCorrect / quizProgress.totalQuestionsAnswered) * 100)
      : 0;

  const weakestCategory = useMemo(
    () => getWeakestQuizCategory(quizProgress),
    [quizProgress]
  );

  // Live session elapsed timer while playing
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - quizStartMsRef.current) / 1000)));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  const availableInCategoryFilter = useMemo(() => {
    return QUIZ_QUESTION_BANK.filter(
      q => q.category === selectedCategory && (selectedDifficulty === 'All' || q.difficulty === selectedDifficulty)
    ).length;
  }, [selectedCategory, selectedDifficulty]);

  const beginSession = (session: ActiveQuizSession) => {
    quizStartMsRef.current = Date.now();
    setElapsedSeconds(0);
    setActiveSession(session);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmittedIds({});
    setPhase('playing');
  };

  const startDailyQuiz = () => {
    const questions = buildDailyQuiz(todayKey);
    if (questions.length === 0) {
      notify(tr.quiz.noQuestionsError, 'info');
      return;
    }
    beginSession({
      mode: 'daily',
      categoryLabel: 'Daily Mix',
      difficultyLabel: 'Mixed',
      questions,
    });
  };

  const startPracticeQuiz = (overrideCategory?: QuizCategory) => {
    const targetCat = overrideCategory ?? selectedCategory;
    const questions = buildPracticeQuiz(targetCat, selectedDifficulty, questionCount);
    if (questions.length === 0) {
      notify(tr.quiz.noMatchingFilter, 'info');
      return;
    }
    beginSession({
      mode: 'practice',
      categoryLabel: targetCat,
      difficultyLabel: selectedDifficulty === 'All' ? 'Mixed' : selectedDifficulty,
      questions,
    });
  };

  const startDifficultyQuiz = () => {
    const targetDiff: QuizDifficulty = selectedDifficulty === 'All' ? 'Medium' : selectedDifficulty;
    const questions = buildDifficultyQuiz(targetDiff, questionCount);
    if (questions.length === 0) {
      notify(tr.quiz.noMatchingFilter, 'info');
      return;
    }
    beginSession({
      mode: 'difficulty',
      categoryLabel: 'All Categories',
      difficultyLabel: targetDiff,
      questions,
    });
  };

  const startRandomQuiz = () => {
    const questions = buildRandomQuiz(questionCount);
    if (questions.length === 0) {
      notify(tr.quiz.noQuestionsError, 'info');
      return;
    }
    beginSession({
      mode: 'random',
      categoryLabel: 'All Categories',
      difficultyLabel: 'Mixed',
      questions,
    });
  };

  const startWrongReviewQuiz = () => {
    const questions = buildWrongAnswerReviewQuiz(wrongIds, questionCount);
    if (questions.length === 0) {
      notify(tr.quiz.wrongReviewEmpty, 'info');
      return;
    }
    beginSession({
      mode: 'wrong_review',
      categoryLabel: 'Wrong Review',
      difficultyLabel: 'Mixed',
      questions,
    });
  };

  const currentQuestion = activeSession?.questions[currentIndex] ?? null;
  const localizedCurrentQuestion = currentQuestion
    ? getLocalizedQuizQuestion(currentQuestion, language)
    : null;
  const currentSelected = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;
  const isCurrentSubmitted = currentQuestion ? Boolean(submittedIds[currentQuestion.id]) : false;

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || isCurrentSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleSubmitCurrent = () => {
    if (!currentQuestion || currentSelected === undefined) {
      notify(tr.quiz.selectOptionError, 'info');
      return;
    }
    setSubmittedIds(prev => ({
      ...prev,
      [currentQuestion.id]: true,
    }));
  };

  const handleNextOrFinish = () => {
    if (!activeSession) return;
    if (currentIndex < activeSession.questions.length - 1) {
      setCurrentIndex(i => i + 1);
      return;
    }

    const durationSeconds = Math.max(1, Math.floor((Date.now() - quizStartMsRef.current) / 1000));
    const quizParams = {
      mode: activeSession.mode,
      category: activeSession.categoryLabel,
      difficulty: activeSession.difficultyLabel,
      questions: activeSession.questions,
      selectedAnswers,
      durationSeconds,
      todayKey,
    };

    const previewOutcome = applyCompletedQuizToUser(user, quizParams);

    setUser(prev => applyCompletedQuizToUser(prev, quizParams).nextUser);

    const localizedReason = formatMsg(tr.quiz[previewOutcome.xpReasonKey], {
      cap: PRACTICE_XP_DAILY_CAP,
    });
    if (previewOutcome.xpAwarded > 0) {
      addXp(previewOutcome.xpAwarded, localizedReason, true);
    } else {
      notify(localizedReason, 'info');
    }

    setLastSummary({
      session: activeSession,
      selectedAnswers,
      result: previewOutcome.result,
      xpAwarded: previewOutcome.xpAwarded,
      xpReasonKey: previewOutcome.xpReasonKey,
      durationSeconds,
    });

    setPhase('summary');
  };

  const handleExitQuiz = () => {
    setActiveSession(null);
    setReviewingAttempt(null);
    setPhase('setup');
  };

  const getCategoryTitle = (label: string) => {
    if (label === 'Daily Mix') return tr.quiz.dailyMixName;
    if (label === 'All Categories') return tr.quiz.allCategoriesName;
    if (label === 'Wrong Review') return tr.quiz.wrongReviewName;
    return tr.quiz.categories[label]?.shortTitle ?? label;
  };

  // =========================================================================
  // SETUP / HUB VIEW
  // =========================================================================
  if (phase === 'setup') {
    const selectedCategoryText = tr.quiz.categories[selectedCategory] ?? {
      shortTitle: selectedCategory,
      subtitle: '',
    };

    return (
      <div className="space-y-5 px-1">
        {/* Compact Local Progress Strip */}
        <div className="grid grid-cols-3 gap-2.5">
          <GlassCard className="p-3.5 border-white/10 text-center">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.quiz.quizzesLabel}</span>
            <span className="text-lg font-black text-white tabular-nums">{quizProgress.totalQuizzesCompleted}</span>
          </GlassCard>
          <GlassCard className="p-3.5 border-white/10 text-center">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.quiz.accuracyLabel}</span>
            <span className="text-lg font-black text-cyan-400 tabular-nums">{overallAccuracy}%</span>
          </GlassCard>
          <GlassCard className="p-3.5 border-white/10 text-center">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.quiz.dailyQuizLabel}</span>
            <span className={cn('text-xs font-black block mt-1', dailyDoneToday ? 'text-emerald-400' : 'text-amber-300')}>
              {dailyDoneToday ? tr.quiz.doneToday : tr.quiz.ready}
            </span>
          </GlassCard>
        </div>

        {/* Daily Quiz Featured Card */}
        <GlassCard className="p-5 border-cyan-400/25 bg-gradient-to-br from-cyan-950/30 via-slate-900/40 to-purple-950/30 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-cyan-400 text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{tr.quiz.dailyMixHeader} · {todayKey}</span>
              </div>
              <h3 className="text-lg font-bold text-white leading-snug">{tr.quiz.dailyMixTitle}</h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                {tr.quiz.dailyMixDesc}
              </p>
            </div>
            <div className="w-11 h-11 glass rounded-2xl flex items-center justify-center text-cyan-400 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
          </div>

          <button
            type="button"
            onClick={startDailyQuiz}
            className="w-full py-3 px-4 neon-bg-cyan text-black font-black text-xs rounded-xl min-h-[44px] active:scale-[0.98] transition-transform"
          >
            {dailyDoneToday ? tr.quiz.replayDaily : tr.quiz.startDaily}
          </button>
        </GlassCard>

        {/* Quick Modes: Random Mixed Quiz & Wrong Answer Review */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={startRandomQuiz}
            className="glass rounded-2xl p-3.5 border border-purple-400/25 text-left hover:bg-white/[0.06] transition-colors flex items-center gap-3 min-h-[56px]"
          >
            <div className="p-2.5 glass rounded-xl text-purple-400 shrink-0">
              <Shuffle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-white">{tr.quiz.randomMixBtn}</div>
              <div className="text-[10px] text-gray-400 mt-0.5">
                {formatMsg(tr.quiz.verifiedQuestionsCount, { count: QUIZ_QUESTION_BANK.length })}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={startWrongReviewQuiz}
            className={cn(
              'glass rounded-2xl p-3.5 border text-left transition-colors flex items-center gap-3 min-h-[56px]',
              wrongIds.length > 0
                ? 'border-amber-400/30 hover:bg-amber-400/10'
                : 'border-white/10 opacity-75'
            )}
          >
            <div className="p-2.5 glass rounded-xl text-amber-400 shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-white">
                {formatMsg(tr.quiz.wrongReviewBtn, { count: wrongIds.length })}
              </div>
              <div className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">
                {wrongIds.length > 0 ? tr.quiz.wrongReviewSub : tr.quiz.wrongReviewEmpty}
              </div>
            </div>
          </button>
        </div>

        {/* Weak Category Recommendation Banner */}
        {weakestCategory && (
          <GlassCard className="p-4 border-amber-400/25 bg-amber-500/5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Target className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-black text-amber-300">{tr.quiz.recommendationTitle}</h4>
                <p className="text-[11px] text-gray-300 mt-0.5 leading-relaxed">
                  {formatMsg(tr.quiz.recommendationText, {
                    category: getCategoryTitle(weakestCategory.category),
                    accuracy: weakestCategory.accuracy,
                  })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => startPracticeQuiz(weakestCategory.category)}
              className="w-full py-2 px-3 glass border border-amber-400/30 rounded-xl text-[11px] font-bold text-amber-200 hover:bg-amber-400/10"
            >
              {formatMsg(tr.quiz.startCategoryBtn, { category: getCategoryTitle(weakestCategory.category) })}
            </button>
          </GlassCard>
        )}

        {/* Category & Mode Practice Builder (All 20 Categories) */}
        <GlassCard className="p-4 border-white/10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black text-white">{tr.quiz.categoryPracticeTitle}</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {formatMsg(tr.quiz.rewardedLeft, {
                  count: Math.max(0, PRACTICE_XP_DAILY_CAP - practiceRewardedToday),
                })}
              </p>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 shrink-0">
              {QUIZ_CATEGORIES.length} · {QUIZ_QUESTION_BANK.length}
            </span>
          </div>

          {/* 20 Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-0.5">
            {QUIZ_CATEGORIES.map(cat => {
              const style = CATEGORY_STYLE[cat] ?? { icon: Layers, accent: 'text-cyan-400' };
              const catText = tr.quiz.categories[cat] ?? { shortTitle: cat, subtitle: '' };
              const Icon = style.icon;
              const stat = quizProgress.categoryStats[cat];
              const catAcc = stat && stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
              const totalInBank = QUIZ_BANK_STATS.byCategory[cat] ?? 0;
              const active = selectedCategory === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    'text-left p-3 rounded-2xl border transition-all min-h-[44px] flex items-start gap-2.5',
                    active
                      ? 'bg-cyan-400/10 border-cyan-400/50'
                      : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                  )}
                >
                  <div className={cn('p-2 glass rounded-xl shrink-0', style.accent)}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white leading-snug">{catText.shortTitle}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{catText.subtitle}</div>
                    <div className="text-[10px] text-gray-400 mt-1 font-mono tabular-nums">
                      {catAcc !== null
                        ? formatMsg(tr.quiz.accuracySetsLine, { accuracy: catAcc, sets: stat.quizzes })
                        : formatMsg(tr.quiz.verifiedQuestionsCount, { count: totalInBank })}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Difficulty Filter (All + 4 Levels) */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 block">
              {tr.quiz.difficultyLabel}
            </label>
            <div className="grid grid-cols-5 gap-1 glass p-1 rounded-xl">
              {(['All', ...QUIZ_DIFFICULTIES] as const).map(diff => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={cn(
                    'py-2 px-1 rounded-lg text-[10px] font-bold transition-all min-h-[38px] whitespace-nowrap truncate',
                    selectedDifficulty === diff ? 'bg-white/15 text-white' : 'text-gray-400 hover:text-white'
                  )}
                >
                  {tr.quiz.difficulties[diff] ?? diff}
                </button>
              ))}
            </div>
          </div>

          {/* Question Count Selector (5, 10, 15, 20) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
              <span>{tr.quiz.quizLengthLabel}</span>
              <span className="font-mono text-cyan-400">
                {formatMsg(tr.quiz.questionsReady, { count: availableInCategoryFilter })}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {QUESTION_COUNTS.map(len => {
                const label =
                  len === 5
                    ? tr.quiz.fiveQuestions
                    : len === 10
                    ? tr.quiz.tenQuestionsMixed
                    : len === 15
                    ? tr.quiz.fifteenQuestions
                    : tr.quiz.twentyQuestions;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setQuestionCount(len)}
                    className={cn(
                      'py-2 px-1.5 rounded-xl text-[10px] font-bold border transition-all min-h-[40px] leading-tight',
                      questionCount === len
                        ? 'bg-purple-500/15 border-purple-400/40 text-purple-200'
                        : 'bg-white/5 border-white/10 text-gray-400'
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => startPracticeQuiz()}
              disabled={availableInCategoryFilter === 0}
              className="w-full py-3 px-3 glass border border-cyan-400/40 text-cyan-300 font-black text-xs rounded-xl min-h-[44px] hover:bg-cyan-400/10 transition-colors disabled:opacity-40"
            >
              {formatMsg(tr.quiz.startCategoryBtn, { category: selectedCategoryText.shortTitle })}
            </button>
            <button
              type="button"
              onClick={startDifficultyQuiz}
              className="w-full py-3 px-3 glass border border-purple-400/35 text-purple-300 font-black text-xs rounded-xl min-h-[44px] hover:bg-purple-400/10 transition-colors"
            >
              {tr.quiz.difficultyModeBtn} ({tr.quiz.difficulties[selectedDifficulty === 'All' ? 'Medium' : selectedDifficulty]})
            </button>
          </div>
        </GlassCard>

        {/* Recent Local Attempts (tap to review past completed quiz) */}
        {quizProgress.recentAttempts.length > 0 && (
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-black text-white">{tr.quiz.recentQuizzesTitle}</h4>
              <span className="text-[10px] text-gray-400">{tr.quiz.storedOnDevice}</span>
            </div>
            <div className="space-y-2">
              {quizProgress.recentAttempts.slice(0, 6).map(attempt => {
                const attemptCategoryTitle = getCategoryTitle(attempt.category);
                const attemptDiffLabel =
                  attempt.difficulty === 'Mixed'
                    ? tr.quiz.difficulties.All
                    : tr.quiz.difficulties[attempt.difficulty] ?? attempt.difficulty;
                const canReview = Boolean(attempt.questionIds && attempt.questionIds.length > 0);

                return (
                  <div
                    key={attempt.id}
                    className="glass rounded-xl p-3 border-white/5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">{attemptCategoryTitle}</p>
                      <p className="text-[11px] text-gray-400">
                        {tr.quiz.modeLabels[attempt.mode] ?? attempt.mode} · {attemptDiffLabel} ·{' '}
                        {new Date(attempt.completedAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-xs font-bold text-cyan-300">
                          {attempt.score}/{attempt.total} ({attempt.accuracy}%)
                        </p>
                        {attempt.xpAwarded > 0 && (
                          <p className="text-[10px] text-emerald-400">+{attempt.xpAwarded} XP</p>
                        )}
                      </div>
                      {canReview && (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewingAttempt(attempt);
                            setPhase('past_review');
                          }}
                          className="px-2.5 py-1.5 glass rounded-lg border border-cyan-400/25 text-[10px] font-bold text-cyan-300 hover:bg-cyan-400/10"
                        >
                          {tr.quiz.reviewPastQuizBtn}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        )}
      </div>
    );
  }

  // =========================================================================
  // PLAYING VIEW
  // =========================================================================
  if (phase === 'playing' && activeSession && localizedCurrentQuestion) {
    const answeredCount = Object.keys(submittedIds).length;
    const progressPct = Math.round((answeredCount / activeSession.questions.length) * 100);
    const isCorrect = isCurrentSubmitted && currentSelected === localizedCurrentQuestion.correctIndex;
    const catTitle = getCategoryTitle(localizedCurrentQuestion.category);
    const diffLabel =
      tr.quiz.difficulties[localizedCurrentQuestion.difficulty] ?? localizedCurrentQuestion.difficulty;

    return (
      <div className="space-y-4 px-1">
        {/* Top Bar with Elapsed Timer */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleExitQuiz}
            className="flex items-center gap-1.5 px-3 py-2 glass rounded-xl text-xs font-bold text-gray-300 hover:text-white min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" /> {tr.quiz.exitBtn}
          </button>
          <div className="text-right min-w-0">
            <p className="text-[11px] font-bold text-cyan-400 truncate">
              {getCategoryTitle(activeSession.categoryLabel)}
            </p>
            <p className="text-[11px] text-gray-400 font-mono tabular-nums inline-flex items-center gap-1.5">
              <span>
                {formatMsg(tr.quiz.questionProgress, {
                  current: currentIndex + 1,
                  total: activeSession.questions.length,
                })}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-cyan-300">
                <Clock className="w-3 h-3" /> {formatElapsed(elapsedSeconds)}
              </span>
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full"
          />
        </div>

        {/* Question Navigator Pills */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-gray-400 px-1 block">
            {tr.quiz.questionNavigator}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {activeSession.questions.map((q, idx) => {
              const isSubmitted = Boolean(submittedIds[q.id]);
              const isPickedCorrect = selectedAnswers[q.id] === q.correctIndex;
              const isActiveIdx = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    'w-8 h-8 rounded-xl text-[11px] font-black font-mono transition-all border',
                    isActiveIdx
                      ? 'border-cyan-400 bg-cyan-400/20 text-white scale-105'
                      : isSubmitted
                      ? isPickedCorrect
                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-red-400/40 bg-red-500/15 text-red-300'
                      : selectedAnswers[q.id] !== undefined
                      ? 'border-purple-400/40 bg-purple-500/15 text-purple-200'
                      : 'border-white/10 bg-white/5 text-gray-400'
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Card */}
        <GlassCard className="p-5 border-white/10 space-y-5">
          <div className="space-y-2">
            <div className="text-[11px] text-gray-400 flex flex-wrap items-center gap-1.5">
              <span>{catTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{diffLabel}</span>
              {localizedCurrentQuestion.topic && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-400">{localizedCurrentQuestion.topic}</span>
                </>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
              {localizedCurrentQuestion.prompt}
            </h3>
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {localizedCurrentQuestion.options.map((option, idx) => {
              const isSelected = currentSelected === idx;
              const isOptionCorrect = idx === localizedCurrentQuestion.correctIndex;

              let optionStyle = 'bg-white/[0.04] border-white/15 text-gray-200 hover:bg-white/[0.08]';
              if (!isCurrentSubmitted && isSelected) {
                optionStyle = 'bg-cyan-400/15 border-cyan-400 text-white';
              } else if (isCurrentSubmitted) {
                if (isOptionCorrect) {
                  optionStyle = 'bg-emerald-500/15 border-emerald-400 text-emerald-100';
                } else if (isSelected && !isOptionCorrect) {
                  optionStyle = 'bg-red-500/15 border-red-400 text-red-100';
                } else {
                  optionStyle = 'bg-white/[0.02] border-white/10 text-gray-400 opacity-70';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isCurrentSubmitted}
                  onClick={() => handleSelectOption(idx)}
                  className={cn(
                    'w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 min-h-[48px]',
                    optionStyle
                  )}
                >
                  <span className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                    {optionLetters[idx]}
                  </span>
                  <span className="flex-1 text-sm leading-snug">{option}</span>
                  {isCurrentSubmitted && isOptionCorrect && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-300 shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" /> {tr.quiz.correctBadge}
                    </span>
                  )}
                  {isCurrentSubmitted && isSelected && !isOptionCorrect && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-red-300 shrink-0 mt-0.5">
                      <XCircle className="w-4 h-4" /> {tr.quiz.yourPickBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation + Study Tip + Source after Submission */}
          {isCurrentSubmitted && (
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-emerald-300">{tr.quiz.correctAnswerTitle}</span>
                    </>
                  ) : (
                    <>
                      <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
                      <span className="text-amber-200">
                        {formatMsg(tr.quiz.correctOptionWas, {
                          letter: optionLetters[localizedCurrentQuestion.correctIndex],
                        })}
                      </span>
                    </>
                  )}
                </div>
                <span className="text-[10px] font-bold text-cyan-300 flex items-center gap-1">
                  {localizedCurrentQuestion.factType === 'verified_fact' ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5" /> {tr.quiz.verifiedFact}
                    </>
                  ) : (
                    <>
                      <HelpCircle className="w-3.5 h-3.5" /> {tr.quiz.generalGuidance}
                    </>
                  )}
                </span>
              </div>

              <p className="text-xs text-gray-200 leading-relaxed">{localizedCurrentQuestion.explanation}</p>
              {localizedCurrentQuestion.tip && (
                <p className="text-[11px] text-cyan-300 bg-cyan-400/10 border border-cyan-400/20 rounded-xl px-3 py-2">
                  <strong>{tr.quiz.learningTipLabel}</strong> {localizedCurrentQuestion.tip}
                </p>
              )}
              <p className="text-[11px] text-gray-400">
                <strong className="text-gray-300">{tr.quiz.sourceLabel}</strong> {localizedCurrentQuestion.source}
              </p>
            </div>
          )}

          {/* Action CTA */}
          {!isCurrentSubmitted ? (
            <button
              type="button"
              disabled={currentSelected === undefined}
              onClick={handleSubmitCurrent}
              className="w-full py-3.5 px-4 neon-bg-cyan text-black font-black text-xs rounded-xl min-h-[48px] disabled:opacity-40"
            >
              {tr.quiz.submitAnswer}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNextOrFinish}
              className="w-full py-3.5 px-4 bg-white text-black font-black text-xs rounded-xl min-h-[48px]"
            >
              {currentIndex < activeSession.questions.length - 1 ? tr.quiz.nextQuestion : tr.quiz.viewSummary}
            </button>
          )}
        </GlassCard>
      </div>
    );
  }

  // =========================================================================
  // COMPLETION SUMMARY VIEW
  // =========================================================================
  if (phase === 'summary' && lastSummary) {
    const { session, result, xpAwarded, xpReasonKey, durationSeconds } = lastSummary;
    const summaryReason = formatMsg(tr.quiz[xpReasonKey], { cap: PRACTICE_XP_DAILY_CAP });
    const summaryCatTitle = getCategoryTitle(session.categoryLabel);

    return (
      <div className="space-y-6 px-1">
        <GlassCard className="p-5 border-cyan-400/25 text-center space-y-4">
          <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-cyan-400 mx-auto">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-cyan-400">
              {session.mode === 'daily'
                ? tr.quiz.dailyCompleteTitle
                : formatMsg(tr.quiz.categoryCompleteTitle, { category: summaryCatTitle })}
            </p>
            <h3 className="text-2xl font-black text-white mt-1 tabular-nums">
              {formatMsg(tr.quiz.scoreLine, {
                score: result.score,
                total: result.total,
                accuracy: result.accuracy,
              })}
            </h3>
            <p className="text-[11px] text-gray-400 font-mono mt-1">
              {formatMsg(tr.quiz.timeTakenLabel, { time: formatElapsed(durationSeconds) })}
            </p>
            <p className="text-xs text-gray-300 mt-1.5">
              {result.accuracy >= 80 ? tr.quiz.highAccuracyPraise : tr.quiz.gentleReviewPraise}
            </p>
          </div>

          <div className="glass rounded-xl p-3 text-xs text-gray-200 border-white/10">
            {xpAwarded > 0 ? (
              <span className="font-bold text-emerald-300">
                {formatMsg(tr.quiz.xpEarnedLine, { xp: xpAwarded, reason: summaryReason })}
              </span>
            ) : (
              <span className="text-gray-300">{summaryReason}</span>
            )}
          </div>

          {weakestCategory && (
            <div className="rounded-xl border border-amber-400/25 bg-amber-500/5 p-3 text-left space-y-2">
              <p className="text-[11px] font-black text-amber-300">{tr.quiz.recommendationTitle}</p>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                {formatMsg(tr.quiz.recommendationText, {
                  category: getCategoryTitle(weakestCategory.category),
                  accuracy: weakestCategory.accuracy,
                })}
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (session.mode === 'daily') startDailyQuiz();
                else if (session.mode === 'random') startRandomQuiz();
                else if (session.mode === 'difficulty') startDifficultyQuiz();
                else if (session.mode === 'wrong_review') startWrongReviewQuiz();
                else startPracticeQuiz();
              }}
              className="flex-1 py-3 px-4 glass border border-cyan-400/40 text-cyan-300 font-bold text-xs rounded-xl min-h-[44px] flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> {tr.quiz.tryAnotherSet}
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="flex-1 py-3 px-4 neon-bg-cyan text-black font-black text-xs rounded-xl min-h-[44px]"
            >
              {tr.quiz.quizHomeBtn}
            </button>
          </div>
        </GlassCard>

        {/* Answer Review */}
        <div className="space-y-3">
          <h4 className="text-xs font-black text-gray-300 px-1">
            {tr.quiz.answerReviewTitle}
          </h4>
          {session.questions.map((rawQ, idx) => {
            const q = getLocalizedQuizQuestion(rawQ, language);
            const chosen = lastSummary.selectedAnswers[q.id];
            const ok = chosen === q.correctIndex;
            const qDiff = tr.quiz.difficulties[q.difficulty] ?? q.difficulty;
            return (
              <GlassCard key={q.id} className="p-4 border-white/10 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-mono text-gray-400">
                    #{idx + 1} · {qDiff} · {q.factType === 'verified_fact' ? tr.quiz.verifiedFact : tr.quiz.generalGuidance}
                  </span>
                  <span className={cn('text-xs font-bold flex items-center gap-1 shrink-0', ok ? 'text-emerald-400' : 'text-amber-300')}>
                    {ok ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> {tr.quiz.correctBadge}
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> {tr.quiz.reviewBadge}
                      </>
                    )}
                  </span>
                </div>
                <p className="text-sm font-bold text-white leading-snug">{q.prompt}</p>
                <p className="text-xs text-emerald-300">
                  {tr.quiz.answerLabel} <strong>{q.options[q.correctIndex]}</strong>
                  {!ok && chosen !== undefined && (
                    <span className="text-gray-400"> ({tr.quiz.yourPickLabel} {q.options[chosen]})</span>
                  )}
                </p>
                <p className="text-xs text-gray-300 leading-relaxed">{q.explanation}</p>
                {q.tip && (
                  <p className="text-[11px] text-cyan-300">
                    <strong>{tr.quiz.learningTipLabel}</strong> {q.tip}
                  </p>
                )}
                <p className="text-[11px] text-gray-400">{tr.quiz.sourceLabel} {q.source}</p>
              </GlassCard>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // PAST COMPLETED QUIZ REVIEW VIEW
  // =========================================================================
  if (phase === 'past_review' && reviewingAttempt) {
    const attemptQuestions = (reviewingAttempt.questionIds ?? [])
      .map(id => QUIZ_BANK_BY_ID[id])
      .filter((q): q is QuizQuestion => Boolean(q));

    return (
      <div className="space-y-5 px-1">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleExitQuiz}
            className="flex items-center gap-1.5 px-3 py-2 glass rounded-xl text-xs font-bold text-gray-300 hover:text-white min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" /> {tr.quiz.quizHomeBtn}
          </button>
          <span className="text-xs font-black text-cyan-400">{tr.quiz.pastQuizTitle}</span>
        </div>

        <GlassCard className="p-4 border-cyan-400/20 space-y-1.5">
          <p className="text-xs font-black text-white">{getCategoryTitle(reviewingAttempt.category)}</p>
          <p className="text-xs text-cyan-300 font-mono">
            {formatMsg(tr.quiz.scoreLine, {
              score: reviewingAttempt.score,
              total: reviewingAttempt.total,
              accuracy: reviewingAttempt.accuracy,
            })}
            {reviewingAttempt.durationSeconds !== undefined && (
              <span className="text-gray-400 ml-2">
                · {formatMsg(tr.quiz.timeTakenLabel, { time: formatElapsed(reviewingAttempt.durationSeconds) })}
              </span>
            )}
          </p>
        </GlassCard>

        <div className="space-y-3">
          {attemptQuestions.map((rawQ, idx) => {
            const q = getLocalizedQuizQuestion(rawQ, language);
            const chosen = reviewingAttempt.selectedAnswers?.[q.id];
            const ok = chosen === q.correctIndex;
            const qDiff = tr.quiz.difficulties[q.difficulty] ?? q.difficulty;
            return (
              <GlassCard key={q.id} className="p-4 border-white/10 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-mono text-gray-400">
                    #{idx + 1} · {qDiff}
                  </span>
                  <span className={cn('text-xs font-bold flex items-center gap-1 shrink-0', ok ? 'text-emerald-400' : 'text-amber-300')}>
                    {ok ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> {tr.quiz.correctBadge}
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> {tr.quiz.reviewBadge}
                      </>
                    )}
                  </span>
                </div>
                <p className="text-sm font-bold text-white leading-snug">{q.prompt}</p>
                <p className="text-xs text-emerald-300">
                  {tr.quiz.answerLabel} <strong>{q.options[q.correctIndex]}</strong>
                  {!ok && chosen !== undefined && (
                    <span className="text-gray-400"> ({tr.quiz.yourPickLabel} {q.options[chosen]})</span>
                  )}
                </p>
                <p className="text-xs text-gray-300 leading-relaxed">{q.explanation}</p>
                <p className="text-[11px] text-gray-400">{tr.quiz.sourceLabel} {q.source}</p>
              </GlassCard>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};
