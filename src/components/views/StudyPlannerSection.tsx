import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  ListChecks,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { STUDENT_GRADES } from '@/constants';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard } from '@/components/ui/GlassComponents';
import { getLocalDateKey } from '@/lib/gamification';
import {
  fetchPublishedStudyTasks,
  PublishedTasksFetchResult,
} from '@/lib/studyTasksBackend';
import {
  buildExamPrepSchedule,
  buildWeeklyStudyPlan,
  computeExamPlanStats,
  getWeekDates,
  rescheduleMissedExamItems,
  rescheduleMissedWeeklyTasks,
  WeeklyPlanDay,
  WeeklyPlanItem,
} from '@/lib/studyPlannerEngine';
import {
  ActiveFocusMission,
  AdminStudyTask,
  ExamPlanItem,
  ScheduledTaskPlacement,
  StudentStudyPlannerState,
  UserState,
} from '@/types';

type PlannerSubTab = 'today' | 'weekly' | 'exam';

const DAILY_TIME_PRESETS = [45, 60, 90, 120, 180];

const mobileInputStyle: React.CSSProperties = {
  fontSize: '16px',
};

function ensurePlannerState(state?: StudentStudyPlannerState): StudentStudyPlannerState {
  return {
    dailyAvailableMinutes: state?.dailyAvailableMinutes ?? 90,
    placements: state?.placements ?? {},
    completedTasks: state?.completedTasks ?? {},
    xpAwardedTaskIds: state?.xpAwardedTaskIds ?? [],
    examPlan: state?.examPlan ?? null,
    lastPlannerDailyBonusDate: state?.lastPlannerDailyBonusDate,
  };
}

export const StudyPlannerSection = ({
  user,
  setUser,
  addXp,
  notify,
  setIsKeyboardVisible,
  initialTab = 'today',
  onStartMissionFocus,
}: {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible?: (visible: boolean) => void;
  initialTab?: PlannerSubTab;
  onStartMissionFocus?: (mission: ActiveFocusMission) => void;
}) => {
  const { tr, formatMsg } = useLanguage();
  const todayKey = getLocalDateKey();

  const [subTab, setSubTab] = useState<PlannerSubTab>(initialTab);
  const selectedClass = user.profile?.grade || STUDENT_GRADES[3] || 'SSC (Class 9-10)';
  const plannerState = ensurePlannerState(user.studyPlanner);

  const [publishedTasks, setPublishedTasks] = useState<AdminStudyTask[]>([]);
  const [taskSource, setTaskSource] = useState<PublishedTasksFetchResult['source']>('firebase');
  const [loadingTasks, setLoadingTasks] = useState(false);

  const [customMinutesInput, setCustomMinutesInput] = useState('');

  // Exam planner form state
  const existingExam = plannerState.examPlan;
  const [examTitle, setExamTitle] = useState(existingExam?.title ?? '');
  const [examDate, setExamDate] = useState(existingExam?.examDate ?? '');
  const [selectedExamTaskIds, setSelectedExamTaskIds] = useState<string[]>(
    existingExam?.selectedTaskIds ?? []
  );
  const [confirmClearExam, setConfirmClearExam] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const res = await fetchPublishedStudyTasks(selectedClass);
      setPublishedTasks(res.tasks);
      setTaskSource(res.source);
    } finally {
      setLoadingTasks(false);
    }
  }, [selectedClass]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  // Keep selectedExamTaskIds defaulted cleanly when tasks load and user has no saved plan yet
  useEffect(() => {
    if (!existingExam && publishedTasks.length > 0 && selectedExamTaskIds.length === 0) {
      setSelectedExamTaskIds(publishedTasks.map(t => t.id));
    }
  }, [publishedTasks, existingExam, selectedExamTaskIds.length]);

  const weekDates = useMemo(() => getWeekDates(todayKey, 7), [todayKey]);

  const weeklyPlan = useMemo(
    () => buildWeeklyStudyPlan(publishedTasks, plannerState, todayKey),
    [publishedTasks, plannerState, todayKey]
  );

  const examStats = useMemo(
    () => (plannerState.examPlan ? computeExamPlanStats(plannerState.examPlan, todayKey) : null),
    [plannerState.examPlan, todayKey]
  );

  const updateClassLevel = (nextGrade: string) => {
    setUser(prev => ({
      ...prev,
      profile: {
        displayName: prev.profile?.displayName ?? '',
        board: prev.profile?.board ?? '',
        grade: nextGrade,
        academicYear: prev.profile?.academicYear ?? '',
      },
    }));
  };

  const updateDailyMinutes = (minutes: number) => {
    const safe = Math.min(720, Math.max(15, Math.round(minutes || 90)));
    setUser(prev => ({
      ...prev,
      studyPlanner: {
        ...ensurePlannerState(prev.studyPlanner),
        dailyAvailableMinutes: safe,
      },
    }));
  };

  const toggleWeeklyTaskComplete = (task: AdminStudyTask) => {
    const currentPlanner = ensurePlannerState(user.studyPlanner);
    const existing = currentPlanner.completedTasks[task.id];
    const awardedIds = currentPlanner.xpAwardedTaskIds ?? [];
    const isNowCompleting = !existing;
    const shouldAwardXp = isNowCompleting && !existing?.xpAwarded && !awardedIds.includes(task.id);

    const nextCompletedTasks = { ...currentPlanner.completedTasks };
    if (isNowCompleting) {
      nextCompletedTasks[task.id] = {
        completedAt: new Date().toISOString(),
        xpAwarded: true,
      };
    } else {
      delete nextCompletedTasks[task.id];
    }

    // Check if all today's scheduled tasks (weekly + exam) are now done for daily bonus
    const todayExamPendingAfter = (examStats?.todayItems ?? []).some(it => !it.completed);
    const todayWeeklyDoneAfter = weeklyPlan.todayItems.every(it =>
      it.task.id === task.id ? isNowCompleting : it.completed
    );
    const shouldAwardDailyBonus =
      isNowCompleting &&
      weeklyPlan.todayItems.some(it => it.task.id === task.id) &&
      todayWeeklyDoneAfter &&
      !todayExamPendingAfter &&
      currentPlanner.lastPlannerDailyBonusDate !== todayKey;

    setUser(prev => {
      const p = ensurePlannerState(prev.studyPlanner);
      const prevAwarded = p.xpAwardedTaskIds ?? [];
      const updatedMap = { ...p.completedTasks };
      if (isNowCompleting) {
        updatedMap[task.id] = { completedAt: new Date().toISOString(), xpAwarded: true };
      } else {
        delete updatedMap[task.id];
      }
      const nextAwardedIds =
        isNowCompleting && !prevAwarded.includes(task.id)
          ? [...prevAwarded, task.id]
          : prevAwarded;
      return {
        ...prev,
        studyPlanner: {
          ...p,
          completedTasks: updatedMap,
          xpAwardedTaskIds: nextAwardedIds,
          lastPlannerDailyBonusDate: shouldAwardDailyBonus ? todayKey : p.lastPlannerDailyBonusDate,
        },
      };
    });

    if (shouldAwardXp) {
      addXp(25, `${tr.planner.today.taskCompletedReason}: ${task.title}`, true);
    }
    if (shouldAwardDailyBonus) {
      addXp(15, tr.planner.today.dailyBonusReason, true);
    }
  };

  const toggleExamItemComplete = (item: ExamPlanItem) => {
    const currentPlanner = ensurePlannerState(user.studyPlanner);
    if (!currentPlanner.examPlan) return;

    const isNowCompleting = !item.completed;
    const shouldAwardXp = isNowCompleting && !item.xpAwarded;

    setUser(prev => {
      const p = ensurePlannerState(prev.studyPlanner);
      if (!p.examPlan) return prev;
      const updatedItems = p.examPlan.items.map(it =>
        it.id === item.id
          ? {
              ...it,
              completed: isNowCompleting,
              completedAt: isNowCompleting ? new Date().toISOString() : undefined,
              xpAwarded: it.xpAwarded || isNowCompleting,
            }
          : it
      );
      return {
        ...prev,
        studyPlanner: {
          ...p,
          examPlan: {
            ...p.examPlan,
            items: updatedItems,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });

    if (shouldAwardXp) {
      addXp(20, `${tr.planner.exam.examTaskDoneReason}: ${item.title}`, true);
    }
  };

  const handleUpdatePlacement = (
    dayItems: WeeklyPlanItem[],
    taskId: string,
    patch: Partial<ScheduledTaskPlacement>
  ) => {
    setUser(prev => {
      const p = ensurePlannerState(prev.studyPlanner);
      const nextPlacements: Record<string, ScheduledTaskPlacement> = { ...p.placements };
      const existing = nextPlacements[taskId] ?? {
        taskId,
        date: dayItems.find(i => i.task.id === taskId)?.date ?? todayKey,
        preferredTime: dayItems.find(i => i.task.id === taskId)?.preferredTime ?? '16:30',
        order: dayItems.find(i => i.task.id === taskId)?.order ?? 0,
      };
      nextPlacements[taskId] = {
        ...existing,
        ...patch,
      };
      return {
        ...prev,
        studyPlanner: {
          ...p,
          placements: nextPlacements,
        },
      };
    });
    notify(tr.planner.weekly.placedUpdatedToast, 'info');
  };

  const handleMoveInDay = (day: WeeklyPlanDay, index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= day.items.length) return;

    const reordered = [...day.items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setUser(prev => {
      const p = ensurePlannerState(prev.studyPlanner);
      const nextPlacements = { ...p.placements };
      reordered.forEach((item, idx) => {
        nextPlacements[item.task.id] = {
          taskId: item.task.id,
          date: day.date,
          preferredTime: nextPlacements[item.task.id]?.preferredTime ?? item.preferredTime,
          order: idx,
        };
      });
      return {
        ...prev,
        studyPlanner: {
          ...p,
          placements: nextPlacements,
        },
      };
    });
  };

  const handleRescheduleMissedWeekly = () => {
    const res = rescheduleMissedWeeklyTasks(publishedTasks, plannerState, todayKey);
    if (res.movedCount === 0) return;
    setUser(prev => ({
      ...prev,
      studyPlanner: {
        ...ensurePlannerState(prev.studyPlanner),
        placements: res.placements,
      },
    }));
    notify(formatMsg(tr.planner.today.rescheduledToast, { count: res.movedCount }), 'success');
  };

  const handleRescheduleMissedExam = () => {
    if (!plannerState.examPlan) return;
    const res = rescheduleMissedExamItems(plannerState.examPlan, todayKey);
    if (res.movedCount === 0) return;
    setUser(prev => ({
      ...prev,
      studyPlanner: {
        ...ensurePlannerState(prev.studyPlanner),
        examPlan: res.plan,
      },
    }));
    notify(formatMsg(tr.planner.exam.examRescheduledToast, { count: res.movedCount }), 'success');
  };

  const handleGenerateExamPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examDate) {
      notify(tr.planner.exam.errMissingDate, 'info');
      return;
    }
    if (examDate < todayKey) {
      notify(tr.planner.exam.errPastDate, 'info');
      return;
    }
    const chosenTasks = publishedTasks.filter(t => selectedExamTaskIds.includes(t.id));
    if (chosenTasks.length === 0) {
      notify(tr.planner.exam.errNoTopics, 'info');
      return;
    }

    const result = buildExamPrepSchedule({
      title: examTitle.trim() || tr.planner.exam.title,
      examDate,
      classLevel: selectedClass,
      selectedTasks: chosenTasks,
      dailyAvailableMinutes: plannerState.dailyAvailableMinutes,
      todayKey,
      existingPlan: plannerState.examPlan,
    });

    setUser(prev => ({
      ...prev,
      studyPlanner: {
        ...ensurePlannerState(prev.studyPlanner),
        examPlan: result.plan,
      },
    }));
    setIsKeyboardVisible?.(false);
    notify(tr.planner.exam.planGeneratedToast, 'success');
  };

  const handleClearExamPlan = () => {
    setUser(prev => ({
      ...prev,
      studyPlanner: {
        ...ensurePlannerState(prev.studyPlanner),
        examPlan: null,
      },
    }));
    setConfirmClearExam(false);
    notify(tr.planner.exam.planClearedToast, 'info');
  };

  const todayPlannedMinutes = useMemo(() => {
    const weeklyMins = weeklyPlan.todayItems.reduce((s, it) => s + it.task.estimatedMinutes, 0);
    const examMins = (examStats?.todayItems ?? []).reduce((s, it) => s + it.estimatedMinutes, 0);
    return weeklyMins + examMins;
  }, [weeklyPlan.todayItems, examStats]);

  const renderStructuredTaskCard = (
    item: WeeklyPlanItem,
    options?: {
      day?: WeeklyPlanDay;
      indexInDay?: number;
      showScheduleControls?: boolean;
    }
  ) => {
    const { task, date, preferredTime, completed } = item;
    const weekday = weekDates.find(w => w.date === date)?.weekday ?? task.recommendedDay;

    return (
      <GlassCard
        key={`${date}_${task.id}`}
        className={cn(
          'p-3.5 border transition-all space-y-2.5',
          completed ? 'border-emerald-400/35 bg-emerald-500/[0.05]' : 'border-white/10'
        )}
      >
        <div className="flex items-start justify-between gap-2.5">
          <button
            type="button"
            onClick={() => toggleWeeklyTaskComplete(task)}
            className={cn(
              'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all mt-0.5',
              completed
                ? 'bg-emerald-500 text-white border border-emerald-400 shadow-sm'
                : 'border-2 border-white/30 bg-white/5 hover:border-cyan-400'
            )}
            aria-label={completed ? tr.planner.today.completedBadge : tr.planner.today.markDoneBtn}
          >
            {completed && <Check className="w-4 h-4 stroke-[3]" />}
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-black text-cyan-300">{task.subject}</span>
              {task.priority && (
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded text-[9px] font-bold border',
                    task.priority === 'high'
                      ? 'bg-rose-500/15 border-rose-400/30 text-rose-200'
                      : task.priority === 'medium'
                      ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                      : 'bg-white/10 border-white/15 text-gray-300'
                  )}
                >
                  {tr.planner.priorities[task.priority]}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-300 bg-white/5 px-1.5 py-0.5 rounded">
                <Clock className="w-2.5 h-2.5 text-cyan-400" />
                {task.estimatedMinutes} {tr.planner.cardLabels.minutesUnit}
              </span>
            </div>

            <h4 className={cn('text-xs font-black break-words', completed ? 'text-emerald-200 line-through' : 'text-white')}>
              {task.title}
            </h4>
          </div>

          {!completed && onStartMissionFocus && (
            <button
              type="button"
              onClick={() =>
                onStartMissionFocus({
                  taskId: task.id,
                  kind: 'weekly_task',
                  title: task.title,
                  subject: task.subject,
                  topic: task.topic,
                  targetAmount: task.targetAmount,
                  instructions: task.instructions,
                  steps: task.steps,
                  estimatedMinutes: task.estimatedMinutes,
                })
              }
              className="px-2.5 py-1.5 rounded-xl bg-cyan-400/15 border border-cyan-400/35 text-cyan-200 hover:bg-cyan-400/25 text-[10px] font-black inline-flex items-center gap-1 shrink-0 min-h-[36px] transition-colors"
            >
              <Play className="w-3 h-3 shrink-0 fill-current" />
              <span>{tr.planner.focusMission.startFocusBtn}</span>
            </button>
          )}
        </div>

        {/* 4 Clear Guided Elements: কখন পড়বে, কী পড়বে, কতটুকু পড়বে, কীভাবে শেষ করবে */}
        <div className="grid grid-cols-1 gap-1.5 text-[11px] bg-white/[0.03] rounded-xl p-2.5 border border-white/5">
          <p className="text-gray-200">
            <span className="font-bold text-cyan-300">{tr.planner.cardLabels.whenToStudy}:</span>{' '}
            {tr.planner.weekdays[weekday]} ({date}) • {preferredTime}
          </p>
          <p className="text-gray-200">
            <span className="font-bold text-cyan-300">{tr.planner.cardLabels.whatToStudy}:</span>{' '}
            {task.subject} — {task.topic}
          </p>
          <p className="text-gray-200">
            <span className="font-bold text-cyan-300">{tr.planner.cardLabels.howMuchToStudy}:</span>{' '}
            {task.targetAmount || tr.planner.cardLabels.noTargetAmountFallback}
          </p>
          <div className="text-gray-200 space-y-1">
            <p>
              <span className="font-bold text-cyan-300">{tr.planner.cardLabels.howToComplete}:</span>{' '}
              {task.instructions}
            </p>
            {task.steps && task.steps.length > 0 && (
              <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-gray-300 pl-1">
                {task.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {options?.showScheduleControls && options.day && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <label className="text-[10px] text-gray-400 font-bold">{tr.planner.weekly.moveDayLabel}:</label>
              <select
                value={date}
                onChange={e => handleUpdatePlacement(options.day!.items, task.id, { date: e.target.value })}
                className="bg-slate-900 border border-white/15 rounded-lg px-2 py-1 text-white text-[11px] outline-none"
              >
                {weekDates.map(w => (
                  <option key={w.date} value={w.date} className="bg-slate-900 text-white">
                    {tr.planner.weekdays[w.weekday]} ({w.date.slice(5)})
                  </option>
                ))}
              </select>

              <label className="text-[10px] text-gray-400 font-bold ml-1">{tr.planner.weekly.changeTimeLabel}:</label>
              <input
                type="time"
                value={preferredTime}
                onChange={e =>
                  handleUpdatePlacement(options.day!.items, task.id, { preferredTime: e.target.value })
                }
                className="bg-slate-900 border border-white/15 rounded-lg px-2 py-1 text-white text-[11px] outline-none [color-scheme:dark]"
              />
            </div>

            {typeof options.indexInDay === 'number' && options.day.items.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={options.indexInDay === 0}
                  aria-label={tr.planner.weekly.moveUpAria}
                  onClick={() => handleMoveInDay(options.day!, options.indexInDay!, -1)}
                  className="p-1.5 glass rounded-lg text-gray-300 disabled:opacity-30 border border-white/10"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={options.indexInDay === options.day.items.length - 1}
                  aria-label={tr.planner.weekly.moveDownAria}
                  onClick={() => handleMoveInDay(options.day!, options.indexInDay!, 1)}
                  className="p-1.5 glass rounded-lg text-gray-300 disabled:opacity-30 border border-white/10"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </GlassCard>
    );
  };

  return (
    <div className="space-y-4">
      {/* Core Learning Warrior Banner + Class & Daily Capacity Controls */}
      <GlassCard className="p-4 border-cyan-400/20 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{tr.planner.motto}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/10 text-gray-300 border border-white/10">
                {tr.planner.sourceBadges[taskSource]}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={loadingTasks}
            onClick={() => void loadTasks()}
            className="px-2.5 py-1.5 glass rounded-xl text-[11px] font-bold text-cyan-300 border border-white/10 inline-flex items-center gap-1 shrink-0 min-h-[36px]"
          >
            <RefreshCw className={cn('w-3.5 h-3.5', loadingTasks && 'animate-spin')} />
            <span>{tr.planner.refreshBtn}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
              <span>{tr.planner.classSelectorLabel}</span>
            </label>
            <select
              value={selectedClass}
              onChange={e => updateClassLevel(e.target.value)}
              style={mobileInputStyle}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400"
            >
              {STUDENT_GRADES.map(g => (
                <option key={g} value={g} className="bg-slate-900 text-white">
                  {tr.analytics.grades[g] ?? g}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              <span>{tr.planner.dailyTimeLabel}</span>
            </label>
            <div className="flex gap-1.5">
              <select
                value={DAILY_TIME_PRESETS.includes(plannerState.dailyAvailableMinutes) ? plannerState.dailyAvailableMinutes : 'custom'}
                onChange={e => {
                  if (e.target.value !== 'custom') {
                    updateDailyMinutes(Number(e.target.value));
                  }
                }}
                style={mobileInputStyle}
                className="flex-1 bg-slate-900 border border-white/15 rounded-xl px-2.5 py-2 text-white text-xs outline-none focus:border-cyan-400"
              >
                {DAILY_TIME_PRESETS.map(mins => (
                  <option key={mins} value={mins} className="bg-slate-900 text-white">
                    {formatMsg(tr.planner.dailyMinutesOption, { mins })}
                  </option>
                ))}
                {!DAILY_TIME_PRESETS.includes(plannerState.dailyAvailableMinutes) && (
                  <option value="custom" className="bg-slate-900 text-white">
                    {formatMsg(tr.planner.dailyMinutesOption, { mins: plannerState.dailyAvailableMinutes })}
                  </option>
                )}
              </select>
              <input
                type="number"
                min={15}
                max={480}
                placeholder={tr.planner.customMinutesPlaceholder}
                value={customMinutesInput}
                onChange={e => setCustomMinutesInput(e.target.value)}
                onBlur={() => {
                  setIsKeyboardVisible?.(false);
                  if (customMinutesInput.trim()) {
                    updateDailyMinutes(Number(customMinutesInput));
                    setCustomMinutesInput('');
                  }
                }}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && customMinutesInput.trim()) {
                    e.preventDefault();
                    updateDailyMinutes(Number(customMinutesInput));
                    setCustomMinutesInput('');
                  }
                }}
                style={mobileInputStyle}
                className="w-24 bg-white/5 border border-white/15 rounded-xl px-2.5 py-2 text-white text-xs outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Sub-Tabs: Today / Weekly / Exam */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'today', label: tr.planner.subTabs.today, icon: Target },
            { id: 'weekly', label: tr.planner.subTabs.weekly, icon: Calendar },
            { id: 'exam', label: tr.planner.subTabs.exam, icon: CalendarCheck },
          ] as const
        ).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={cn(
              'flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-xl text-[11px] font-black border min-h-[42px] transition-all',
              subTab === tab.id
                ? 'neon-bg-cyan text-black border-cyan-300'
                : 'glass border-white/10 text-gray-300 hover:text-white'
            )}
          >
            <tab.icon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: আজ কী পড়ব? (TODAY FOCUS) */}
      {subTab === 'today' && (
        <div className="space-y-3.5">
          <GlassCard className="p-4 border-white/10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-white">{tr.planner.today.title}</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{tr.planner.today.subtitle}</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-cyan-400/15 border border-cyan-400/30 text-cyan-200 shrink-0">
                {formatMsg(tr.planner.today.completedCountLine, {
                  done:
                    weeklyPlan.todayItems.filter(i => i.completed).length +
                    (examStats?.todayItems.filter(i => i.completed).length ?? 0),
                  total: weeklyPlan.todayItems.length + (examStats?.todayItems.length ?? 0),
                })}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-gray-300">
                <span>
                  {formatMsg(tr.planner.today.dailyLoadLine, {
                    planned: todayPlannedMinutes,
                    limit: plannerState.dailyAvailableMinutes,
                  })}
                </span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    todayPlannedMinutes > plannerState.dailyAvailableMinutes
                      ? 'bg-amber-400'
                      : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                  )}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((todayPlannedMinutes / Math.max(15, plannerState.dailyAvailableMinutes)) * 100)
                    )}%`,
                  }}
                />
              </div>
              {todayPlannedMinutes > plannerState.dailyAvailableMinutes && (
                <p className="text-[11px] text-amber-300 pt-1">{tr.planner.today.overLimitNotice}</p>
              )}
            </div>
          </GlassCard>

          {/* Friendly Missed Tasks Catch-Up Banner */}
          {weeklyPlan.missedItems.length > 0 && (
            <GlassCard className="p-3.5 border-amber-400/30 bg-amber-500/10 space-y-2.5">
              <div className="flex items-start gap-2">
                <RotateCcw className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-black text-amber-200">
                    {formatMsg(tr.planner.today.missedTitle, { count: weeklyPlan.missedItems.length })}
                  </p>
                  <p className="text-[11px] text-gray-200 leading-relaxed">{tr.planner.today.missedDesc}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRescheduleMissedWeekly}
                className="w-full py-2 px-3 rounded-xl bg-amber-400 text-black font-black text-xs min-h-[38px]"
              >
                {tr.planner.today.rescheduleMissedBtn}
              </button>
            </GlassCard>
          )}

          {/* Today's Recommended Class-wise Tasks */}
          {weeklyPlan.todayItems.length === 0 && (examStats?.todayItems.length ?? 0) === 0 ? (
            <GlassCard className="p-5 border-white/10 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-cyan-400/40 mx-auto" />
              <p className="text-xs font-black text-white">{tr.planner.today.emptyTitle}</p>
              <p className="text-[11px] text-gray-400 leading-relaxed">{tr.planner.today.emptySub}</p>
              {taskSource === 'local_preview' && (
                <p className="text-[10px] text-amber-300/90 pt-1">{tr.planner.today.emptyLocalPreviewHint}</p>
              )}
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {weeklyPlan.todayItems.map(item => renderStructuredTaskCard(item))}

              {(examStats?.todayItems ?? []).map(exItem => (
                <GlassCard
                  key={exItem.id}
                  className={cn(
                    'p-3.5 border space-y-2',
                    exItem.completed ? 'border-emerald-400/35 bg-emerald-500/[0.05]' : 'border-purple-400/25'
                  )}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleExamItemComplete(exItem)}
                      className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                        exItem.completed
                          ? 'bg-emerald-500 text-white border border-emerald-400'
                          : 'border-2 border-white/30 bg-white/5 hover:border-purple-400'
                      )}
                    >
                      {exItem.completed && <Check className="w-4 h-4 stroke-[3]" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-purple-500/20 border border-purple-400/35 text-purple-200">
                          {tr.planner.today.examItemBadge}
                        </span>
                        <span className="text-[10px] font-bold text-cyan-300">{exItem.subject}</span>
                        <span className="text-[10px] text-gray-300">
                          • {exItem.estimatedMinutes} {tr.planner.cardLabels.minutesUnit}
                        </span>
                      </div>
                      <h4 className={cn('text-xs font-black', exItem.completed ? 'text-emerald-200 line-through' : 'text-white')}>
                        {exItem.title}
                        {exItem.partIndex && exItem.totalParts
                          ? ` (${formatMsg(tr.planner.exam.partBadge, { part: exItem.partIndex, total: exItem.totalParts })})`
                          : ''}
                      </h4>
                      <p className="text-[11px] text-gray-300 mt-1">{exItem.instructions}</p>
                    </div>
                    {!exItem.completed && onStartMissionFocus && (
                      <button
                        type="button"
                        onClick={() =>
                          onStartMissionFocus({
                            taskId: exItem.id,
                            kind: 'exam_item',
                            title: exItem.title,
                            subject: exItem.subject,
                            topic: exItem.topic,
                            instructions: exItem.instructions,
                            estimatedMinutes: exItem.estimatedMinutes,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-purple-400/15 border border-purple-400/35 text-purple-200 hover:bg-purple-400/25 text-[10px] font-black inline-flex items-center gap-1 shrink-0 min-h-[36px] transition-colors"
                      >
                        <Play className="w-3 h-3 shrink-0 fill-current" />
                        <span>{tr.planner.focusMission.startFocusBtn}</span>
                      </button>
                    )}
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: 7-DAY WEEKLY STUDY PLAN */}
      {subTab === 'weekly' && (
        <div className="space-y-3.5">
          <GlassCard className="p-4 border-white/10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-white">{tr.planner.weekly.title}</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{tr.planner.weekly.subtitle}</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-black bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 shrink-0">
                {weeklyPlan.progressPercent}%
              </span>
            </div>

            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all"
                style={{ width: `${weeklyPlan.progressPercent}%` }}
              />
            </div>

            <div className="flex flex-wrap justify-between gap-2 text-[11px] text-gray-300">
              <span>
                {formatMsg(tr.planner.weekly.tasksProgressCount, {
                  done: weeklyPlan.completedTasks,
                  total: weeklyPlan.totalTasks,
                })}
              </span>
              <span>
                {formatMsg(tr.planner.weekly.minutesProgressCount, {
                  done: weeklyPlan.completedMinutes,
                  total: weeklyPlan.totalMinutes,
                })}
              </span>
            </div>
          </GlassCard>

          {weeklyPlan.missedItems.length > 0 && (
            <GlassCard className="p-3.5 border-amber-400/30 bg-amber-500/10 space-y-2">
              <p className="text-xs font-black text-amber-200">
                {formatMsg(tr.planner.today.missedTitle, { count: weeklyPlan.missedItems.length })}
              </p>
              <p className="text-[11px] text-gray-200">{tr.planner.today.missedDesc}</p>
              <button
                type="button"
                onClick={handleRescheduleMissedWeekly}
                className="w-full py-2 px-3 rounded-xl bg-amber-400 text-black font-black text-xs min-h-[38px]"
              >
                {tr.planner.today.rescheduleMissedBtn}
              </button>
            </GlassCard>
          )}

          {weeklyPlan.days.map((day, dayIdx) => (
            <div key={day.date} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-white">{tr.planner.weekdays[day.weekday]}</span>
                  <span className="text-[10px] text-gray-400">{day.date}</span>
                  {dayIdx === 0 && (
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                      {tr.planner.weekly.todayTag}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {day.isOverCapacity && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-200">
                      {tr.planner.weekly.overCapacityTag}
                    </span>
                  )}
                  <span className="text-[11px] font-bold text-gray-300">
                    {formatMsg(tr.planner.weekly.dayMinutesLine, {
                      planned: day.plannedMinutes,
                      limit: plannerState.dailyAvailableMinutes,
                    })}
                  </span>
                </div>
              </div>

              {day.items.length === 0 ? (
                <GlassCard className="p-3 border-white/5 text-[11px] text-gray-400 text-center">
                  {tr.planner.weekly.noTasksDay}
                </GlassCard>
              ) : (
                <div className="space-y-2">
                  {day.items.map((item, idx) =>
                    renderStructuredTaskCard(item, {
                      day,
                      indexInDay: idx,
                      showScheduleControls: true,
                    })
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SUB-TAB 3: EXAM DEADLINE PLANNER */}
      {subTab === 'exam' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div>
              <h3 className="text-sm font-black text-white">{tr.planner.exam.title}</h3>
              <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{tr.planner.exam.subtitle}</p>
            </div>

            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-400/25 text-[11px] text-cyan-100 leading-relaxed">
              {tr.planner.exam.honestyDisclaimer}
            </div>

            <form onSubmit={handleGenerateExamPlan} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">
                    {tr.planner.exam.examTitleLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={tr.planner.exam.examTitlePlaceholder}
                    value={examTitle}
                    onChange={e => setExamTitle(e.target.value)}
                    onFocus={() => setIsKeyboardVisible?.(true)}
                    onBlur={() => setIsKeyboardVisible?.(false)}
                    style={mobileInputStyle}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">
                    {tr.planner.exam.examDateLabel}
                  </label>
                  <input
                    type="date"
                    min={todayKey}
                    value={examDate}
                    onChange={e => setExamDate(e.target.value)}
                    style={mobileInputStyle}
                    className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400 [color-scheme:dark]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-gray-300">
                    {formatMsg(tr.planner.exam.selectTopicsTitle, {
                      grade: tr.analytics.grades[selectedClass] ?? selectedClass,
                    })}
                  </span>
                  {publishedTasks.length > 0 && (
                    <div className="flex gap-2 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setSelectedExamTaskIds(publishedTasks.map(t => t.id))}
                        className="text-cyan-300 hover:underline"
                      >
                        {tr.planner.exam.selectAllBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedExamTaskIds([])}
                        className="text-gray-400 hover:underline"
                      >
                        {tr.planner.exam.clearAllBtn}
                      </button>
                    </div>
                  )}
                </div>

                {publishedTasks.length === 0 ? (
                  <p className="text-[11px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-xl p-3">
                    {formatMsg(tr.planner.exam.noPublishedTopicsHint, {
                      grade: tr.analytics.grades[selectedClass] ?? selectedClass,
                    })}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {publishedTasks.map(task => {
                      const checked = selectedExamTaskIds.includes(task.id);
                      return (
                        <label
                          key={task.id}
                          className={cn(
                            'flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-colors',
                            checked
                              ? 'bg-cyan-500/10 border-cyan-400/35'
                              : 'bg-white/[0.02] border-white/10'
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedExamTaskIds(prev =>
                                checked ? prev.filter(id => id !== task.id) : [...prev, task.id]
                              )
                            }
                            className="w-4 h-4 accent-cyan-400 mt-0.5 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white break-words">{task.title}</p>
                            <p className="text-[10px] text-gray-400">
                              {task.subject} • {task.topic} • {task.estimatedMinutes}{' '}
                              {tr.planner.cardLabels.minutesUnit}
                              {task.priority ? ` • ${tr.planner.priorities[task.priority]}` : ''}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={publishedTasks.length === 0}
                className="w-full py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl disabled:opacity-40 min-h-[44px]"
              >
                {plannerState.examPlan ? tr.planner.exam.regenerateBtn : tr.planner.exam.generateBtn}
              </button>
            </form>
          </GlassCard>

          {plannerState.examPlan && examStats && (
            <div className="space-y-3.5">
              <GlassCard className="p-4 border-purple-400/25 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-black text-white truncate">{plannerState.examPlan.title}</h4>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {plannerState.examPlan.examDate} •{' '}
                      {formatMsg(tr.planner.exam.daysLeftLabel, { days: examStats.daysLeft })}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-[10px] font-black border shrink-0',
                      examStats.status === 'completed' || examStats.status === 'on_track'
                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                        : examStats.status === 'tight'
                        ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                        : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
                    )}
                  >
                    {tr.planner.exam.statuses[examStats.status]}
                  </span>
                </div>

                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-400 to-cyan-400 rounded-full transition-all"
                    style={{
                      width: `${
                        examStats.totalItems > 0
                          ? Math.round((examStats.completedItems / examStats.totalItems) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="flex flex-wrap justify-between gap-2 text-[11px] text-gray-300">
                  <span>
                    {formatMsg(tr.planner.exam.completedProgressLabel, {
                      done: examStats.completedItems,
                      total: examStats.totalItems,
                    })}
                  </span>
                  <span>
                    {formatMsg(tr.planner.exam.remainingWorkloadLabel, {
                      items: examStats.remainingItems,
                      mins: examStats.remainingMinutes,
                    })}
                  </span>
                </div>

                {examStats.status === 'tight' && (
                  <p className="text-[11px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-xl p-2.5 leading-relaxed flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{tr.planner.exam.tightAdvice}</span>
                  </p>
                )}

                {examStats.missedItems.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-2">
                    <p className="text-[11px] text-amber-200 leading-relaxed">
                      {formatMsg(tr.planner.exam.missedBanner, { count: examStats.missedItems.length })}
                    </p>
                    <button
                      type="button"
                      onClick={handleRescheduleMissedExam}
                      className="w-full py-2 px-3 rounded-xl bg-amber-400 text-black font-black text-xs min-h-[38px]"
                    >
                      {tr.planner.exam.rescheduleExamMissedBtn}
                    </button>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  {confirmClearExam ? (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-gray-300">{tr.planner.exam.clearPlanConfirm}</span>
                      <button
                        type="button"
                        onClick={handleClearExamPlan}
                        className="px-3 py-1.5 rounded-lg bg-red-500/25 border border-red-400/40 text-[11px] font-bold text-red-200"
                      >
                        {tr.common.confirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearExam(false)}
                        className="px-2.5 py-1.5 glass rounded-lg text-[11px] font-bold text-gray-300"
                      >
                        {tr.common.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearExam(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-red-300 hover:text-red-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{tr.planner.exam.clearPlanBtn}</span>
                    </button>
                  )}
                </div>
              </GlassCard>

              {/* Today's Exam Tasks */}
              <GlassCard className="p-4 border-white/10 space-y-2.5">
                <h4 className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                  <ListChecks className="w-4 h-4" />
                  <span>{tr.planner.exam.todayExamTasksTitle}</span>
                </h4>
                {examStats.todayItems.length === 0 ? (
                  <p className="text-[11px] text-gray-400">{tr.planner.exam.noTodayExamTasks}</p>
                ) : (
                  <div className="space-y-2">
                    {examStats.todayItems.map(item => (
                      <div
                        key={item.id}
                        className={cn(
                          'flex items-start gap-2.5 p-2.5 rounded-xl border',
                          item.completed
                            ? 'bg-emerald-500/10 border-emerald-400/30'
                            : 'bg-white/[0.03] border-white/10'
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => toggleExamItemComplete(item)}
                          className={cn(
                            'w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5',
                            item.completed
                              ? 'bg-emerald-500 text-white'
                              : 'border-2 border-white/30 bg-white/5'
                          )}
                        >
                          {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                'px-1.5 py-0.5 rounded text-[9px] font-bold border',
                                item.kind === 'revision'
                                  ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                                  : 'bg-cyan-500/15 border-cyan-400/30 text-cyan-200'
                              )}
                            >
                              {item.kind === 'revision'
                                ? tr.planner.exam.revisionKindBadge
                                : tr.planner.exam.studyKindBadge}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {item.subject} • {item.estimatedMinutes} {tr.planner.cardLabels.minutesUnit}
                            </span>
                          </div>
                          <p className={cn('text-xs font-bold mt-0.5', item.completed ? 'line-through text-emerald-200' : 'text-white')}>
                            {item.title}
                            {item.partIndex && item.totalParts
                              ? ` (${formatMsg(tr.planner.exam.partBadge, { part: item.partIndex, total: item.totalParts })})`
                              : ''}
                          </p>
                          <p className="text-[11px] text-gray-300 mt-0.5">{item.instructions}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>

              {/* Full Day-by-Day Exam Schedule */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-white px-1">{tr.planner.exam.fullScheduleTitle}</h4>
                {plannerState.examPlan.items.map(item => (
                  <GlassCard
                    key={item.id}
                    className={cn(
                      'p-3 border flex items-start gap-2.5',
                      item.completed ? 'border-emerald-400/30 bg-emerald-500/[0.04]' : 'border-white/10'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExamItemComplete(item)}
                      className={cn(
                        'w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5',
                        item.completed
                          ? 'bg-emerald-500 text-white'
                          : 'border-2 border-white/30 bg-white/5'
                      )}
                    >
                      {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold text-cyan-300">
                          {item.date} • {item.preferredTime || '16:30'}
                        </span>
                        <span
                          className={cn(
                            'px-1.5 py-0.5 rounded text-[9px] font-bold border',
                            item.kind === 'revision'
                              ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                              : 'bg-purple-500/15 border-purple-400/30 text-purple-200'
                          )}
                        >
                          {item.kind === 'revision'
                            ? tr.planner.exam.revisionKindBadge
                            : tr.planner.exam.studyKindBadge}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {item.estimatedMinutes} {tr.planner.cardLabels.minutesUnit}
                        </span>
                      </div>
                      <p className={cn('text-xs font-black', item.completed ? 'line-through text-emerald-200' : 'text-white')}>
                        {item.subject} — {item.title}
                        {item.partIndex && item.totalParts
                          ? ` (${formatMsg(tr.planner.exam.partBadge, { part: item.partIndex, total: item.totalParts })})`
                          : ''}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {item.topic}
                        {item.targetAmount ? ` • ${item.targetAmount}` : ''}
                      </p>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
