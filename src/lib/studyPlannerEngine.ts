import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import {
  AdminStudyTask,
  ExamPlanItem,
  ExamPrepPlan,
  RecommendedWeekDay,
  ScheduledTaskPlacement,
  StudentStudyPlannerState,
  StudyTaskPriority,
} from '@/types';

const DAY_INDEX_TO_WEEKDAY: RecommendedWeekDay[] = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
];

const DEFAULT_SLOT_TIMES = ['16:30', '17:30', '19:00', '20:00', '08:00', '10:00'];

const PRIORITY_RANK: Record<StudyTaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export interface WeeklyPlanItem {
  task: AdminStudyTask;
  date: string; // YYYY-MM-DD
  preferredTime: string;
  order: number;
  completed: boolean;
  completedAt?: string;
  isOverDailyLimit?: boolean;
}

export interface WeeklyPlanDay {
  date: string; // YYYY-MM-DD
  weekday: RecommendedWeekDay;
  items: WeeklyPlanItem[];
  plannedMinutes: number;
  completedMinutes: number;
  isOverCapacity: boolean;
}

export interface WeeklyStudyPlanResult {
  days: WeeklyPlanDay[];
  todayItems: WeeklyPlanItem[];
  missedItems: WeeklyPlanItem[];
  totalTasks: number;
  completedTasks: number;
  totalMinutes: number;
  completedMinutes: number;
  progressPercent: number;
}

export function getWeekDates(todayKey: string, length: number = 7): { date: string; weekday: RecommendedWeekDay }[] {
  const base = parseISO(todayKey);
  const safeBase = Number.isNaN(base.getTime()) ? new Date() : base;
  return Array.from({ length }, (_, idx) => {
    const d = addDays(safeBase, idx);
    return {
      date: format(d, 'yyyy-MM-dd'),
      weekday: DAY_INDEX_TO_WEEKDAY[d.getDay()],
    };
  });
}

export function getWeekdayKey(dateKey: string): RecommendedWeekDay {
  const parsed = parseISO(dateKey);
  if (Number.isNaN(parsed.getTime())) return 'any';
  return DAY_INDEX_TO_WEEKDAY[parsed.getDay()];
}

export function buildWeeklyStudyPlan(
  publishedTasks: AdminStudyTask[],
  plannerState: StudentStudyPlannerState | undefined,
  todayKey: string
): WeeklyStudyPlanResult {
  const dailyAvailableMinutes = Math.max(15, plannerState?.dailyAvailableMinutes ?? 90);
  const placements = plannerState?.placements ?? {};
  const completedMap = plannerState?.completedTasks ?? {};

  const publishedOnly = publishedTasks.filter(t => t.published === true);
  const weekWindow = getWeekDates(todayKey, 7);
  const weekDateSet = new Set(weekWindow.map(w => w.date));

  const dayBuckets: Record<string, WeeklyPlanItem[]> = {};
  const dayMinutes: Record<string, number> = {};
  for (const w of weekWindow) {
    dayBuckets[w.date] = [];
    dayMinutes[w.date] = 0;
  }

  const missedItems: WeeklyPlanItem[] = [];
  const unplacedTasks: AdminStudyTask[] = [];

  // 1. Place student-customized placements first
  for (const task of publishedOnly) {
    const custom = placements[task.id];
    const doneEntry = completedMap[task.id];
    const isCompleted = Boolean(doneEntry);

    if (custom) {
      if (custom.date < todayKey && !isCompleted) {
        missedItems.push({
          task,
          date: custom.date,
          preferredTime: custom.preferredTime || DEFAULT_SLOT_TIMES[0],
          order: custom.order ?? 0,
          completed: false,
        });
        continue;
      }

      if (weekDateSet.has(custom.date)) {
        const nextMinutes = dayMinutes[custom.date] + task.estimatedMinutes;
        dayMinutes[custom.date] = nextMinutes;
        dayBuckets[custom.date].push({
          task,
          date: custom.date,
          preferredTime: custom.preferredTime || DEFAULT_SLOT_TIMES[dayBuckets[custom.date].length % DEFAULT_SLOT_TIMES.length],
          order: custom.order ?? dayBuckets[custom.date].length,
          completed: isCompleted,
          completedAt: doneEntry?.completedAt,
          isOverDailyLimit: nextMinutes > dailyAvailableMinutes,
        });
        continue;
      }
      // If customized beyond the 7-day window or completed in past, skip putting into current 7-day unplaced list
      if (custom.date > weekWindow[weekWindow.length - 1].date || isCompleted) {
        continue;
      }
    }

    unplacedTasks.push(task);
  }

  // 2. Sort remaining tasks by date preference & priority
  const sortedRemaining = [...unplacedTasks].sort((a, b) => {
    const aHasDateInWeek = a.recommendedDate && weekDateSet.has(a.recommendedDate) ? 0 : 1;
    const bHasDateInWeek = b.recommendedDate && weekDateSet.has(b.recommendedDate) ? 0 : 1;
    if (aHasDateInWeek !== bHasDateInWeek) return aHasDateInWeek - bHasDateInWeek;

    const pa = a.priority ? PRIORITY_RANK[a.priority] : 1;
    const pb = b.priority ? PRIORITY_RANK[b.priority] : 1;
    if (pa !== pb) return pa - pb;

    return a.createdAt.localeCompare(b.createdAt);
  });

  // 3. Auto-place unplaced tasks respecting dailyAvailableMinutes
  for (const task of sortedRemaining) {
    const doneEntry = completedMap[task.id];
    const isCompleted = Boolean(doneEntry);

    let preferredIdx = 0;
    if (task.recommendedDate && weekDateSet.has(task.recommendedDate)) {
      preferredIdx = weekWindow.findIndex(w => w.date === task.recommendedDate);
    } else if (task.recommendedDay && task.recommendedDay !== 'any') {
      const idx = weekWindow.findIndex(w => w.weekday === task.recommendedDay);
      if (idx !== -1) preferredIdx = idx;
    }

    // Find a day starting from preferredIdx that fits within dailyAvailableMinutes
    let chosenDate: string | null = null;
    for (let offset = 0; offset < weekWindow.length; offset++) {
      const candidate = weekWindow[(preferredIdx + offset) % weekWindow.length].date;
      if (dayMinutes[candidate] + task.estimatedMinutes <= dailyAvailableMinutes) {
        chosenDate = candidate;
        break;
      }
    }

    // If every day is tight, choose the least loaded day cleanly and mark over-limit
    if (!chosenDate) {
      chosenDate = weekWindow.reduce((best, cur) =>
        dayMinutes[cur.date] < dayMinutes[best.date] ? cur : best
      ).date;
    }

    const nextMinutes = dayMinutes[chosenDate] + task.estimatedMinutes;
    dayMinutes[chosenDate] = nextMinutes;
    const slotIdx = dayBuckets[chosenDate].length;
    dayBuckets[chosenDate].push({
      task,
      date: chosenDate,
      preferredTime: DEFAULT_SLOT_TIMES[slotIdx % DEFAULT_SLOT_TIMES.length],
      order: slotIdx,
      completed: isCompleted,
      completedAt: doneEntry?.completedAt,
      isOverDailyLimit: nextMinutes > dailyAvailableMinutes,
    });
  }

  // 4. Sort items per day & compute summaries
  let totalTasks = 0;
  let completedTasks = 0;
  let totalMinutes = 0;
  let completedMinutes = 0;

  const days: WeeklyPlanDay[] = weekWindow.map(w => {
    const sortedItems = [...dayBuckets[w.date]].sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return a.preferredTime.localeCompare(b.preferredTime);
    });
    const plannedMinutes = sortedItems.reduce((sum, it) => sum + it.task.estimatedMinutes, 0);
    const doneMins = sortedItems.reduce((sum, it) => sum + (it.completed ? it.task.estimatedMinutes : 0), 0);
    const doneCount = sortedItems.filter(it => it.completed).length;

    totalTasks += sortedItems.length;
    completedTasks += doneCount;
    totalMinutes += plannedMinutes;
    completedMinutes += doneMins;

    return {
      date: w.date,
      weekday: w.weekday,
      items: sortedItems,
      plannedMinutes,
      completedMinutes: doneMins,
      isOverCapacity: plannedMinutes > dailyAvailableMinutes,
    };
  });

  const todayItems = days[0]?.items ?? [];
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    days,
    todayItems,
    missedItems,
    totalTasks,
    completedTasks,
    totalMinutes,
    completedMinutes,
    progressPercent,
  };
}

export function rescheduleMissedWeeklyTasks(
  publishedTasks: AdminStudyTask[],
  plannerState: StudentStudyPlannerState | undefined,
  todayKey: string
): { placements: Record<string, ScheduledTaskPlacement>; movedCount: number } {
  const currentPlan = buildWeeklyStudyPlan(publishedTasks, plannerState, todayKey);
  if (currentPlan.missedItems.length === 0) {
    return { placements: plannerState?.placements ?? {}, movedCount: 0 };
  }

  const dailyLimit = Math.max(15, plannerState?.dailyAvailableMinutes ?? 90);
  const nextPlacements: Record<string, ScheduledTaskPlacement> = { ...(plannerState?.placements ?? {}) };
  const dayLoads: Record<string, number> = {};
  const dayCounts: Record<string, number> = {};

  for (const day of currentPlan.days) {
    dayLoads[day.date] = day.plannedMinutes;
    dayCounts[day.date] = day.items.length;
  }

  let movedCount = 0;
  for (const missed of currentPlan.missedItems) {
    let targetDate = currentPlan.days[0]?.date ?? todayKey;
    let foundFit = false;

    for (const day of currentPlan.days) {
      if (dayLoads[day.date] + missed.task.estimatedMinutes <= dailyLimit) {
        targetDate = day.date;
        foundFit = true;
        break;
      }
    }

    if (!foundFit && currentPlan.days.length > 0) {
      targetDate = currentPlan.days.reduce((best, cur) =>
        dayLoads[cur.date] < dayLoads[best.date] ? cur : best
      ).date;
    }

    const order = dayCounts[targetDate] ?? 0;
    dayLoads[targetDate] = (dayLoads[targetDate] ?? 0) + missed.task.estimatedMinutes;
    dayCounts[targetDate] = order + 1;

    nextPlacements[missed.task.id] = {
      taskId: missed.task.id,
      date: targetDate,
      preferredTime: missed.preferredTime || DEFAULT_SLOT_TIMES[order % DEFAULT_SLOT_TIMES.length],
      order,
    };
    movedCount += 1;
  }

  return { placements: nextPlacements, movedCount };
}

export interface ExamScheduleResult {
  plan: ExamPrepPlan;
  isTight: boolean;
  totalRequiredMinutes: number;
  totalCapacityMinutes: number;
}

export function buildExamPrepSchedule(params: {
  title: string;
  examDate: string; // YYYY-MM-DD
  classLevel: string;
  selectedTasks: AdminStudyTask[];
  dailyAvailableMinutes: number;
  todayKey: string;
  existingPlan?: ExamPrepPlan | null;
}): ExamScheduleResult {
  const {
    title,
    examDate,
    classLevel,
    selectedTasks,
    dailyAvailableMinutes,
    todayKey,
    existingPlan,
  } = params;

  const safeDailyMinutes = Math.max(15, Math.min(720, Math.round(dailyAvailableMinutes || 90)));
  const todayDate = parseISO(todayKey);
  const parsedExam = parseISO(examDate);
  const rawDiff =
    !Number.isNaN(todayDate.getTime()) && !Number.isNaN(parsedExam.getTime())
      ? differenceInCalendarDays(parsedExam, todayDate)
      : 7;

  // Use days strictly before exam day when exam is >= 1 day away; if exam is today, schedule today.
  const studyDayCount = Math.max(1, rawDiff >= 1 ? rawDiff : 1);
  const studyDays = Array.from({ length: studyDayCount }, (_, idx) =>
    format(addDays(todayDate, idx), 'yyyy-MM-dd')
  );

  // Preserve completed items from an existing plan if matching sourceTaskId
  const completedSourceIds = new Set<string>();
  const preservedCompletedItems: ExamPlanItem[] = [];
  if (existingPlan && existingPlan.examDate === examDate) {
    const selectedSet = new Set(selectedTasks.map(t => t.id));
    for (const item of existingPlan.items) {
      if (item.completed && selectedSet.has(item.sourceTaskId)) {
        preservedCompletedItems.push(item);
        if (item.kind === 'study') {
          completedSourceIds.add(item.sourceTaskId);
        }
      }
    }
  }

  const dayLoads: Record<string, number> = {};
  const dayCounts: Record<string, number> = {};
  for (const d of studyDays) {
    dayLoads[d] = 0;
    dayCounts[d] = 0;
  }
  for (const item of preservedCompletedItems) {
    if (dayLoads[item.date] !== undefined) {
      dayLoads[item.date] += item.estimatedMinutes;
      dayCounts[item.date] += 1;
    }
  }

  // Sort selected tasks by priority (high -> medium -> low) then shorter/earlier
  const prioritizedTasks = [...selectedTasks]
    .filter(t => t.published === true)
    .sort((a, b) => {
      const pa = a.priority ? PRIORITY_RANK[a.priority] : 1;
      const pb = b.priority ? PRIORITY_RANK[b.priority] : 1;
      if (pa !== pb) return pa - pb;
      return a.createdAt.localeCompare(b.createdAt);
    });

  const studyChunks: Omit<ExamPlanItem, 'date' | 'preferredTime'>[] = [];
  const revisionItems: Omit<ExamPlanItem, 'date' | 'preferredTime'>[] = [];

  const chunkCap = Math.max(15, Math.min(45, safeDailyMinutes));

  for (const task of prioritizedTasks) {
    if (!completedSourceIds.has(task.id)) {
      const numParts = task.estimatedMinutes > chunkCap ? Math.ceil(task.estimatedMinutes / chunkCap) : 1;
      const partMins = Math.max(10, Math.min(safeDailyMinutes, Math.ceil(task.estimatedMinutes / numParts)));

      for (let part = 1; part <= numParts; part++) {
        studyChunks.push({
          id: `exam_study_${task.id}_p${part}_${Date.now().toString(36)}`,
          sourceTaskId: task.id,
          subject: task.subject,
          topic: task.topic,
          title: task.title,
          instructions: task.instructions,
          targetAmount: task.targetAmount,
          steps: task.steps,
          estimatedMinutes: partMins,
          kind: 'study',
          partIndex: numParts > 1 ? part : undefined,
          totalParts: numParts > 1 ? numParts : undefined,
          priority: task.priority,
          completed: false,
          xpAwarded: false,
        });
      }
    }

    // Check if revision was already preserved for this task
    const hasPreservedRevision = preservedCompletedItems.some(
      it => it.sourceTaskId === task.id && it.kind === 'revision'
    );
    if (!hasPreservedRevision) {
      const revMins = Math.min(safeDailyMinutes, Math.min(25, Math.max(15, Math.round(task.estimatedMinutes * 0.35))));
      revisionItems.push({
        id: `exam_rev_${task.id}_${Date.now().toString(36)}`,
        sourceTaskId: task.id,
        subject: task.subject,
        topic: task.topic,
        title: task.title,
        instructions: task.instructions,
        targetAmount: task.targetAmount,
        steps: task.steps,
        estimatedMinutes: revMins,
        kind: 'revision',
        priority: task.priority,
        completed: false,
        xpAwarded: false,
      });
    }
  }

  // Reserve revision window at the end when >= 3 days exist
  const revisionDaysCount = studyDays.length >= 4 ? Math.min(3, Math.max(1, Math.floor(studyDays.length * 0.25))) : studyDays.length >= 2 ? 1 : 0;
  const studyWindowDays = revisionDaysCount > 0 ? studyDays.slice(0, studyDays.length - revisionDaysCount) : studyDays;
  const revisionWindowDays = revisionDaysCount > 0 ? studyDays.slice(studyDays.length - revisionDaysCount) : studyDays;

  const placedItems: ExamPlanItem[] = [...preservedCompletedItems];

  const placeItemIntoDays = (
    item: Omit<ExamPlanItem, 'date' | 'preferredTime'>,
    preferredDays: string[],
    fallbackDays: string[]
  ) => {
    let targetDate: string | null = null;
    for (const d of preferredDays) {
      if (dayLoads[d] + item.estimatedMinutes <= safeDailyMinutes) {
        targetDate = d;
        break;
      }
    }
    if (!targetDate) {
      for (const d of fallbackDays) {
        if (dayLoads[d] + item.estimatedMinutes <= safeDailyMinutes) {
          targetDate = d;
          break;
        }
      }
    }
    if (!targetDate) {
      // Pick least-loaded day in fallbackDays
      targetDate = fallbackDays.reduce((best, cur) => (dayLoads[cur] < dayLoads[best] ? cur : best));
    }

    const idx = dayCounts[targetDate] ?? 0;
    dayLoads[targetDate] = (dayLoads[targetDate] ?? 0) + item.estimatedMinutes;
    dayCounts[targetDate] = idx + 1;

    placedItems.push({
      ...item,
      date: targetDate,
      preferredTime: DEFAULT_SLOT_TIMES[idx % DEFAULT_SLOT_TIMES.length],
    });
  };

  for (const chunk of studyChunks) {
    placeItemIntoDays(chunk, studyWindowDays, studyDays);
  }
  for (const rev of revisionItems) {
    placeItemIntoDays(rev, revisionWindowDays, studyDays);
  }

  placedItems.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.kind !== b.kind) return a.kind === 'study' ? -1 : 1;
    return (a.preferredTime || '').localeCompare(b.preferredTime || '');
  });

  const totalRequiredMinutes = placedItems
    .filter(i => !i.completed)
    .reduce((sum, i) => sum + i.estimatedMinutes, 0);
  const totalCapacityMinutes = studyDays.length * safeDailyMinutes;
  const isTight = totalRequiredMinutes > totalCapacityMinutes || Object.values(dayLoads).some(m => m > safeDailyMinutes);

  const nowIso = new Date().toISOString();
  const plan: ExamPrepPlan = {
    id: existingPlan?.id || `exam_${Date.now()}`,
    title: title.trim() || 'Exam Preparation',
    examDate,
    classLevel,
    selectedTaskIds: prioritizedTasks.map(t => t.id),
    dailyAvailableMinutes: safeDailyMinutes,
    items: placedItems,
    createdAt: existingPlan?.createdAt || nowIso,
    updatedAt: nowIso,
  };

  return {
    plan,
    isTight,
    totalRequiredMinutes,
    totalCapacityMinutes,
  };
}

export function rescheduleMissedExamItems(
  plan: ExamPrepPlan,
  todayKey: string
): { plan: ExamPrepPlan; movedCount: number } {
  const missed = plan.items.filter(it => !it.completed && it.date < todayKey);
  if (missed.length === 0) {
    return { plan, movedCount: 0 };
  }

  const todayDate = parseISO(todayKey);
  const examDateObj = parseISO(plan.examDate);
  const diff =
    !Number.isNaN(todayDate.getTime()) && !Number.isNaN(examDateObj.getTime())
      ? differenceInCalendarDays(examDateObj, todayDate)
      : 1;
  const studyDayCount = Math.max(1, diff >= 1 ? diff : 1);
  const availableDays = Array.from({ length: studyDayCount }, (_, idx) =>
    format(addDays(todayDate, idx), 'yyyy-MM-dd')
  );

  const dayLoads: Record<string, number> = {};
  const dayCounts: Record<string, number> = {};
  for (const d of availableDays) {
    dayLoads[d] = 0;
    dayCounts[d] = 0;
  }

  for (const item of plan.items) {
    if (item.date >= todayKey && dayLoads[item.date] !== undefined) {
      dayLoads[item.date] += item.estimatedMinutes;
      dayCounts[item.date] += 1;
    }
  }

  const missedIdSet = new Set(missed.map(m => m.id));
  const dailyLimit = Math.max(15, plan.dailyAvailableMinutes || 90);

  const updatedItems = plan.items.map(item => {
    if (!missedIdSet.has(item.id)) return item;

    let targetDate = availableDays.find(d => dayLoads[d] + item.estimatedMinutes <= dailyLimit);
    if (!targetDate) {
      targetDate = availableDays.reduce((best, cur) => (dayLoads[cur] < dayLoads[best] ? cur : best));
    }

    const idx = dayCounts[targetDate] ?? 0;
    dayLoads[targetDate] = (dayLoads[targetDate] ?? 0) + item.estimatedMinutes;
    dayCounts[targetDate] = idx + 1;

    return {
      ...item,
      date: targetDate,
      preferredTime: item.preferredTime || DEFAULT_SLOT_TIMES[idx % DEFAULT_SLOT_TIMES.length],
    };
  });

  updatedItems.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.preferredTime || '').localeCompare(b.preferredTime || '');
  });

  return {
    plan: {
      ...plan,
      items: updatedItems,
      updatedAt: new Date().toISOString(),
    },
    movedCount: missed.length,
  };
}

export interface ExamPlanStats {
  totalItems: number;
  completedItems: number;
  remainingItems: number;
  totalMinutes: number;
  completedMinutes: number;
  remainingMinutes: number;
  todayItems: ExamPlanItem[];
  missedItems: ExamPlanItem[];
  daysLeft: number;
  status: 'completed' | 'missed_recovery' | 'tight' | 'on_track';
}

export function computeExamPlanStats(plan: ExamPrepPlan, todayKey: string): ExamPlanStats {
  const totalItems = plan.items.length;
  const completedItems = plan.items.filter(i => i.completed).length;
  const remainingItems = totalItems - completedItems;
  const totalMinutes = plan.items.reduce((sum, i) => sum + i.estimatedMinutes, 0);
  const completedMinutes = plan.items.reduce((sum, i) => sum + (i.completed ? i.estimatedMinutes : 0), 0);
  const remainingMinutes = Math.max(0, totalMinutes - completedMinutes);
  const todayItems = plan.items.filter(i => i.date === todayKey);
  const missedItems = plan.items.filter(i => !i.completed && i.date < todayKey);

  const t = parseISO(todayKey);
  const e = parseISO(plan.examDate);
  const daysLeft =
    !Number.isNaN(t.getTime()) && !Number.isNaN(e.getTime())
      ? Math.max(0, differenceInCalendarDays(e, t))
      : 0;

  const capacityRemaining = Math.max(1, daysLeft || 1) * Math.max(15, plan.dailyAvailableMinutes);

  let status: ExamPlanStats['status'] = 'on_track';
  if (totalItems > 0 && remainingItems === 0) {
    status = 'completed';
  } else if (missedItems.length > 0) {
    status = 'missed_recovery';
  } else if (remainingMinutes > capacityRemaining) {
    status = 'tight';
  }

  return {
    totalItems,
    completedItems,
    remainingItems,
    totalMinutes,
    completedMinutes,
    remainingMinutes,
    todayItems,
    missedItems,
    daysLeft,
    status,
  };
}
