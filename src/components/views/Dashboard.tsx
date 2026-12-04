import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { differenceInDays, isAfter, parseISO, subDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { ACHIEVEMENTS } from '@/constants';
import { UserState } from '@/types';
import { getLocalDateKey } from '@/lib/gamification';
import { GlassCard } from '@/components/ui/GlassComponents';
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
  setUser,
  setIsKeyboardVisible,
  notify,
}: {
  user: UserState;
  stats: any;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  setActiveTab: (tab: string) => void;
  openStudySection?: (section: 'syllabus' | 'routine' | 'extracurricular' | 'quiz') => void;
  openQuickTips?: (tab?: QuickTipsTab) => void;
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

    setUser(prev => ({ ...prev, examRoutine: [...prev.examRoutine, newItem] }));
    addXp(40, tr.dashboard.examScheduledReason, false);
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
          <div className="relative shrink-0 pt-0.5">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              className="absolute -inset-2 bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 rounded-3xl blur-md opacity-35"
            />
            <div className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-[1.35rem] sm:rounded-[1.5rem] p-1 glass flex items-center justify-center shadow-xl border border-white/25 bg-slate-950/70 overflow-hidden">
              <img
                src="/logo.png"
                alt="StudyOS"
                className="w-full h-full object-contain rounded-xl sm:rounded-2xl drop-shadow-[0_4px_12px_rgba(34,211,238,0.45)]"
              />
            </div>
            <div className="absolute -bottom-1 -right-1 glass border border-cyan-400/60 bg-slate-900/90 rounded-md sm:rounded-lg px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[9px] font-black text-white shadow-lg z-20">
              {tr.dashboard.lvlShort} {stats.level}
            </div>
          </div>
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

      {/* TODAY OVERVIEW & QUICK ACTIONS */}
      <section className="px-1 space-y-3">
        <GlassCard className="p-4 border-white/10 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black text-cyan-400">{tr.dashboard.todayOverviewTitle}</h3>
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
