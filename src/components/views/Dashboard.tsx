import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trash2,
  Zap,
  Clock,
  Target,
  Calendar,
  CalendarDays,
  Flame as FlameIcon,
  ChevronRight,
  Trophy,
  Sparkles,
  BarChart3,
  Award,
  Heart,
  ListChecks,
  HelpCircle,
  Play,
  RefreshCcw,
  AlertTriangle,
  Check,
  CalendarCheck,
} from 'lucide-react';
import { differenceInDays, isAfter, parseISO, subDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { ACHIEVEMENTS, STUDENT_GRADES } from '@/constants';
import { ActiveFocusMission, AdminStudyTask, UserState } from '@/types';
import { getLocalDateKey, MAX_DAILY_SETUP_XP_COUNT } from '@/lib/gamification';
import {
  getCharacterDisplayName,
  getCharacterEncouragement,
  getCharacterStage,
  getResolvedCharacterState,
} from '@/lib/characterSystem';
import { fetchPublishedStudyTasks } from '@/lib/studyTasksBackend';
import { buildWeeklyStudyPlan } from '@/lib/studyPlannerEngine';
import { GlassCard } from '@/components/ui/GlassComponents';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { LiveCountdown } from '@/components/LiveCountdown';
import { QuestSystem } from '@/components/QuestSystem';
import { PWAInstallButton } from '@/components/PWAInstallButton';
import { QuickTipsHomeCard, QuickTipsTab } from '@/components/QuickTipsWidget';
import { useLanguage } from '@/i18n/LanguageContext';

const mobileInputStyle: React.CSSProperties = {
  fontSize: '16px',
  WebkitUserSelect: 'text',
  userSelect: 'text',
  touchAction: 'manipulation',
  pointerEvents: 'auto',
  opacity: 1,
  cursor: 'text',
  WebkitAppearance: 'none',
};

const StatCard = ({ label, value, sub, icon: Icon, colorClass, delay = 0 }: any) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
    <GlassCard className={cn('p-4 border-white/5 bg-white/[0.02]', colorClass)}>
      <div className="flex items-center justify-between mb-2 gap-1">
        <div className="p-2 glass rounded-lg bg-white/5 shrink-0">
          <Icon className="w-3.5 h-3.5" />
        </div>
        <span className="text-[10px] font-bold text-gray-400 text-right leading-tight">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-black">{value}</span>
        <span className="text-[10px] font-bold text-gray-500">{sub}</span>
      </div>
    </GlassCard>
  </motion.div>
);

export const Dashboard = ({
  user,
  stats,
  addXp,
  setActiveTab,
  openStudySection,
  openQuickTips,
  onStartMissionFocus,
  setUser,
  setIsKeyboardVisible,
  notify,
}: {
  user: UserState;
  stats: any;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  setActiveTab: (tab: string) => void;
  openStudySection?: (section: 'planner' | 'syllabus' | 'routine' | 'extracurricular' | 'quiz') => void;
  openQuickTips?: (tab?: QuickTipsTab) => void;
  onStartMissionFocus?: (mission: ActiveFocusMission) => void;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  setIsKeyboardVisible: (visible: boolean) => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
}) => {
  const { language, tr, formatMsg } = useLanguage();
  const [isAddingExam, setIsAddingExam] = useState(false);
  const [examMissionType, setExamMissionType] = useState('');
  const [examSubjectName, setExamSubjectName] = useState('');
  const [isCustomType, setIsCustomType] = useState(false);
  const [examDate, setExamDate] = useState('');
  const [examTime, setExamTime] = useState('');

  // Optional Daily Reflection / Good Deed Note (no XP, no penalties)
  const [reflectionInput, setReflectionInput] = useState('');
  const [showReflections, setShowReflections] = useState(false);

  const todayKey = getLocalDateKey();
  const activeGrade = user.profile?.grade || '';
  const [publishedClassTasks, setPublishedClassTasks] = useState<AdminStudyTask[]>([]);

  useEffect(() => {
    let active = true;
    const targetGrade = activeGrade || STUDENT_GRADES[3] || 'SSC (Class 9-10)';
    fetchPublishedStudyTasks(targetGrade)
      .then(res => {
        if (active) setPublishedClassTasks(res.tasks);
      })
      .catch(() => {
        if (active) setPublishedClassTasks([]);
      });
    return () => {
      active = false;
    };
  }, [activeGrade]);

  const weeklyPlanPreview = useMemo(
    () => buildWeeklyStudyPlan(publishedClassTasks, user.studyPlanner, todayKey),
    [publishedClassTasks, user.studyPlanner, todayKey]
  );

  const toggleDashboardPlannerTask = (task: AdminStudyTask) => {
    const existing = user.studyPlanner?.completedTasks?.[task.id];
    const awardedIds = user.studyPlanner?.xpAwardedTaskIds ?? [];
    const isNowCompleting = !existing;
    const shouldAwardXp = isNowCompleting && !existing?.xpAwarded && !awardedIds.includes(task.id);

    setUser(prev => {
      const prevPlanner = prev.studyPlanner ?? {
        dailyAvailableMinutes: 90,
        placements: {},
        completedTasks: {},
        xpAwardedTaskIds: [],
        examPlan: null,
      };
      const prevAwarded = prevPlanner.xpAwardedTaskIds ?? [];
      const nextCompleted = { ...prevPlanner.completedTasks };
      if (isNowCompleting) {
        nextCompleted[task.id] = { completedAt: new Date().toISOString(), xpAwarded: true };
      } else {
        delete nextCompleted[task.id];
      }
      const nextAwardedIds =
        isNowCompleting && !prevAwarded.includes(task.id)
          ? [...prevAwarded, task.id]
          : prevAwarded;
      return {
        ...prev,
        studyPlanner: {
          ...prevPlanner,
          completedTasks: nextCompleted,
          xpAwardedTaskIds: nextAwardedIds,
        },
      };
    });

    if (shouldAwardXp) {
      addXp(25, `${tr.planner.today.taskCompletedReason}: ${task.title}`, true);
    }
  };

  const displayName = user.profile?.displayName?.trim() || tr.dashboard.defaultName;
  const localizedGrade = user.profile?.grade ? (tr.analytics.grades[user.profile.grade] ?? user.profile.grade) : '';
  const localizedBoard = user.profile?.board ? (tr.analytics.boards[user.profile.board] ?? user.profile.board) : '';
  const profileBadge = [localizedGrade, localizedBoard, user.profile?.academicYear]
    .filter(Boolean)
    .join(' • ');
  const localizedRankName = tr.analytics.ranks[stats.currentRank.level] ?? stats.currentRank.name;

  const upcomingExams = useMemo(() => {
    const now = new Date();
    return [...user.examRoutine]
      .filter(ex => isAfter(new Date(ex.date), now))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [user.examRoutine]);

  const nearestExam = upcomingExams[0];

  const weeklyStudyTarget = user.studyGoals?.weeklyStudyHours ?? 14;
  const weeklyFocusScore = useMemo(() => {
    const weekAgo = subDays(new Date(), 7);
    const weeklySeconds = user.history.reduce((sum, s) => {
      const ts = new Date(s.timestamp);
      if (!Number.isNaN(ts.getTime()) && isAfter(ts, weekAgo)) {
        return sum + s.duration;
      }
      return sum;
    }, 0);
    const weeklyHours = weeklySeconds / 3600;
    return Math.min(100, Math.round((weeklyHours / Math.max(1, weeklyStudyTarget)) * 100));
  }, [user.history, weeklyStudyTarget]);

  const extracurricularCount = (user.extracurriculars ?? []).length;
  const completedExtracurricularCount = (user.extracurriculars ?? []).filter(a => a.status === 'Completed').length;
  const routineCount = (user.dailyRoutine ?? []).length;
  const routineDoneToday = (user.dailyRoutine ?? []).filter(r => r.completedDate === todayKey).length;

  const dailyStudyTarget = user.studyGoals?.dailyStudyHours ?? 2;
  const todayHours = useMemo(() => {
    const todaySecs = user.history.reduce((sum, s) => {
      const ts = new Date(s.timestamp);
      if (!Number.isNaN(ts.getTime()) && getLocalDateKey(ts) === todayKey) {
        return sum + s.duration;
      }
      return sum;
    }, 0);
    return Number((todaySecs / 3600).toFixed(1));
  }, [user.history, todayKey]);

  const { revisionDueCount, weakSubjectsCount } = useMemo(() => {
    const milestones = [1, 3, 7, 30];
    let revCount = 0;
    let weakCount = 0;
    user.subjects.forEach(s => {
      const total = s.chapters.length;
      const done = s.chapters.filter(c => c.completed).length;
      if (total > 0 && (done / total) * 100 < 50) {
        weakCount += 1;
      }
      s.chapters.forEach(c => {
        if (c.completed && (c.lastReviewedAt || c.completedAt)) {
          const anchor = parseISO(c.lastReviewedAt || c.completedAt!);
          if (!Number.isNaN(anchor.getTime())) {
            const daysSince = differenceInDays(new Date(), anchor);
            const target = milestones[Math.min(c.reviewCount ?? 0, milestones.length - 1)];
            if (daysSince >= target) revCount += 1;
          }
        }
      });
    });
    return { revisionDueCount: revCount, weakSubjectsCount: weakCount };
  }, [user.subjects]);

  const recentEarnedBadges = useMemo(() => {
    const unlockedIds = user.achievements ?? [];
    if (unlockedIds.length === 0) return [];
    const dates = user.achievementDates ?? {};
    return ACHIEVEMENTS.filter(a => unlockedIds.includes(a.id))
      .sort((a, b) => (dates[b.id] ?? '').localeCompare(dates[a.id] ?? ''))
      .slice(0, 4);
  }, [user.achievements, user.achievementDates]);

  const completedTasksToday = useMemo(() => {
    return user.tasks.filter(t => {
      if (!t.completed || !t.completedAt) return false;
      const d = new Date(t.completedAt);
      return !Number.isNaN(d.getTime()) && getLocalDateKey(d) === todayKey;
    }).length;
  }, [user.tasks, todayKey]);

  const reflections = user.reflections ?? [];

  const handleMissionTypeChange = (val: string) => {
    setExamMissionType(val);
    if (val === 'custom') {
      setIsCustomType(true);
      setExamSubjectName('');
    } else {
      setIsCustomType(false);
      setExamSubjectName('');
    }
  };

  const handleAddExam = () => {
    const finalSubject = examSubjectName.trim() ? examSubjectName.trim() : examMissionType;

    if (!examMissionType) {
      notify(tr.dashboard.selectExamTypeError, 'info');
      return;
    }
    if (isCustomType && !examSubjectName.trim()) {
      notify(tr.dashboard.enterExamNameError, 'info');
      return;
    }
    if (!examDate) {
      notify(tr.dashboard.selectDateError, 'info');
      return;
    }
    if (!examTime) {
      notify(tr.dashboard.selectTimeError, 'info');
      return;
    }

    const localDateTime = new Date(`${examDate}T${examTime}`);
    if (Number.isNaN(localDateTime.getTime())) {
      notify(tr.dashboard.invalidDateTimeError, 'info');
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      subject: finalSubject,
      date: localDateTime.toISOString(),
      time: examTime,
      type: examMissionType,
    };

    const charState = getResolvedCharacterState(user);
    const setupCountToday =
      charState.lastDailySetupXpDate === todayKey ? (charState.dailySetupXpCount ?? 0) : 0;
    const canAwardSetupXp = setupCountToday < MAX_DAILY_SETUP_XP_COUNT;

    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      const prevCount =
        prevChar.lastDailySetupXpDate === todayKey ? (prevChar.dailySetupXpCount ?? 0) : 0;
      return {
        ...prev,
        examRoutine: [...prev.examRoutine, newItem],
        character: canAwardSetupXp
          ? {
              ...prevChar,
              lastDailySetupXpDate: todayKey,
              dailySetupXpCount: prevCount + 1,
            }
          : prevChar,
      };
    });
    if (canAwardSetupXp) {
      addXp(40, tr.dashboard.examScheduledReason, false);
    }
    setExamMissionType('');
    setExamSubjectName('');
    setIsCustomType(false);
    setExamDate('');
    setExamTime('');
    setIsAddingExam(false);
    notify(tr.dashboard.examAddedSuccess, 'success');
  };

  const handleAbort = () => {
    setIsAddingExam(false);
    setExamMissionType('');
    setExamSubjectName('');
    setIsCustomType(false);
    setExamDate('');
    setExamTime('');
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionInput.trim()) return;
    const item = {
      id: Date.now().toString(),
      date: todayKey,
      note: reflectionInput.trim(),
      createdAt: new Date().toISOString(),
    };
    setUser(prev => ({
      ...prev,
      reflections: [item, ...(prev.reflections ?? [])].slice(0, 50),
    }));
    setReflectionInput('');
    setIsKeyboardVisible(false);
    notify(tr.dashboard.reflectionSaved, 'success');
  };

  return (
    <div className="space-y-8 pb-32">
      {/* HERO */}
      <section className="relative px-1 pt-4">
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="space-y-1 min-w-0 flex-1">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="text-[11px] font-bold text-cyan-400 tracking-wide truncate">
                {profileBadge || tr.dashboard.activeBadge}
              </span>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-2xl sm:text-3xl font-black tracking-tight leading-tight break-words">
              {tr.dashboard.welcomeBack}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500">
                {displayName}
              </span>
            </motion.h1>
            <p className="text-[11px] text-gray-400 font-medium pt-0.5 leading-snug">
              {tr.dashboard.visionTagline}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('character')}
            aria-label={tr.character.screenTitle}
            className="relative shrink-0 pt-0.5 group focus:outline-none"
          >
            <CharacterAvatar
              characterId={getResolvedCharacterState(user).selectedCharacterId}
              outfit={getResolvedCharacterState(user).outfit}
              accessory={getResolvedCharacterState(user).accessory}
              background={getResolvedCharacterState(user).background}
              pose={getResolvedCharacterState(user).pose}
              level={stats.level}
              size="sm"
              className="group-hover:scale-105 transition-transform"
            />
            <div className="absolute -bottom-1 -right-1 glass border border-cyan-400/60 bg-slate-900/90 rounded-md sm:rounded-lg px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[9px] font-black text-white shadow-lg z-20">
              {tr.dashboard.lvlShort} {stats.level}
            </div>
          </button>
        </div>

        <div className="mt-6 space-y-2">
          <div className="flex justify-between items-end gap-2">
            <div className="flex gap-2 items-center">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] font-bold text-gray-300">{localizedRankName}</span>
            </div>
            <span className="text-[11px] font-mono text-cyan-400 font-bold">{stats.progressToNextLevel}% {tr.dashboard.toNextLevel}</span>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-[1px]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.progressToNextLevel}%` }}
              className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.5)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 mt-4">
          <div className="flex items-center gap-1.5 px-3 py-2 glass rounded-xl bg-orange-500/10 border-orange-500/20">
            <FlameIcon className="w-4 h-4 text-orange-500 fill-orange-500/20" />
            <span className="text-xs sm:text-sm font-black text-white">{user.streak} {tr.dashboard.dayStreak}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-2 glass rounded-xl bg-purple-500/10 border-purple-500/20">
            <Zap className="w-4 h-4 text-purple-400" />
            <span className="text-xs sm:text-sm font-black text-white">{user.xp % 1000} / 1000 {tr.dashboard.xpUnit}</span>
          </div>
          <PWAInstallButton variant="compact" />
        </div>
      </section>

      {/* MY CHARACTER COMPACT JOURNEY CARD */}
      {(() => {
        const charState = getResolvedCharacterState(user);
        const charName = getCharacterDisplayName(charState, language);
        const stage = getCharacterStage(stats.level);
        const encouragement = getCharacterEncouragement(user, language);
        return (
          <section className="px-1">
            <GlassCard className="p-3.5 border-purple-400/25 flex items-center gap-3">
              <CharacterAvatar
                characterId={charState.selectedCharacterId}
                outfit={charState.outfit}
                accessory={charState.accessory}
                background={charState.background}
                pose={charState.pose}
                level={stats.level}
                size="sm"
                animated={false}
              />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black text-cyan-300">{tr.character.dashboardCardTitle}</span>
                  <span className="text-gray-500">·</span>
                  <span className="text-[10px] font-bold text-amber-300">
                    {stage.badgeIcon} {language === 'bn' ? stage.nameBn : stage.nameEn}
                  </span>
                </div>
                <p className="text-xs font-black text-white truncate">{charName}</p>
                <p className="text-[10px] text-gray-300 leading-snug line-clamp-2">{encouragement}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('character')}
                className="px-3 py-2.5 min-h-[44px] rounded-xl glass border border-cyan-400/35 text-cyan-300 text-[11px] font-black shrink-0 hover:bg-cyan-400/10 transition-colors"
              >
                {tr.character.dashboardCardCta}
              </button>
            </GlassCard>
          </section>
        );
      })()}

      {/* LEARNING JOURNEY & TODAY OVERVIEW */}
      <section className="px-1 space-y-3">
        <GlassCard className="p-4 border-white/10 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black text-cyan-400">{tr.dashboard.journeyTitle}</h3>
              <p className="text-xs text-gray-300 mt-0.5">
                <span className="font-black text-white">{todayHours}{tr.common.hoursShort}</span>{' '}
                {formatMsg(tr.dashboard.todayFocusLabel, { goal: dailyStudyTarget })}
              </p>
            </div>
            {(revisionDueCount > 0 || weakSubjectsCount > 0) && (
              <div className="flex flex-wrap justify-end gap-1.5">
                {revisionDueCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('analytics')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/15 border border-orange-400/30 text-[10px] font-bold text-orange-300"
                  >
                    <RefreshCcw className="w-3 h-3" />
                    <span>{formatMsg(tr.dashboard.revisionDueCount, { count: revisionDueCount })}</span>
                  </button>
                )}
                {weakSubjectsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('analytics')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-400/30 text-[10px] font-bold text-red-300"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span>{formatMsg(tr.dashboard.weakSubjectsCount, { count: weakSubjectsCount })}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.round((todayHours / Math.max(0.5, dailyStudyTarget)) * 100))}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-300">
            <span>{formatMsg(tr.dashboard.journeyTasksToday, { done: completedTasksToday })}</span>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className="text-amber-300 font-bold hover:text-amber-200 transition-colors"
            >
              {formatMsg(tr.dashboard.journeyMilestones, {
                unlocked: user.achievements.length,
                total: ACHIEVEMENTS.length,
              })}
            </button>
          </div>

          <p className="text-[11px] text-emerald-300/90 bg-emerald-500/10 border border-emerald-400/20 rounded-xl px-3 py-2 leading-relaxed">
            {user.streak > 0
              ? formatMsg(tr.dashboard.journeyStreakActive, { streak: user.streak })
              : tr.dashboard.journeyFreshStart}
            {user.streakFreezeCount > 0 && (
              <span className="text-cyan-300/90 font-semibold">
                {' '}· {formatMsg(tr.dashboard.journeyFreezeProtected, { count: user.streakFreezeCount })}
              </span>
            )}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('focus')}
              className="py-2.5 px-3 rounded-xl neon-bg-cyan text-black font-black text-xs flex items-center justify-center gap-1.5 min-h-[42px] active:scale-[0.98] transition-transform"
            >
              <Play className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tr.dashboard.focusShortcut}</span>
            </button>
            <button
              type="button"
              onClick={() => (openStudySection ? openStudySection('quiz') : setActiveTab('syllabus'))}
              className="py-2.5 px-3 rounded-xl glass border border-cyan-400/30 text-cyan-300 font-black text-xs flex items-center justify-center gap-1.5 min-h-[42px] hover:bg-cyan-400/10 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tr.dashboard.dailyQuizShortcut}</span>
            </button>
          </div>
        </GlassCard>
      </section>

      {/* TODAY FOCUS CARD (আজ কী পড়ব?) */}
      <section className="px-1">
        <GlassCard className="p-4 border-cyan-400/20 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                <CalendarCheck className="w-4 h-4 shrink-0" />
                <span>{tr.planner.dashboardCard.title}</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">{tr.planner.dashboardCard.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => (openStudySection ? openStudySection('planner') : setActiveTab('syllabus'))}
              className="px-2.5 py-1.5 glass border border-cyan-400/30 rounded-xl text-[10px] font-black text-cyan-300 shrink-0"
            >
              {tr.planner.dashboardCard.viewAllBtn}
            </button>
          </div>

          {!activeGrade && (
            <div className="space-y-1.5">
              <p className="text-[11px] text-gray-300">{tr.planner.dashboardCard.selectClassPrompt}</p>
              <select
                value=""
                onChange={e => {
                  const chosen = e.target.value;
                  if (!chosen) return;
                  setUser(prev => ({
                    ...prev,
                    profile: {
                      displayName: prev.profile?.displayName ?? '',
                      board: prev.profile?.board ?? '',
                      grade: chosen,
                      academicYear: prev.profile?.academicYear ?? '',
                    },
                  }));
                }}
                style={{ fontSize: '16px' }}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400"
              >
                <option value="">{tr.planner.classSelectorLabel}</option>
                {STUDENT_GRADES.map(g => (
                  <option key={g} value={g} className="bg-slate-900 text-white">
                    {tr.analytics.grades[g] ?? g}
                  </option>
                ))}
              </select>
            </div>
          )}

          {weeklyPlanPreview.todayItems.length === 0 ? (
            <p className="text-[11px] text-gray-400 leading-relaxed">
              {formatMsg(tr.planner.dashboardCard.emptyForClass, {
                grade:
                  tr.analytics.grades[activeGrade || STUDENT_GRADES[3]] ??
                  (activeGrade || STUDENT_GRADES[3]),
              })}
            </p>
          ) : (
            <div className="space-y-2">
              {weeklyPlanPreview.todayItems.slice(0, 3).map(item => (
                <div
                  key={item.task.id}
                  className={cn(
                    'flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors',
                    item.completed
                      ? 'bg-emerald-500/10 border-emerald-400/30'
                      : 'bg-white/[0.03] border-white/10'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleDashboardPlannerTask(item.task)}
                    className={cn(
                      'w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5',
                      item.completed
                        ? 'bg-emerald-500 text-white'
                        : 'border-2 border-white/30 bg-white/5 hover:border-cyan-400'
                    )}
                    aria-label={item.completed ? tr.planner.today.completedBadge : tr.planner.today.markDoneBtn}
                  >
                    {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-xs font-bold truncate', item.completed ? 'line-through text-emerald-200' : 'text-white')}>
                      {item.task.title}
                    </p>
                    <p className="text-[10px] text-gray-400 truncate">
                      {item.task.subject} • {item.preferredTime} • {item.task.estimatedMinutes} {tr.planner.cardLabels.minutesUnit}
                    </p>
                  </div>
                  {!item.completed && onStartMissionFocus && (
                    <button
                      type="button"
                      onClick={() =>
                        onStartMissionFocus({
                          taskId: item.task.id,
                          kind: 'weekly_task',
                          title: item.task.title,
                          subject: item.task.subject,
                          topic: item.task.topic,
                          targetAmount: item.task.targetAmount,
                          instructions: item.task.instructions,
                          steps: item.task.steps,
                          estimatedMinutes: item.task.estimatedMinutes,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-cyan-400/15 border border-cyan-400/35 text-cyan-200 hover:bg-cyan-400/25 text-[10px] font-black inline-flex items-center gap-1 shrink-0 min-h-[34px] transition-colors"
                    >
                      <Play className="w-3 h-3 shrink-0 fill-current" />
                      <span>{tr.planner.focusMission.focusNowShort}</span>
                    </button>
                  )}
                </div>
              ))}
              {weeklyPlanPreview.todayItems.length > 3 && (
                <button
                  type="button"
                  onClick={() => (openStudySection ? openStudySection('planner') : setActiveTab('syllabus'))}
                  className="text-[11px] font-bold text-cyan-300 hover:underline"
                >
                  {formatMsg(tr.planner.dashboardCard.moreTasksLine, {
                    count: weeklyPlanPreview.todayItems.length - 3,
                  })}
                </button>
              )}
            </div>
          )}
        </GlassCard>
      </section>

      {/* STATS */}
      <section className="grid grid-cols-2 gap-3 px-1">
        <StatCard label={tr.dashboard.studyDuration} value={stats.studyHours} sub={tr.dashboard.hoursUnit} icon={Clock} colorClass="text-cyan-400" delay={0.1} />
        <StatCard label={tr.dashboard.syllabusMastery} value={stats.overallProgress} sub="%" icon={Target} colorClass="text-purple-400" delay={0.15} />
        <StatCard label={tr.dashboard.questsCleared} value={user.tasks.filter(t => t.completed).length} sub={tr.dashboard.totalUnit} icon={Zap} colorClass="text-pink-400" delay={0.2} />
        <StatCard label={tr.dashboard.weeklyGoal} value={weeklyFocusScore} sub={`% (${weeklyStudyTarget}${tr.common.hoursShort})`} icon={BarChart3} colorClass="text-emerald-400" delay={0.25} />
      </section>

      {/* COMPACT QUICK TIPS */}
      {openQuickTips && (
        <section className="px-1">
          <QuickTipsHomeCard onOpenDrawer={tab => openQuickTips(tab)} />
        </section>
      )}

      {/* EXAM SECTION */}
      <section className="px-1 space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-black text-xs tracking-wider text-orange-400 flex items-center gap-2">
            <CalendarDays className="w-4 h-4" /> {tr.dashboard.examCountdown}
          </h3>
          <button
            onClick={() => (isAddingExam ? handleAbort() : setIsAddingExam(true))}
            className="text-[11px] font-bold text-gray-400 hover:text-white transition-colors"
          >
            {isAddingExam ? tr.common.cancel : tr.dashboard.addExam}
          </button>
        </div>

        <AnimatePresence>
          {isAddingExam && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <GlassCard className="p-4 border-orange-400/30 mb-4 space-y-4">
                <div>
                  <label className="text-[11px] font-bold text-orange-400 mb-2 block">
                    {tr.dashboard.examType}
                  </label>
                  <select
                    style={{ fontSize: '16px' }}
                    className="w-full bg-slate-950 text-white border border-white/15 rounded-2xl px-4 py-3.5 outline-none focus:border-orange-400 transition-all"
                    value={examMissionType}
                    onChange={e => handleMissionTypeChange(e.target.value)}
                  >
                    <option value="">{tr.dashboard.selectExamType}</option>

                    <optgroup label={tr.dashboard.examGroups.board}>
                      {['HSC Exam', 'SSC Exam', 'Board Exam', 'JSC Exam', 'PEC Exam'].map(key => (
                        <option key={key} value={key}>
                          {tr.dashboard.examTypes[key] ?? key}
                        </option>
                      ))}
                    </optgroup>

                    <optgroup label={tr.dashboard.examGroups.term}>
                      {[
                        'Half Yearly Exam',
                        'Year Final Exam',
                        'Annual Exam',
                        'First Term Exam',
                        'Second Term Exam',
                        'Mid Term Exam',
                        'Final Term Exam',
                        'Third Term Exam',
                      ].map(key => (
                        <option key={key} value={key}>
                          {tr.dashboard.examTypes[key] ?? key}
                        </option>
                      ))}
                    </optgroup>

                    <optgroup label={tr.dashboard.examGroups.test}>
                      {['Test Exam', 'Pre-Test Exam', 'Model Test', 'Trial Test', 'Mock Test', 'Selection Test'].map(key => (
                        <option key={key} value={key}>
                          {tr.dashboard.examTypes[key] ?? key}
                        </option>
                      ))}
                    </optgroup>

                    <optgroup label={tr.dashboard.examGroups.other}>
                      {['Class Test', 'Viva Exam', 'Practical Exam', 'Oral Exam', 'Quiz'].map(key => (
                        <option key={key} value={key}>
                          {tr.dashboard.examTypes[key] ?? key}
                        </option>
                      ))}
                    </optgroup>

                    <optgroup label={tr.dashboard.examGroups.custom}>
                      <option value="custom">
                        {tr.dashboard.examTypes.custom}
                      </option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-orange-400 mb-2 block">
                    {isCustomType ? tr.dashboard.examNameRequiredLabel : tr.dashboard.subjectOptionalLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={isCustomType ? tr.dashboard.examNamePlaceholder : tr.dashboard.subjectPlaceholder}
                    style={mobileInputStyle}
                    className="w-full bg-white/5 text-white border border-white/15 rounded-2xl px-4 py-3.5 outline-none focus:border-orange-400 transition-all"
                    value={examSubjectName}
                    onChange={e => setExamSubjectName(e.target.value)}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-orange-400 mb-2 block">
                    {tr.dashboard.dateAndTime}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="date"
                      style={{ fontSize: '16px' }}
                      className="bg-slate-950 text-white border border-white/15 rounded-2xl p-3.5 outline-none focus:border-orange-400 [color-scheme:dark]"
                      value={examDate}
                      onChange={e => setExamDate(e.target.value)}
                    />
                    <input
                      type="time"
                      style={{ fontSize: '16px' }}
                      className="bg-slate-950 text-white border border-white/15 rounded-2xl p-3.5 outline-none focus:border-orange-400 [color-scheme:dark]"
                      value={examTime}
                      onChange={e => setExamTime(e.target.value)}
                    />
                  </div>
                </div>

                {examMissionType && examDate && (
                  <div className="bg-orange-400/10 border border-orange-400/20 rounded-xl p-3">
                    <p className="text-[10px] text-orange-400 font-bold mb-1">{tr.dashboard.preview}</p>
                    <p className="text-sm font-black text-white">
                      {examSubjectName.trim() || (tr.dashboard.examTypes[examMissionType] ?? examMissionType)}
                    </p>
                    <p className="text-[11px] text-gray-300 mt-1">
                      {examDate} {examTime && `• ${examTime}`}
                    </p>
                  </div>
                )}

                <button
                  onClick={handleAddExam}
                  className="w-full bg-orange-400 text-black py-3.5 rounded-2xl font-black tracking-wide shadow-[0_0_20px_rgba(251,146,60,0.3)] active:scale-95 transition-transform"
                >
                  {tr.dashboard.saveExam}
                </button>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {nearestExam ? (
          <LiveCountdown
            exam={nearestExam}
            onRemove={id => setUser(p => ({ ...p, examRoutine: p.examRoutine.filter(ex => ex.id !== id) }))}
          />
        ) : (
          <GlassCard className="opacity-75 text-center py-9" onClick={() => setIsAddingExam(true)}>
            <Calendar className="w-8 h-8 text-white/15 mx-auto mb-2" />
            <p className="text-xs font-bold text-gray-400">{tr.dashboard.noUpcomingExams}</p>
            <p className="text-[11px] text-gray-500 mt-1">{tr.dashboard.tapAddExam}</p>
          </GlassCard>
        )}

        {upcomingExams.length > 1 && (
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-gray-400 px-1">
              {tr.dashboard.moreUpcoming} ({upcomingExams.length - 1})
            </p>
            {upcomingExams.slice(1).map(exam => {
              const displayExamTitle =
                exam.subject === exam.type ? (tr.dashboard.examTypes[exam.type] ?? exam.subject) : exam.subject;
              return (
                <GlassCard key={exam.id} className="p-3 border-white/5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-black text-white truncate">{displayExamTitle}</p>
                    <p className="text-[11px] text-gray-400">
                      {exam.time} • {new Date(exam.date).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}
                    </p>
                  </div>
                  <button
                    onClick={() => setUser(p => ({ ...p, examRoutine: p.examRoutine.filter(ex => ex.id !== exam.id) }))}
                    aria-label={`${tr.dashboard.removeExamAria} ${displayExamTitle}`}
                    className="p-2 text-gray-400 hover:text-red-400 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </GlassCard>
              );
            })}
          </div>
        )}
      </section>

      {/* QUEST */}
      <section className="px-1">
        <QuestSystem user={user} setUser={setUser} addXp={addXp} notify={notify} setIsKeyboardVisible={setIsKeyboardVisible} />
      </section>

      {/* OPTIONAL DAILY REFLECTION / GOOD DEED NOTE (Private, No XP, No Penalty) */}
      <section className="px-1 space-y-3">
        <GlassCard className="p-4 border-white/5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 glass rounded-xl flex items-center justify-center text-pink-400 shrink-0">
                <Heart className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-black text-white">{tr.dashboard.dailyReflectionTitle}</h4>
                <p className="text-[11px] text-gray-400 truncate">{tr.dashboard.dailyReflectionSub}</p>
              </div>
            </div>
            {reflections.length > 0 && (
              <button
                type="button"
                onClick={() => setShowReflections(!showReflections)}
                className="text-[11px] font-bold text-cyan-400 shrink-0"
              >
                {showReflections ? tr.dashboard.reflectionHide : `${tr.dashboard.reflectionNotes} (${reflections.length})`}
              </button>
            )}
          </div>

          <form onSubmit={handleSaveReflection} className="flex gap-2">
            <input
              type="text"
              placeholder={tr.dashboard.reflectionPlaceholder}
              value={reflectionInput}
              onChange={e => setReflectionInput(e.target.value)}
              onFocus={() => setIsKeyboardVisible(true)}
              onBlur={() => setIsKeyboardVisible(false)}
              style={{ fontSize: '16px' }}
              className="flex-1 min-w-0 bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-pink-400"
            />
            <button
              type="submit"
              disabled={!reflectionInput.trim()}
              className="px-4 py-2.5 glass rounded-xl text-xs font-bold text-pink-300 border border-pink-400/20 disabled:opacity-40 shrink-0"
            >
              {tr.common.save}
            </button>
          </form>

          {showReflections && reflections.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/5">
              {reflections.slice(0, 5).map(r => (
                <div key={r.id} className="flex items-start justify-between gap-2 glass p-2.5 rounded-xl border-white/5">
                  <div className="min-w-0">
                    <p className="text-xs text-gray-200 break-words">{r.note}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{r.date}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={tr.dashboard.deleteReflectionAria}
                    onClick={() =>
                      setUser(prev => ({
                        ...prev,
                        reflections: (prev.reflections ?? []).filter(item => item.id !== r.id),
                      }))
                    }
                    className="p-1.5 text-gray-500 hover:text-red-400 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </section>

      {/* QUICK LINKS */}
      <section className="px-1 space-y-3">
        <GlassCard
          onClick={() => (openStudySection ? openStudySection('routine') : setActiveTab('syllabus'))}
          className="p-4 border-white/5 flex items-center justify-between group cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-cyan-400 shrink-0">
              <ListChecks className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-black text-white">{tr.dashboard.quickRoutineTitle}</h4>
              <p className="text-[11px] text-gray-400 truncate">
                {routineCount === 0
                  ? tr.dashboard.quickRoutineEmpty
                  : formatMsg(tr.dashboard.quickRoutineCount, { done: routineDoneToday, total: routineCount })}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-cyan-400 transition-all shrink-0" />
        </GlassCard>

        <GlassCard
          onClick={() => (openStudySection ? openStudySection('extracurricular') : setActiveTab('syllabus'))}
          className="p-4 border-white/5 flex items-center justify-between group cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-purple-400 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-black text-white">{tr.dashboard.quickExtraTitle}</h4>
              <p className="text-[11px] text-gray-400 truncate">
                {extracurricularCount === 0
                  ? tr.dashboard.quickExtraEmpty
                  : formatMsg(tr.dashboard.quickExtraCount, { done: completedExtracurricularCount, total: extracurricularCount })}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-purple-400 transition-all shrink-0" />
        </GlassCard>

        <GlassCard
          onClick={() => (openStudySection ? openStudySection('quiz') : setActiveTab('syllabus'))}
          className="p-4 border-cyan-400/20 flex items-center justify-between group cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-cyan-400 shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-black text-white">{tr.dashboard.quickQuizTitle}</h4>
              <p className="text-[11px] text-gray-400 truncate">
                {user.quizProgress?.lastDailyQuizDate === todayKey
                  ? formatMsg(tr.dashboard.quickQuizDone, { count: user.quizProgress.totalQuizzesCompleted })
                  : tr.dashboard.quickQuizReady}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-cyan-400 transition-all shrink-0" />
        </GlassCard>

        <GlassCard
          onClick={() => setActiveTab('analytics')}
          className="p-4 border-white/5 flex items-center justify-between group cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-emerald-400 shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-black text-white">{tr.dashboard.quickAnalyticsTitle}</h4>
              <p className="text-[11px] text-gray-400 truncate">{tr.dashboard.quickAnalyticsSub}</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-emerald-400 transition-all shrink-0" />
        </GlassCard>
      </section>

      {/* RECENT EARNED BADGES */}
      <section className="px-1">
        <GlassCard className="p-4 border-white/5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-black text-amber-400 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" /> {tr.dashboard.recentBadgesTitle}
            </h4>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className="text-[11px] font-bold text-gray-400 hover:text-cyan-400"
            >
              {user.achievements.length}/{ACHIEVEMENTS.length}
            </button>
          </div>
          {recentEarnedBadges.length === 0 ? (
            <p className="text-[11px] text-gray-400">{tr.dashboard.noBadgesYet}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recentEarnedBadges.map(badge => (
                <button
                  key={badge.id}
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 glass rounded-xl border border-amber-400/20 text-[11px] font-bold text-white"
                >
                  <span>{badge.icon}</span>
                  <span>{tr.analytics.achievements[badge.id]?.name ?? badge.name}</span>
                </button>
              ))}
            </div>
          )}
        </GlassCard>
      </section>
    </div>
  );
};
