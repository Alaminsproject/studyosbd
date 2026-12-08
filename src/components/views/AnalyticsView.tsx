import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  BarChart3,
  Brain,
  TrendingDown,
  RefreshCcw,
  Check,
  Trophy,
  Lock,
  UserCheck,
  Database,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  MessageSquare,
  LifeBuoy,
  Copy,
  ExternalLink,
  Users,
  EyeOff,
  Award,
  BookOpen,
  Mail,
  RefreshCw,
  Send,
} from 'lucide-react';
import { isSameDay, differenceInDays, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  ACHIEVEMENTS,
  EDUCATION_BOARDS,
  INITIAL_STATE,
  PROJECT_CONTACT_URL,
  RANKS,
  STUDENT_GRADES,
} from '@/constants';
import { AchievementCategory, LocalSupportDraft, UserState } from '@/types';
import { getAchievementProgress, getLocalDateKey, MAX_DAILY_REVIEW_XP_COUNT } from '@/lib/gamification';
import { ADMIN_MAILTO_EMAIL, buildCommunityMailtoData, createSafeId } from '@/lib/communityBackend';
import {
  getCharacterDisplayName,
  getCharacterStage,
  getResolvedCharacterState,
} from '@/lib/characterSystem';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';

type StatsSubSection = 'overview' | 'student' | 'community';

export const AnalyticsView = ({
  user,
  setUser,
  addXp,
  notify,
  stats,
  setIsKeyboardVisible,
  onOpenCharacter,
}: {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  stats: any;
  setIsKeyboardVisible?: (visible: boolean) => void;
  onOpenCharacter?: () => void;
}) => {
  const { language, tr, formatMsg } = useLanguage();
  const [section, setSection] = useState<StatsSubSection>('overview');
  const [achFilter, setAchFilter] = useState<'all' | AchievementCategory>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  // Optional Student Profile state (local-only, Guest Mode friendly)
  const [displayName, setDisplayName] = useState(user.profile?.displayName ?? '');
  const [board, setBoard] = useState(user.profile?.board ?? '');
  const [grade, setGrade] = useState(user.profile?.grade ?? '');
  const [academicYear, setAcademicYear] = useState(user.profile?.academicYear ?? '');
  const [leaderboardAlias, setLeaderboardAlias] = useState(user.profile?.leaderboardAlias ?? '');

  // Support / Feedback & Aid Form state (saved locally + emailed to studyosbd@gmail.com)
  const [draftKind, setDraftKind] = useState<'feedback' | 'aid'>('feedback');
  const [draftSubject, setDraftSubject] = useState('');
  const [draftNote, setDraftNote] = useState('');
  const [supportName, setSupportName] = useState(user.profile?.displayName ?? '');
  const [supportContact, setSupportContact] = useState('');
  const autoSupportMailtoRef = useRef<HTMLAnchorElement | null>(null);
  const autoSupportGmailRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    setDisplayName(user.profile?.displayName ?? '');
    setBoard(user.profile?.board ?? '');
    setGrade(user.profile?.grade ?? '');
    setAcademicYear(user.profile?.academicYear ?? '');
    setLeaderboardAlias(user.profile?.leaderboardAlias ?? '');
    setSupportName(prev => prev || user.profile?.displayName || '');
  }, [user.profile]);

  const data = useMemo(() => {
    const days = tr.analytics.dayNames;
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { date: d, name: days[d.getDay()], hours: 0, xp: 0 };
    });
    user.history.forEach(session => {
      const d = new Date(session.timestamp);
      const idx = last7Days.findIndex(ld => isSameDay(ld.date, d));
      if (idx !== -1) {
        last7Days[idx].hours += session.duration / 3600;
        last7Days[idx].xp += session.xpEarnings || 0;
      }
    });
    return last7Days.map(d => ({ ...d, hours: Number(d.hours.toFixed(1)) }));
  }, [user.history, tr.analytics.dayNames]);

  const hasWeeklyData = useMemo(() => data.some(d => d.hours > 0), [data]);

  const weakSubjects = useMemo(() => {
    return user.subjects
      .map(s => {
        const total = s.chapters.length;
        const completed = s.chapters.filter(c => c.completed).length;
        const percent = total > 0 ? (completed / total) * 100 : 100;
        return { ...s, percent };
      })
      .filter(s => s.percent < 50 && s.chapters.length > 0)
      .sort((a, b) => a.percent - b.percent)
      .slice(0, 3);
  }, [user.subjects]);

  const revisionDue = useMemo(() => {
    const milestones = [1, 3, 7, 30];
    const due: {
      subjectId: string;
      chapterId: string;
      subject: string;
      chapter: string;
      daysSince: number;
      milestone: number;
      color: string;
    }[] = [];

    user.subjects.forEach(s => {
      s.chapters.forEach(c => {
        if (c.completed && (c.lastReviewedAt || c.completedAt)) {
          const anchor = parseISO(c.lastReviewedAt || c.completedAt!);
          if (Number.isNaN(anchor.getTime())) return;
          const daysSince = differenceInDays(new Date(), anchor);
          const reviewStage = c.reviewCount ?? 0;
          const targetMilestone = milestones[Math.min(reviewStage, milestones.length - 1)];
          if (daysSince >= targetMilestone) {
            due.push({
              subjectId: s.id,
              chapterId: c.id,
              subject: s.name,
              chapter: c.name,
              daysSince,
              milestone: targetMilestone,
              color: s.color,
            });
          }
        }
      });
    });
    return due.sort((a, b) => b.daysSince - a.daysSince).slice(0, 5);
  }, [user.subjects]);

  const markChapterReviewed = (subjectId: string, chapterId: string, chapterName: string) => {
    const todayKey = getLocalDateKey();
    const charState = getResolvedCharacterState(user);
    const reviewsToday =
      charState.lastDailyReviewXpDate === todayKey ? (charState.dailyReviewXpCount ?? 0) : 0;
    const canAwardReviewXp = reviewsToday < MAX_DAILY_REVIEW_XP_COUNT;

    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      const prevCount =
        prevChar.lastDailyReviewXpDate === todayKey ? (prevChar.dailyReviewXpCount ?? 0) : 0;
      return {
        ...prev,
        subjects: prev.subjects.map(s =>
          s.id === subjectId
            ? {
                ...s,
                chapters: s.chapters.map(c =>
                  c.id === chapterId
                    ? {
                        ...c,
                        lastReviewedAt: new Date().toISOString(),
                        reviewCount: (c.reviewCount ?? 0) + 1,
                      }
                    : c
                ),
              }
            : s
        ),
        character: canAwardReviewXp
          ? {
              ...prevChar,
              lastDailyReviewXpDate: todayKey,
              dailyReviewXpCount: prevCount + 1,
            }
          : prevChar,
      };
    });
    if (canAwardReviewXp) {
      addXp(15, formatMsg(tr.analytics.reviewedReason, { chapter: chapterName }));
    }
    notify(formatMsg(tr.analytics.reviewedToast, { chapter: chapterName }), 'success');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUser(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        displayName: displayName.trim() || undefined,
        board: board || undefined,
        grade: grade || undefined,
        academicYear: academicYear.trim() || undefined,
      },
    }));
    setIsKeyboardVisible?.(false);
    notify(tr.analytics.studentInfoSaved, 'success');
  };

  const handleToggleLeaderboardConsent = () => {
    const nextOptIn = !user.profile?.leaderboardOptIn;
    setUser(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        leaderboardOptIn: nextOptIn,
      },
    }));
    notify(nextOptIn ? tr.analytics.optInToast : tr.analytics.optOutToast, 'info');
  };

  const handleSaveLeaderboardAlias = (e: React.FormEvent) => {
    e.preventDefault();
    setUser(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        leaderboardAlias: leaderboardAlias.trim() || undefined,
      },
    }));
    setIsKeyboardVisible?.(false);
    notify(tr.analytics.aliasSavedToast, 'success');
  };

  const buildDraftEmailLinks = (draft: LocalSupportDraft) => {
    const contactRaw = draft.contactInfo?.trim() || '';
    const isEmail = contactRaw.includes('@');
    return buildCommunityMailtoData({
      submissionId: draft.id.startsWith('sup_') ? draft.id : `sup_${draft.id}`,
      type: draft.kind === 'aid' ? 'support_aid' : 'support_feedback',
      title: draft.subject,
      description: draft.note || draft.subject,
      classLevelOrCategory: user.profile?.grade || undefined,
      districtOrArea: user.profile?.board || undefined,
      contactName: draft.contactName?.trim() || user.profile?.displayName || 'Student',
      phone: !isEmail && contactRaw ? contactRaw : undefined,
      email: isEmail ? contactRaw : undefined,
      preferredContactMethod: isEmail ? 'email' : contactRaw ? 'phone' : 'other',
      sourceForm:
        draft.kind === 'aid'
          ? 'Profile / Analytics Support & Aid Form'
          : 'Profile / Analytics Feedback Form',
    });
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftSubject.trim() && !draftNote.trim()) {
      notify(tr.analytics.draftEmptyError, 'info');
      return;
    }

    const draftId = createSafeId('sup');
    const savedDraft: LocalSupportDraft = {
      id: draftId,
      kind: draftKind,
      subject: (draftSubject.trim() || (draftKind === 'aid' ? tr.analytics.aidTab : tr.analytics.feedbackTab)).slice(0, 140),
      note: (draftNote.trim() || draftSubject.trim()).slice(0, 1500),
      contactName: supportName.trim().slice(0, 100) || undefined,
      contactInfo: supportContact.trim().slice(0, 120) || undefined,
      updatedAt: new Date().toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US'),
    };

    const links = buildDraftEmailLinks(savedDraft);
    const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if (isMobile) {
      if (autoSupportMailtoRef.current) {
        autoSupportMailtoRef.current.href = links.href;
        autoSupportMailtoRef.current.click();
      }
    } else if (autoSupportGmailRef.current) {
      autoSupportGmailRef.current.href = links.gmailWebHref;
      autoSupportGmailRef.current.click();
    }

    setUser(prev => ({
      ...prev,
      supportDrafts: [savedDraft, ...(prev.supportDrafts ?? [])].slice(0, 20),
    }));

    setDraftSubject('');
    setDraftNote('');
    setIsKeyboardVisible?.(false);

    notify(
      language === 'bn'
        ? 'বার্তাটি প্রস্তুত! Gmail খুলে Send বাটনে চাপ দিন।'
        : 'Message ready! Tap Send in Gmail.',
      'success'
    );
  };

  const handleCopyDraft = async (draft: LocalSupportDraft) => {
    const header = draft.kind === 'aid' ? tr.analytics.aidTab : tr.analytics.feedbackTab;
    const text = `[StudyOS · ${header}]\n${draft.subject}\n${draft.note}`;
    try {
      await navigator.clipboard.writeText(text);
      notify(tr.analytics.copiedDraftToast, 'success');
    } catch {
      notify(tr.analytics.copyFailedToast, 'info');
    }
  };

  const handleResetProgress = () => {
    try {
      localStorage.removeItem('studyos_user_v2');
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }
    setUser(INITIAL_STATE);
    setDisplayName('');
    setBoard('');
    setGrade('');
    setAcademicYear('');
    setLeaderboardAlias('');
    setConfirmReset(false);
    notify(tr.analytics.resetDoneToast, 'info');
  };

  const unlockedSet = new Set(user.achievements || []);
  const todayKey = getLocalDateKey();
  const todayHours = useMemo(() => {
    const secs = user.history.reduce((sum, s) => {
      const d = new Date(s.timestamp);
      return !Number.isNaN(d.getTime()) && getLocalDateKey(d) === todayKey ? sum + s.duration : sum;
    }, 0);
    return (secs / 3600).toFixed(1);
  }, [user.history, todayKey]);

  const subjectBreakdown = useMemo(() => {
    return user.subjects.map(sub => {
      const secs = user.history.reduce(
        (sum, s) => (s.subjectId === sub.id ? sum + s.duration : sum),
        0
      );
      const totalChapters = sub.chapters.length;
      const doneChapters = sub.chapters.filter(c => c.completed).length;
      const percent = totalChapters > 0 ? Math.round((doneChapters / totalChapters) * 100) : 0;
      return {
        id: sub.id,
        name: sub.name,
        color: sub.color,
        hours: Number((secs / 3600).toFixed(1)),
        doneChapters,
        totalChapters,
        percent,
      };
    });
  }, [user.subjects, user.history]);

  const filteredAchievements = useMemo(() => {
    if (achFilter === 'all') return ACHIEVEMENTS;
    return ACHIEVEMENTS.filter(a => a.category === achFilter);
  }, [achFilter]);

  const studyHours = (user.studyTime / 3600).toFixed(1);
  const subjectCount = user.subjects.length;
  const activityCount = user.extracurriculars?.length ?? 0;
  const completedActivities = (user.extracurriculars ?? []).filter(a => a.status === 'Completed').length;
  const supportDrafts = user.supportDrafts ?? [];
  const leaderboardOptIn = Boolean(user.profile?.leaderboardOptIn);
  const localizedCurrentRank = tr.analytics.ranks[stats.currentRank.level] ?? stats.currentRank.name;

  return (
    <div className="space-y-6 pb-20 px-1">
      <ViewHeader title={tr.analytics.headerTitle} icon={BarChart3} />

      {/* Segmented Section Switcher */}
      <div className="flex glass p-1 rounded-2xl border border-white/10 gap-1">
        {(['overview', 'student', 'community'] as const).map(tabId => (
          <button
            key={tabId}
            type="button"
            onClick={() => setSection(tabId)}
            className={cn(
              'flex-1 py-2.5 px-1.5 rounded-xl text-[10px] sm:text-[11px] font-black tracking-tight transition-all min-w-0 truncate',
              section === tabId
                ? 'neon-bg-cyan text-black shadow-sm'
                : 'text-gray-400 hover:text-white'
            )}
          >
            {tr.analytics.tabs[tabId]}
          </button>
        ))}
      </div>

      {/* SECTION 1: PERSONAL STUDY STATISTICS */}
      {section === 'overview' && (
        <div className="space-y-6">
          {/* Rank Card */}
          <GlassCard className="bg-gradient-to-br from-cyan-900/20 to-purple-900/20 border-white/5 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-400/10 rounded-full blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 glass rounded-2xl flex items-center justify-center text-2xl shadow-inner shrink-0">
                  {stats.currentRank.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-cyan-400 font-bold tracking-wider mb-1">
                    {tr.analytics.currentRank}
                  </p>
                  <h3 className="text-xl font-bold tracking-tight truncate">{localizedCurrentRank}</h3>
                  <p className="text-[11px] text-gray-300 mt-0.5 leading-snug">{tr.analytics.journeyMotto}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] text-gray-400 font-bold tracking-wide">
                    {formatMsg(tr.analytics.levelProgress, { level: stats.level })}
                  </span>
                  <span className="text-xs font-mono text-cyan-400">{stats.progressToNextLevel}%</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.progressToNextLevel}%` }}
                    className="h-full bg-gradient-to-r from-cyan-400 via-purple-500 to-cyan-400 bg-[length:200%_100%]"
                    style={{ animation: 'shimmer 2s linear infinite' }}
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Personal Student Metrics Summary */}
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 glass rounded-xl text-cyan-400 shrink-0">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-black tracking-wide text-white">{tr.analytics.studySummaryTitle}</h4>
                <p className="text-[10px] text-gray-400">{tr.analytics.studySummarySub}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-[11px]">
              <div className="glass rounded-xl p-3 flex justify-between items-center gap-2">
                <span className="text-gray-400 truncate">{tr.analytics.todayHoursLabel}</span>
                <span className="font-bold text-cyan-300 shrink-0">
                  {todayHours}
                  {tr.common.hoursShort}
                </span>
              </div>
              <div className="glass rounded-xl p-3 flex justify-between items-center gap-2">
                <span className="text-gray-400 truncate">{tr.analytics.studyHours}</span>
                <span className="font-bold text-white shrink-0">
                  {studyHours}
                  {tr.common.hoursShort}
                </span>
              </div>
              <div className="glass rounded-xl p-3 flex justify-between items-center gap-2">
                <span className="text-gray-400 truncate">{tr.analytics.subjects}</span>
                <span className="font-bold text-white shrink-0">{subjectCount}</span>
              </div>
              <div className="glass rounded-xl p-3 flex justify-between items-center gap-2">
                <span className="text-gray-400 truncate">{tr.analytics.activities}</span>
                <span className="font-bold text-white shrink-0">
                  {completedActivities}/{activityCount}
                </span>
              </div>
              <div className="glass rounded-xl p-3 space-y-1 col-span-2">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-gray-400 truncate">{tr.analytics.streakFreezes}</span>
                  <span className="font-bold text-cyan-400 shrink-0">{user.streakFreezeCount}</span>
                </div>
                <p className="text-[10px] text-gray-400 leading-snug">
                  {tr.analytics.streakSupportNote}
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Subject-wise Performance Breakdown */}
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-purple-400 shrink-0" />
              <h4 className="text-xs font-black text-white">{tr.analytics.subjectBreakdownTitle}</h4>
            </div>
            {subjectBreakdown.length === 0 ? (
              <p className="text-[11px] text-gray-400">{tr.analytics.subjectBreakdownEmpty}</p>
            ) : (
              <div className="space-y-2.5">
                {subjectBreakdown.map(sub => (
                  <div key={sub.id} className="glass rounded-xl p-3 border-white/5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-white truncate flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: sub.color }} />
                        {sub.name}
                      </span>
                      <span className="text-[11px] text-gray-300 font-mono shrink-0">
                        {formatMsg(tr.analytics.hoursLoggedShort, { hours: sub.hours })} ·{' '}
                        {formatMsg(tr.analytics.chaptersDoneShort, {
                          done: sub.doneChapters,
                          total: sub.totalChapters,
                        })}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ backgroundColor: sub.color, width: `${sub.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Smart Revision & Weakness Detection */}
          <div className="grid grid-cols-1 gap-4">
            <GlassCard className="border-orange-500/15">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <RefreshCcw className="w-4 h-4 text-orange-400 shrink-0" />
                  <h4 className="text-[11px] font-black text-white tracking-wide truncate">
                    {tr.analytics.smartRevisionDue}
                  </h4>
                </div>
                <span className="text-[9px] text-gray-400 font-mono shrink-0">{tr.analytics.revisionSchedule}</span>
              </div>
              <div className="space-y-2.5">
                {revisionDue.length === 0 ? (
                  <p className="text-[11px] text-gray-400 italic">{tr.analytics.noRevisionsDue}</p>
                ) : (
                  revisionDue.map(r => (
                    <div
                      key={`${r.subjectId}-${r.chapterId}`}
                      className="flex items-center gap-3 p-2.5 glass rounded-xl border-white/5"
                    >
                      <div className="w-1.5 h-9 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white truncate">{r.chapter}</p>
                        <p className="text-[10px] text-gray-400 truncate">
                          {formatMsg(tr.analytics.daysSinceStudy, { subject: r.subject, days: r.daysSince })}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => markChapterReviewed(r.subjectId, r.chapterId, r.chapter)}
                        className="px-3 py-1.5 rounded-lg bg-orange-400/15 border border-orange-400/30 text-orange-300 text-[10px] font-black tracking-wide flex items-center gap-1 shrink-0 hover:bg-orange-400/25 transition-colors min-h-[36px]"
                      >
                        <Check className="w-3 h-3" /> {tr.analytics.reviewedBtn}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>

            <GlassCard className="border-red-500/15">
              <div className="flex items-center gap-2 mb-4">
                <TrendingDown className="w-4 h-4 text-red-400 shrink-0" />
                <h4 className="text-[11px] font-black text-white tracking-wide">{tr.analytics.needsAttention}</h4>
              </div>
              <div className="space-y-3">
                {weakSubjects.length === 0 ? (
                  <div className="flex flex-col items-center py-2 opacity-60">
                    <Brain className="w-6 h-6 mb-1 text-emerald-400" />
                    <p className="text-[10px] font-bold text-gray-400 text-center">{tr.analytics.allSubjectsGood}</p>
                  </div>
                ) : (
                  weakSubjects.map((s, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-bold gap-2">
                        <span className="text-gray-200 truncate">{s.name}</span>
                        <span className="text-red-400 shrink-0">
                          {formatMsg(tr.analytics.masteryPercent, { percent: Math.round(s.percent) })}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500/60" style={{ width: `${s.percent}%` }} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>

          {/* Weekly Output Chart */}
          <GlassCard className="h-52 pt-5 border-white/5">
            <div className="flex justify-between items-center mb-3 px-2 gap-2">
              <h4 className="text-[11px] font-black text-cyan-400 tracking-wide truncate">
                {tr.analytics.weeklyStudyHours}
              </h4>
              <span className="text-[9px] text-gray-400 font-mono shrink-0">{tr.analytics.last7Days}</span>
            </div>
            {!hasWeeklyData ? (
              <div className="h-[75%] flex items-center justify-center text-center px-4">
                <p className="text-[11px] text-gray-400">{tr.analytics.noWeeklyChart}</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="78%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                  <XAxis dataKey="name" stroke="#888" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#09090b',
                      border: '1px solid #ffffff15',
                      borderRadius: '12px',
                      fontSize: '11px',
                    }}
                    itemStyle={{ color: '#22d3ee' }}
                    cursor={{ fill: '#ffffff08' }}
                  />
                  <Bar dataKey="hours" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </GlassCard>

          {/* Achievements Gallery (24 Badges across 4 Categories) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h4 className="text-[11px] font-bold text-gray-400 tracking-wide flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />{' '}
                {formatMsg(tr.analytics.achievementsTitle, {
                  unlocked: unlockedSet.size,
                  total: ACHIEVEMENTS.length,
                })}
              </h4>
            </div>

            <div className="flex flex-wrap gap-1.5 px-1">
              {(['all', 'study', 'quiz', 'personal', 'volunteering'] as const).map(catKey => (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setAchFilter(catKey)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-xl text-[10px] font-bold border transition-colors',
                    achFilter === catKey
                      ? 'neon-bg-cyan text-black border-transparent'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                  )}
                >
                  {tr.analytics.achievementCategories[catKey]}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredAchievements.map(ach => {
                const unlocked = unlockedSet.has(ach.id);
                const locAch = tr.analytics.achievements[ach.id];
                const prog = getAchievementProgress(ach, user);
                const pct = Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100));
                const unlockedAt = user.achievementDates?.[ach.id];
                const rarityLabel = tr.analytics.rarities[ach.rarity] ?? ach.rarity;

                return (
                  <GlassCard
                    key={ach.id}
                    className={cn(
                      'p-4 border transition-all space-y-2.5',
                      unlocked ? 'border-amber-400/30 bg-amber-400/5' : 'border-white/5 opacity-80'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl glass flex items-center justify-center text-xl shrink-0">
                        {unlocked ? ach.icon : <Lock className="w-4 h-4 text-gray-500" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h5 className="text-xs font-black text-white truncate">{locAch?.name ?? ach.name}</h5>
                          <span className="text-[9px] font-bold text-amber-400 shrink-0">+{ach.xp} XP</span>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">
                          {locAch?.description ?? ach.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                        <span className="uppercase tracking-wider text-[9px] font-bold text-cyan-400">
                          {rarityLabel}
                        </span>
                        <span>
                          {prog.current}/{prog.target}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all',
                            unlocked ? 'bg-amber-400' : 'bg-cyan-400/70'
                          )}
                          style={{ width: `${unlocked ? 100 : pct}%` }}
                        />
                      </div>
                    </div>

                    {unlocked && unlockedAt && (
                      <p className="text-[10px] text-emerald-400 font-semibold">
                        {formatMsg(tr.analytics.unlockedOn, {
                          date: new Date(unlockedAt).toLocaleDateString(
                            language === 'bn' ? 'bn-BD' : 'en-US'
                          ),
                        })}
                      </p>
                    )}

                    {ach.selfReportedOnly && (
                      <p className="text-[9px] text-gray-400 italic leading-snug">
                        {tr.analytics.selfReportedNote}
                      </p>
                    )}
                  </GlassCard>
                );
              })}
            </div>
          </section>

          {/* Rank Progression */}
          <section className="space-y-4">
            <h4 className="text-[11px] font-bold text-gray-400 px-1 tracking-wide">
              {tr.analytics.rankProgression}
            </h4>
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-1 px-1">
              {RANKS.map((r, i) => (
                <div
                  key={i}
                  className={cn(
                    'flex-shrink-0 w-28 p-4 rounded-3xl border transition-all duration-500 relative overflow-hidden',
                    stats.level >= r.level
                      ? 'glass border-cyan-400/30 opacity-100'
                      : 'bg-white/5 border-white/5 opacity-45 grayscale'
                  )}
                >
                  {stats.level >= r.level && (
                    <motion.div
                      animate={{ opacity: [0.1, 0.2, 0.1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className={cn('absolute inset-0', r.bg)}
                    />
                  )}
                  <div className={cn('text-2xl mb-3 relative z-10', stats.level >= r.level ? r.color : 'text-gray-600')}>
                    {r.icon}
                  </div>
                  <div className="text-[10px] font-black leading-tight tracking-tight mb-1 h-7 line-clamp-2 relative z-10">
                    {tr.analytics.ranks[r.level] ?? r.name}
                  </div>
                  <div className="text-[8px] text-gray-400 font-mono relative z-10">
                    {formatMsg(tr.analytics.reqLevel, { level: r.level })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SECTION 2: STUDENT INFORMATION MANAGEMENT */}
      {section === 'student' && (
        <div className="space-y-6">
          {/* Character Card in Profile */}
          {(() => {
            const charState = getResolvedCharacterState(user);
            const charName = getCharacterDisplayName(charState, language);
            const stage = getCharacterStage(stats.level);
            return (
              <GlassCard className="p-4 border-cyan-400/25 flex items-center gap-3.5">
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
                  <h3 className="text-xs font-black text-white">{tr.character.profileSectionTitle}</h3>
                  <p className="text-[11px] font-bold text-cyan-300 truncate">
                    {charName} · {stage.badgeIcon} {language === 'bn' ? stage.nameBn : stage.nameEn}
                  </p>
                  <p className="text-[10px] text-gray-400 leading-snug">{tr.character.profileSectionSub}</p>
                  {onOpenCharacter && (
                    <button
                      type="button"
                      onClick={onOpenCharacter}
                      className="mt-2 px-3 py-2 min-h-[40px] rounded-xl glass border border-cyan-400/35 text-cyan-300 text-[11px] font-black hover:bg-cyan-400/10 transition-colors"
                    >
                      {tr.character.profileChangeBtn}
                    </button>
                  )}
                </div>
              </GlassCard>
            );
          })()}

          {/* Optional Student Profile */}
          <GlassCard className="p-4 border-white/10 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 glass rounded-xl text-cyan-400 shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-black tracking-wide text-white">{tr.analytics.profileTitle}</h3>
                <p className="text-[10px] text-gray-400">{tr.analytics.profileSub}</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-gray-400 block mb-1">
                  {tr.analytics.displayNameLabel}
                </label>
                <input
                  type="text"
                  placeholder={tr.analytics.displayNamePlaceholder}
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={{ fontSize: '16px' }}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 block mb-1">
                    {tr.analytics.boardLabel}
                  </label>
                  <select
                    value={board}
                    onChange={e => setBoard(e.target.value)}
                    style={{ fontSize: '16px' }}
                    className="w-full bg-slate-950 text-white border border-white/15 rounded-xl px-3 py-2.5 outline-none focus:border-cyan-400"
                  >
                    <option value="">
                      {tr.common.notSet}
                    </option>
                    {EDUCATION_BOARDS.map(b => (
                      <option key={b} value={b}>
                        {tr.analytics.boards[b] ?? b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-400 block mb-1">
                    {tr.analytics.gradeLabel}
                  </label>
                  <select
                    value={grade}
                    onChange={e => setGrade(e.target.value)}
                    style={{ fontSize: '16px' }}
                    className="w-full bg-slate-950 text-white border border-white/15 rounded-xl px-3 py-2.5 outline-none focus:border-cyan-400"
                  >
                    <option value="">
                      {tr.common.notSet}
                    </option>
                    {STUDENT_GRADES.map(g => (
                      <option key={g} value={g}>
                        {tr.analytics.grades[g] ?? g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 block mb-1">
                  {tr.analytics.academicYearLabel}
                </label>
                <input
                  type="text"
                  placeholder={tr.analytics.academicYearPlaceholder}
                  value={academicYear}
                  onChange={e => setAcademicYear(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={{ fontSize: '16px' }}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                className="w-full neon-bg-cyan text-black font-black tracking-wide text-xs py-3 rounded-xl min-h-[44px]"
              >
                {tr.analytics.saveStudentInfoBtn}
              </button>
            </form>
          </GlassCard>

          {/* Private Local Notes & Aid Drafts */}
          <GlassCard className="p-4 border-white/10 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 glass rounded-xl text-purple-400 shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-black tracking-wide text-white">{tr.analytics.supportDraftsTitle}</h3>
                <p className="text-[10px] text-gray-400">{tr.analytics.supportDraftsSub}</p>
              </div>
            </div>

            <div className="flex glass p-1 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setDraftKind('feedback')}
                className={cn(
                  'flex-1 py-2 text-[11px] font-bold rounded-lg transition-all',
                  draftKind === 'feedback' ? 'bg-white/10 text-white' : 'text-gray-400'
                )}
              >
                {tr.analytics.feedbackTab}
              </button>
              <button
                type="button"
                onClick={() => setDraftKind('aid')}
                className={cn(
                  'flex-1 py-2 text-[11px] font-bold rounded-lg transition-all',
                  draftKind === 'aid' ? 'bg-white/10 text-white' : 'text-gray-400'
                )}
              >
                {tr.analytics.aidTab}
              </button>
            </div>

            {draftKind === 'aid' && (
              <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                <LifeBuoy className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-100 leading-relaxed">{tr.analytics.aidWarning}</p>
              </div>
            )}

            <a ref={autoSupportMailtoRef} href={`mailto:${ADMIN_MAILTO_EMAIL}`} className="hidden" aria-hidden="true">
              Mail
            </a>
            <a
              ref={autoSupportGmailRef}
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ADMIN_MAILTO_EMAIL)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden"
              aria-hidden="true"
            >
              Gmail
            </a>

            <form onSubmit={handleSaveDraft} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder={language === 'bn' ? 'আপনার নাম (ঐচ্ছিক)' : 'Your name (optional)'}
                  value={supportName}
                  onChange={e => setSupportName(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={{ fontSize: '16px' }}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-purple-400"
                />
                <input
                  type="text"
                  placeholder={
                    language === 'bn'
                      ? 'ফোন / WhatsApp বা ইমেইল (ঐচ্ছিক)'
                      : 'Phone / WhatsApp or email (optional)'
                  }
                  value={supportContact}
                  onChange={e => setSupportContact(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={{ fontSize: '16px' }}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-purple-400"
                />
              </div>
              <input
                type="text"
                placeholder={
                  draftKind === 'aid' ? tr.analytics.aidTopicPlaceholder : tr.analytics.feedbackTopicPlaceholder
                }
                value={draftSubject}
                onChange={e => setDraftSubject(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={{ fontSize: '16px' }}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-purple-400"
              />
              <textarea
                rows={2}
                placeholder={
                  draftKind === 'aid' ? tr.analytics.aidNotePlaceholder : tr.analytics.feedbackNotePlaceholder
                }
                value={draftNote}
                onChange={e => setDraftNote(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={{ fontSize: '16px' }}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-purple-400 resize-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-3 neon-bg-cyan rounded-xl text-xs font-black text-black min-h-[44px] flex items-center justify-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>
                    {language === 'bn'
                      ? 'পাঠান (Gmail-এ খুলবে)'
                      : 'Send via Gmail'}
                  </span>
                </button>
                <a
                  href={PROJECT_CONTACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#1877F2]/15 border border-[#1877F2]/30 rounded-xl text-xs font-bold text-[#4ea1ff] min-h-[44px]"
                >
                  {tr.analytics.contactBtn} <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </form>

            {supportDrafts.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <p className="text-[10px] font-black text-gray-400 tracking-wide">
                  {formatMsg(tr.analytics.privateDraftsCount, { count: supportDrafts.length })}
                </p>
                {supportDrafts.map(d => {
                  const draftLinks = buildDraftEmailLinks(d);
                  return (
                    <div key={d.id} className="glass p-3 rounded-xl border-white/5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full border bg-emerald-500/15 text-emerald-300 border-emerald-500/25">
                          {d.kind === 'aid' ? tr.analytics.aidTab : tr.analytics.feedbackTab}
                        </span>
                        <div className="flex items-center gap-1">
                          <a
                            href={draftLinks.gmailWebHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 neon-bg-cyan rounded-lg text-[10px] font-black text-black"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Gmail</span>
                          </a>
                          <a
                            href={draftLinks.href}
                            className="inline-flex items-center gap-1 px-2 py-1 glass border border-emerald-400/35 rounded-lg text-[10px] font-bold text-emerald-300"
                          >
                            <Mail className="w-3 h-3" />
                            <span>Mail</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyDraft(d)}
                            aria-label={tr.analytics.copyDraftAria}
                            className="p-1.5 text-gray-400 hover:text-cyan-400"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={tr.analytics.deleteDraftAria}
                            onClick={() =>
                              setUser(prev => ({
                                ...prev,
                                supportDrafts: (prev.supportDrafts ?? []).filter(item => item.id !== d.id),
                              }))
                            }
                            className="p-1.5 text-gray-400 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs font-bold text-white break-words">{d.subject}</p>
                      {d.note && <p className="text-[11px] text-gray-300 break-words">{d.note}</p>}
                      <p className="text-[9px] text-gray-500">{d.updatedAt}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>

          {/* Offline & Privacy Card */}
          <GlassCard className="p-4 border-white/10 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 glass rounded-xl text-emerald-400 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-black tracking-wide text-white">{tr.analytics.offlinePrivacyTitle}</h4>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">{tr.analytics.offlinePrivacyP1}</p>
            <p className="text-[11px] text-gray-400 leading-relaxed">{tr.analytics.offlinePrivacyP2}</p>
          </GlassCard>

          {/* Reset Student Progress */}
          <GlassCard className="p-4 border-red-500/20 bg-red-500/5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 glass rounded-xl text-red-400 bg-red-500/10 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-black tracking-wide text-red-300">{tr.analytics.resetTitle}</span>
                  <p className="text-[10px] text-gray-400">{tr.analytics.resetSub}</p>
                </div>
              </div>
              {!confirmReset && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="px-4 py-2 bg-red-500/15 text-red-300 text-[10px] font-black tracking-wide rounded-xl border border-red-500/30 hover:bg-red-500/25 transition-all shrink-0"
                >
                  {tr.common.reset}
                </motion.button>
              )}
            </div>

            {confirmReset && (
              <div className="pt-3 border-t border-red-500/20 space-y-3">
                <div className="flex items-start gap-2 text-xs text-red-200">
                  <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{tr.analytics.resetWarning}</span>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-4 py-2 glass rounded-xl text-xs font-bold text-gray-300"
                  >
                    {tr.common.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="px-4 py-2 bg-red-500 text-white rounded-xl text-xs font-black tracking-wide"
                  >
                    {tr.analytics.confirmResetBtn}
                  </button>
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* SECTION 3: LEADERBOARD & COMMUNITY STATISTICS (PRIVACY-FIRST / OFFLINE HONEST) */}
      {section === 'community' && (
        <div className="space-y-6">
          {/* Privacy & Consent Controls */}
          <GlassCard className="p-4 border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2.5 glass rounded-xl text-cyan-400 shrink-0">
                  {leaderboardOptIn ? <Award className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-black tracking-wide text-white">
                    {tr.analytics.leaderboardConsentTitle}
                  </h3>
                  <p className="text-[10px] text-gray-400">
                    {leaderboardOptIn ? tr.analytics.optedInSub : tr.analytics.optedOutSub}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={leaderboardOptIn}
                onClick={handleToggleLeaderboardConsent}
                className={cn(
                  'px-3.5 py-2 rounded-xl text-[10px] font-black tracking-wide border transition-all shrink-0',
                  leaderboardOptIn
                    ? 'bg-cyan-400/15 border-cyan-400/40 text-cyan-300'
                    : 'bg-white/5 border-white/15 text-gray-300'
                )}
              >
                {leaderboardOptIn ? tr.analytics.optedInBtn : tr.analytics.optedOutBtn}
              </button>
            </div>

            <form onSubmit={handleSaveLeaderboardAlias} className="space-y-2.5 pt-2 border-t border-white/10">
              <label className="text-[10px] font-bold text-gray-400 block">{tr.analytics.aliasLabel}</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder={tr.analytics.aliasPlaceholder}
                  value={leaderboardAlias}
                  onChange={e => setLeaderboardAlias(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={{ fontSize: '16px' }}
                  className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 glass border border-cyan-400/30 rounded-xl text-xs font-bold text-cyan-300 shrink-0 min-h-[44px]"
                >
                  {tr.analytics.saveAliasBtn}
                </button>
              </div>
            </form>
          </GlassCard>

          {/* Your Verified Local Standing */}
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 glass rounded-xl text-amber-400 shrink-0">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-black tracking-wide text-white">{tr.analytics.yourStandingTitle}</h4>
                <p className="text-[10px] text-gray-400">{tr.analytics.yourStandingSub}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-[11px]">
              <div className="glass rounded-xl p-3 flex justify-between items-center gap-2">
                <span className="text-gray-400 truncate">{tr.analytics.totalXp}</span>
                <span className="font-bold text-cyan-300 shrink-0">{user.xp}</span>
              </div>
              <div className="glass rounded-xl p-3 flex justify-between items-center gap-2">
                <span className="text-gray-400 truncate">{tr.analytics.levelLabel}</span>
                <span className="font-bold text-white shrink-0">{stats.level}</span>
              </div>
              <div className="glass rounded-xl p-3 flex justify-between items-center gap-2">
                <span className="text-gray-400 truncate">{tr.analytics.studyHours}</span>
                <span className="font-bold text-white shrink-0">
                  {studyHours}
                  {tr.common.hoursShort}
                </span>
              </div>
              <div className="glass rounded-xl p-3 flex justify-between items-center gap-2">
                <span className="text-gray-400 truncate">{tr.analytics.dayStreakLabel}</span>
                <span className="font-bold text-orange-300 shrink-0">
                  {user.streak}
                  {tr.common.daysShort}
                </span>
              </div>
            </div>
          </GlassCard>

          {/* Honest Live Community & Leaderboard Status */}
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 glass rounded-xl text-purple-400 shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-black tracking-wide text-white truncate">
                    {tr.analytics.communityStatsTitle}
                  </h4>
                  <p className="text-[10px] text-gray-400">{tr.analytics.offlineModeSub}</p>
                </div>
              </div>
              <span className="text-[9px] font-black px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 shrink-0">
                {tr.analytics.noBackendBadge}
              </span>
            </div>

            <div className="glass rounded-2xl p-4 border border-white/5 space-y-2 text-center">
              <p className="text-xs font-bold text-white">{tr.analytics.noLiveRankingsTitle}</p>
              <p className="text-[11px] text-gray-400 leading-relaxed">{tr.analytics.noLiveRankingsBody}</p>
            </div>
          </GlassCard>

          {/* Privacy & Authorization Guarantees */}
          <GlassCard className="p-4 border-emerald-500/15 bg-emerald-500/5 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <h4 className="text-xs font-black tracking-wide text-emerald-200">{tr.analytics.privacyRulesTitle}</h4>
            </div>
            <ul className="text-[11px] text-gray-300 space-y-1.5 leading-relaxed list-disc pl-4">
              <li>{tr.analytics.privacyRule1}</li>
              <li>{tr.analytics.privacyRule2}</li>
              <li>{tr.analytics.privacyRule3}</li>
            </ul>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
