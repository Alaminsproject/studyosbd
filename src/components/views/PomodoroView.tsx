import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Timer as TimerIcon,
  Edit3,
  Pause,
  Play,
  RefreshCw,
  Zap,
  Flame,
  Square,
  Droplets,
  Wind,
  Sparkles,
  BookOpen,
  History,
  Bell,
  Eye,
  Activity,
  Footprints,
  Smartphone,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Target,
  ListChecks,
  AlertCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { addSeconds } from 'date-fns';
import { cn } from '@/lib/utils';
import { STUDENT_GRADES } from '@/constants';
import {
  ActiveFocusMission,
  AdminStudyTask,
  DistractionLogEntry,
  DistractionReason,
  FocusPreset,
  PomodoroMode,
  StudySession,
  UserState,
} from '@/types';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { useLanguage } from '@/i18n/LanguageContext';
import { playPomodoroAlarm } from '@/lib/audioAlarm';
import { DAILY_FOCUS_XP_CAP, getLocalDateKey } from '@/lib/gamification';
import { getResolvedCharacterState } from '@/lib/characterSystem';
import { fetchPublishedStudyTasks } from '@/lib/studyTasksBackend';

const MAX_SINGLE_STOPWATCH_XP_MINUTES = 90;

export const PomodoroView = ({
  user,
  setUser,
  addXp,
  recordStudyActivity,
  notify,
  setIsKeyboardVisible,
}: {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  recordStudyActivity: () => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible: (visible: boolean) => void;
}) => {
  const { language, tr, formatMsg } = useLanguage();
  const [timerType, setTimerType] = useState<'pomodoro' | 'stopwatch'>(() =>
    user.activeStopwatch?.isRunning ? 'stopwatch' : 'pomodoro'
  );
  const [isConfiguring, setIsConfiguring] = useState(false);

  // Custom settings modal inputs
  const [studyMinutes, setStudyMinutes] = useState(String(user.pomodoroConfig.studyTime));
  const [breakMinutes, setBreakMinutes] = useState(String(user.pomodoroConfig.breakTime));
  const [longBreakMinutes, setLongBreakMinutes] = useState(
    String(user.pomodoroConfig.longBreakTime ?? 15)
  );
  const [longBreakIntervalInput, setLongBreakIntervalInput] = useState(
    String(user.pomodoroConfig.longBreakInterval ?? 4)
  );

  // Subject tracking for study analytics
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    const candidate = user.activeTimer?.subjectId ?? user.activeStopwatch?.subjectId ?? '';
    return user.subjects.some(s => s.id === candidate) ? candidate : '';
  });

  // Shared tick timestamp for accurate background/inactive tab display
  const [nowMs, setNowMs] = useState(() => Date.now());
  const lastModeRef = useRef<PomodoroMode>(user.activeTimer?.mode ?? 'study');
  const [showBreakSuggestions, setShowBreakSuggestions] = useState(false);
  const [manualShowBreakGuide, setManualShowBreakGuide] = useState(false);
  const [completedBreakHabits, setCompletedBreakHabits] = useState<Record<string, boolean>>({});
  const lastSpacePressRef = useRef(0);

  // Priority 1: Mission-linked Calm Focus state
  const [publishedTasks, setPublishedTasks] = useState<AdminStudyTask[]>([]);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [timerFinishedWithMission, setTimerFinishedWithMission] = useState(false);
  const [showDistractionModal, setShowDistractionModal] = useState(false);
  const [distractionReason, setDistractionReason] = useState<DistractionReason>('phone');
  const [distractionNote, setDistractionNote] = useState('');
  const [showHonestConfirm, setShowHonestConfirm] = useState(false);

  const toggleBreakHabit = (id: string) => {
    setCompletedBreakHabits(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const selectedSubject = user.subjects.find(s => s.id === selectedSubjectId) ?? null;

  // Derived Pomodoro state from persisted UserState
  const activeTimer = user.activeTimer;
  const mode: PomodoroMode = activeTimer?.mode ?? 'study';
  const preset: FocusPreset = activeTimer?.preset ?? 'custom';
  const sessions = activeTimer?.sessions ?? 0;
  const isActive = Boolean(activeTimer?.endTime);
  const activeMission: ActiveFocusMission | null = activeTimer?.mission ?? null;
  const isCalmRunning = timerType === 'pomodoro' && isActive;

  const activeGrade = user.profile?.grade || STUDENT_GRADES[3] || 'SSC (Class 9-10)';
  useEffect(() => {
    let active = true;
    fetchPublishedStudyTasks(activeGrade)
      .then(res => {
        if (active) setPublishedTasks(res.tasks);
      })
      .catch(() => {
        if (active) setPublishedTasks([]);
      });
    return () => {
      active = false;
    };
  }, [activeGrade]);

  const isMissionCompleted = useMemo(() => {
    if (!activeMission) return false;
    if (activeMission.kind === 'exam_item') {
      return Boolean(
        user.studyPlanner?.examPlan?.items?.some(it => it.id === activeMission.taskId && it.completed)
      );
    }
    return Boolean(user.studyPlanner?.completedTasks?.[activeMission.taskId]);
  }, [activeMission, user.studyPlanner]);

  useEffect(() => {
    if (isMissionCompleted || !activeMission) {
      setTimerFinishedWithMission(false);
    }
  }, [isMissionCompleted, activeMission]);

  const configLongBreakMins = user.pomodoroConfig.longBreakTime ?? 15;
  const configLongBreakInterval = user.pomodoroConfig.longBreakInterval ?? 4;

  const defaultTotalForMode =
    mode === 'study'
      ? preset === 'starter_10'
        ? 10 * 60
        : preset === 'starter_15'
        ? 15 * 60
        : preset === 'deep'
        ? 50 * 60
        : user.pomodoroConfig.studyTime * 60
      : mode === 'longBreak'
      ? preset === 'deep'
        ? 15 * 60
        : configLongBreakMins * 60
      : preset === 'starter_10'
      ? 3 * 60
      : preset === 'starter_15'
      ? 5 * 60
      : preset === 'deep'
      ? 10 * 60
      : user.pomodoroConfig.breakTime * 60;

  const totalDuration = Math.max(60, activeTimer?.totalDuration ?? defaultTotalForMode);

  const timeLeft = activeTimer?.endTime
    ? Math.max(0, Math.ceil((Date.parse(activeTimer.endTime) - nowMs) / 1000))
    : Math.max(0, activeTimer?.timeLeft ?? totalDuration);

  const remainingToLongBreak = configLongBreakInterval - (sessions % configLongBreakInterval);

  // Derived Stopwatch state from persisted UserState
  const sw = user.activeStopwatch ?? null;
  const isStopwatchRunning = Boolean(sw?.isRunning && sw?.startTime);
  const stopwatchTime = sw
    ? sw.elapsedBeforePause +
      (sw.isRunning && sw.startTime
        ? Math.max(0, Math.floor((nowMs - Date.parse(sw.startTime)) / 1000))
        : 0)
    : 0;

  // Keep subject sync if subjects change
  useEffect(() => {
    if (selectedSubjectId && !user.subjects.some(s => s.id === selectedSubjectId)) {
      setSelectedSubjectId('');
    }
  }, [selectedSubjectId, user.subjects]);

  const handleSubjectSelect = (nextId: string) => {
    setSelectedSubjectId(nextId);
    const sub = user.subjects.find(s => s.id === nextId);
    setUser(prev => ({
      ...prev,
      activeTimer: prev.activeTimer
        ? {
            ...prev.activeTimer,
            subjectId: sub?.id,
            subjectName: sub?.name,
          }
        : prev.activeTimer,
      activeStopwatch: prev.activeStopwatch
        ? {
            ...prev.activeStopwatch,
            subjectId: sub?.id,
            subjectName: sub?.name,
          }
        : prev.activeStopwatch,
    }));
  };

  // Detect automatic study -> break/longBreak transition triggered by App.tsx
  useEffect(() => {
    if (lastModeRef.current === 'study' && (mode === 'break' || mode === 'longBreak')) {
      setShowBreakSuggestions(true);
      if (activeMission && !isMissionCompleted) {
        setTimerFinishedWithMission(true);
      }
    } else if (mode === 'study') {
      setShowBreakSuggestions(false);
    }
    lastModeRef.current = mode;
  }, [mode, activeMission, isMissionCompleted]);

  // Smooth tick loop only when Pomodoro or Stopwatch is actively running
  useEffect(() => {
    if (!isActive && !isStopwatchRunning) return;
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => window.clearInterval(interval);
  }, [isActive, isStopwatchRunning]);

  // Award stopwatch +2 XP/min accurately with fair daily & single-session caps
  useEffect(() => {
    if (!sw || !sw.isRunning) return;
    const completedMinutes = Math.min(MAX_SINGLE_STOPWATCH_XP_MINUTES, Math.floor(stopwatchTime / 60));
    if (completedMinutes > sw.awardedMinutes) {
      const minutesToAward = completedMinutes - sw.awardedMinutes;
      const todayKey = getLocalDateKey();
      const charState = getResolvedCharacterState(user);
      const earnedToday =
        charState.lastDailyFocusXpDate === todayKey ? (charState.dailyFocusXpEarned ?? 0) : 0;
      const rawXp = minutesToAward * 2;
      const xpToAward = Math.max(0, Math.min(rawXp, DAILY_FOCUS_XP_CAP - earnedToday));

      setUser(prev => {
        if (!prev.activeStopwatch || !prev.activeStopwatch.isRunning) return prev;
        if (completedMinutes <= prev.activeStopwatch.awardedMinutes) return prev;
        const prevChar = getResolvedCharacterState(prev);
        const prevToday =
          prevChar.lastDailyFocusXpDate === todayKey ? (prevChar.dailyFocusXpEarned ?? 0) : 0;
        return {
          ...prev,
          character: {
            ...prevChar,
            lastDailyFocusXpDate: todayKey,
            dailyFocusXpEarned: prevToday + xpToAward,
          },
          activeStopwatch: {
            ...prev.activeStopwatch,
            awardedMinutes: completedMinutes,
          },
        };
      });
      if (xpToAward > 0) {
        addXp(
          xpToAward,
          minutesToAward === 1
            ? tr.pomodoro.swPersistenceReason
            : formatMsg(tr.pomodoro.swMinutesReason, { minutes: minutesToAward })
        );
      }
    }
  }, [stopwatchTime, sw, user, setUser, addXp, tr, formatMsg]);

  const pausePomodoroIfRunning = useCallback(() => {
    if (!isActive) return;
    const now = new Date();
    const remaining = activeTimer?.endTime
      ? Math.max(0, Math.ceil((Date.parse(activeTimer.endTime) - now.getTime()) / 1000))
      : timeLeft;
    setUser(prev => ({
      ...prev,
      activeTimer: {
        endTime: null,
        timeLeft: remaining,
        mode,
        sessions,
        totalDuration,
        preset,
        subjectId: selectedSubject?.id ?? prev.activeTimer?.subjectId,
        subjectName: selectedSubject?.name ?? prev.activeTimer?.subjectName,
        mission: prev.activeTimer?.mission ?? null,
      },
    }));
    setNowMs(now.getTime());
  }, [isActive, activeTimer, timeLeft, mode, sessions, totalDuration, preset, selectedSubject, setUser]);

  const togglePomodoro = useCallback(() => {
    const now = new Date();
    const subjectId = selectedSubject?.id ?? activeTimer?.subjectId;
    const subjectName = selectedSubject?.name ?? activeTimer?.subjectName;

    if (isActive) {
      pausePomodoroIfRunning();
      return;
    } else {
      // Start / Resume
      const durationToRun = timeLeft > 0 ? timeLeft : totalDuration;
      setUser(prev => ({
        ...prev,
        activeTimer: {
          endTime: addSeconds(now, durationToRun).toISOString(),
          timeLeft: durationToRun,
          mode,
          sessions,
          totalDuration,
          preset,
          subjectId,
          subjectName,
          mission: prev.activeTimer?.mission ?? null,
        },
      }));
    }
    setNowMs(now.getTime());
  }, [isActive, pausePomodoroIfRunning, activeTimer, timeLeft, mode, sessions, totalDuration, preset, selectedSubject, setUser]);

  const resetPomodoro = useCallback(() => {
    const resetSeconds = defaultTotalForMode;
    setUser(prev => ({
      ...prev,
      activeTimer: {
        endTime: null,
        timeLeft: resetSeconds,
        mode,
        sessions,
        totalDuration: resetSeconds,
        preset,
        subjectId: selectedSubject?.id ?? prev.activeTimer?.subjectId,
        subjectName: selectedSubject?.name ?? prev.activeTimer?.subjectName,
        mission: prev.activeTimer?.mission ?? null,
      },
    }));
  }, [defaultTotalForMode, mode, sessions, preset, selectedSubject, setUser]);

  const selectPreset = useCallback(
    (targetPreset: FocusPreset) => {
      const studySeconds =
        targetPreset === 'starter_10'
          ? 10 * 60
          : targetPreset === 'starter_15'
          ? 15 * 60
          : targetPreset === 'deep'
          ? 50 * 60
          : user.pomodoroConfig.studyTime * 60;
      setShowBreakSuggestions(false);
      setUser(prev => ({
        ...prev,
        activeTimer: {
          endTime: null,
          timeLeft: studySeconds,
          mode: 'study',
          sessions: prev.activeTimer?.sessions ?? 0,
          totalDuration: studySeconds,
          preset: targetPreset,
          subjectId: selectedSubject?.id ?? prev.activeTimer?.subjectId,
          subjectName: selectedSubject?.name ?? prev.activeTimer?.subjectName,
          mission: prev.activeTimer?.mission ?? null,
        },
      }));
    },
    [user.pomodoroConfig.studyTime, selectedSubject, setUser]
  );

  const selectMissionTask = useCallback(
    (taskId: string) => {
      setTimerFinishedWithMission(false);
      if (!taskId) {
        setUser(prev => ({
          ...prev,
          activeTimer: prev.activeTimer
            ? {
                ...prev.activeTimer,
                mission: null,
              }
            : prev.activeTimer,
        }));
        return;
      }
      const chosen = publishedTasks.find(t => t.id === taskId);
      if (!chosen) return;
      const nextMission: ActiveFocusMission = {
        taskId: chosen.id,
        kind: 'weekly_task',
        title: chosen.title,
        subject: chosen.subject,
        topic: chosen.topic,
        targetAmount: chosen.targetAmount,
        instructions: chosen.instructions,
        steps: chosen.steps,
        estimatedMinutes: chosen.estimatedMinutes,
      };
      const matchedSubject = user.subjects.find(
        s => s.name.trim().toLowerCase() === chosen.subject.trim().toLowerCase()
      );
      const nextPreset: FocusPreset =
        chosen.estimatedMinutes <= 12
          ? 'starter_10'
          : chosen.estimatedMinutes <= 20
          ? 'starter_15'
          : 'custom';
      const nextSecs =
        nextPreset === 'starter_10'
          ? 10 * 60
          : nextPreset === 'starter_15'
          ? 15 * 60
          : user.pomodoroConfig.studyTime * 60;

      setUser(prev => ({
        ...prev,
        activeTimer: {
          endTime: null,
          timeLeft: nextSecs,
          mode: 'study',
          sessions: prev.activeTimer?.sessions ?? 0,
          totalDuration: nextSecs,
          preset: nextPreset,
          subjectId: matchedSubject?.id ?? prev.activeTimer?.subjectId,
          subjectName: matchedSubject?.name ?? chosen.subject,
          mission: nextMission,
        },
      }));
    },
    [publishedTasks, user.subjects, user.pomodoroConfig.studyTime, setUser]
  );

  const handleOpenDistractionModal = () => {
    pausePomodoroIfRunning();
    setDistractionReason('phone');
    setDistractionNote('');
    setShowDistractionModal(true);
  };

  const handleSaveDistraction = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const entry: DistractionLogEntry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      reason: distractionReason,
      note: distractionNote.trim() || undefined,
      missionTaskId: activeMission?.taskId,
      missionTitle: activeMission?.title,
    };
    setUser(prev => ({
      ...prev,
      distractionLogs: [entry, ...(prev.distractionLogs ?? [])].slice(0, 50),
    }));
    setShowDistractionModal(false);
    setIsKeyboardVisible(false);
    notify(tr.planner.focusMission.distractionSavedToast, 'info');
  };

  const handleOpenHonestCompletion = () => {
    if (!activeMission || isMissionCompleted) return;
    pausePomodoroIfRunning();
    setShowHonestConfirm(true);
  };

  const handleConfirmMissionComplete = () => {
    if (!activeMission) {
      setShowHonestConfirm(false);
      return;
    }

    if (activeMission.kind === 'exam_item') {
      const existingItem = user.studyPlanner?.examPlan?.items?.find(
        it => it.id === activeMission.taskId
      );
      const shouldAwardXp = Boolean(existingItem && !existingItem.completed && !existingItem.xpAwarded);

      setUser(prev => {
        const p = prev.studyPlanner;
        if (!p?.examPlan) return prev;
        const updatedItems = p.examPlan.items.map(it =>
          it.id === activeMission.taskId
            ? {
                ...it,
                completed: true,
                completedAt: it.completedAt ?? new Date().toISOString(),
                xpAwarded: true,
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
        addXp(20, `${tr.planner.exam.examTaskDoneReason}: ${activeMission.title}`, true);
      }
    } else {
      const existing = user.studyPlanner?.completedTasks?.[activeMission.taskId];
      const awardedIds = user.studyPlanner?.xpAwardedTaskIds ?? [];
      const shouldAwardXp = !existing && !existing?.xpAwarded && !awardedIds.includes(activeMission.taskId);

      setUser(prev => {
        const prevPlanner = prev.studyPlanner ?? {
          dailyAvailableMinutes: 90,
          placements: {},
          completedTasks: {},
          xpAwardedTaskIds: [],
          examPlan: null,
        };
        if (prevPlanner.completedTasks?.[activeMission.taskId]) {
          return prev;
        }
        const prevAwarded = prevPlanner.xpAwardedTaskIds ?? [];
        const nextAwardedIds = prevAwarded.includes(activeMission.taskId)
          ? prevAwarded
          : [...prevAwarded, activeMission.taskId];
        return {
          ...prev,
          studyPlanner: {
            ...prevPlanner,
            completedTasks: {
              ...prevPlanner.completedTasks,
              [activeMission.taskId]: {
                completedAt: new Date().toISOString(),
                xpAwarded: true,
              },
            },
            xpAwardedTaskIds: nextAwardedIds,
          },
        };
      });

      if (shouldAwardXp) {
        addXp(25, `${tr.planner.today.taskCompletedReason}: ${activeMission.title}`, true);
      }
    }

    setTimerFinishedWithMission(false);
    setShowHonestConfirm(false);
    notify(tr.planner.focusMission.missionCompletedToast, 'success');
  };

  const toggleStopwatch = useCallback(() => {
    const now = Date.now();
    const subjectId = selectedSubject?.id ?? sw?.subjectId;
    const subjectName = selectedSubject?.name ?? sw?.subjectName;

    if (isStopwatchRunning && sw?.startTime) {
      // Pause stopwatch
      const elapsed =
        sw.elapsedBeforePause + Math.max(0, Math.floor((now - Date.parse(sw.startTime)) / 1000));
      setUser(prev => ({
        ...prev,
        activeStopwatch: {
          startTime: null,
          elapsedBeforePause: elapsed,
          isRunning: false,
          awardedMinutes: sw.awardedMinutes,
          subjectId,
          subjectName,
        },
      }));
    } else {
      // Start or resume stopwatch
      setUser(prev => ({
        ...prev,
        activeStopwatch: {
          startTime: new Date(now).toISOString(),
          elapsedBeforePause: prev.activeStopwatch?.elapsedBeforePause ?? 0,
          isRunning: true,
          awardedMinutes: prev.activeStopwatch?.awardedMinutes ?? 0,
          subjectId,
          subjectName,
        },
      }));
    }
    setNowMs(now);
  }, [isStopwatchRunning, sw, selectedSubject, setUser]);

  const formatTime = (seconds: number) => {
    const safe = Math.max(0, Math.floor(seconds));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const stopAndSaveStopwatch = useCallback(() => {
    if (!sw) return;
    const now = Date.now();
    const totalElapsed =
      sw.elapsedBeforePause +
      (sw.isRunning && sw.startTime
        ? Math.max(0, Math.floor((now - Date.parse(sw.startTime)) / 1000))
        : 0);

    if (totalElapsed <= 0) {
      setUser(prev => ({ ...prev, activeStopwatch: null }));
      return;
    }

    const totalMinutes = Math.min(MAX_SINGLE_STOPWATCH_XP_MINUTES, Math.floor(totalElapsed / 60));
    const remainingMinutesToAward = Math.max(0, totalMinutes - sw.awardedMinutes);
    const todayKey = getLocalDateKey(new Date(now));
    const charState = getResolvedCharacterState(user);
    const earnedToday =
      charState.lastDailyFocusXpDate === todayKey ? (charState.dailyFocusXpEarned ?? 0) : 0;
    const remainingXp = Math.max(
      0,
      Math.min(remainingMinutesToAward * 2, DAILY_FOCUS_XP_CAP - earnedToday)
    );
    const totalSessionXp = sw.awardedMinutes * 2 + remainingXp;

    const session: StudySession = {
      id: now.toString(),
      duration: totalElapsed,
      timestamp: new Date(now).toISOString(),
      type: 'stopwatch',
      xpEarnings: totalSessionXp,
      subjectId: selectedSubject?.id ?? sw.subjectId,
      subjectName: selectedSubject?.name ?? sw.subjectName,
    };

    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      const prevToday =
        prevChar.lastDailyFocusXpDate === todayKey ? (prevChar.dailyFocusXpEarned ?? 0) : 0;
      return {
        ...prev,
        studyTime: prev.studyTime + totalElapsed,
        history: [session, ...prev.history].slice(0, 80),
        character: {
          ...prevChar,
          lastDailyFocusXpDate: todayKey,
          dailyFocusXpEarned: prevToday + remainingXp,
        },
        activeStopwatch: null,
      };
    });

    if (remainingXp > 0) {
      addXp(remainingXp, tr.pomodoro.swLoggedReason, true);
    } else if (totalElapsed >= 60) {
      recordStudyActivity();
    }

    notify(formatMsg(tr.pomodoro.savedSessionToast, { duration: formatTime(totalElapsed) }), 'success');
  }, [sw, user, selectedSubject, setUser, addXp, recordStudyActivity, notify, tr, formatMsg]);

  // Keyboard shortcut (Space)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
        target.isContentEditable ||
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }

      if (e.code === 'Space' && !isConfiguring && !showDistractionModal && !showHonestConfirm) {
        e.preventDefault();
        const now = Date.now();
        if (now - lastSpacePressRef.current < 300) return;
        lastSpacePressRef.current = now;

        if (timerType === 'pomodoro') {
          togglePomodoro();
        } else {
          toggleStopwatch();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [timerType, togglePomodoro, toggleStopwatch, isConfiguring, showDistractionModal, showHonestConfirm]);

  const openConfigModal = () => {
    setStudyMinutes(String(user.pomodoroConfig.studyTime));
    setBreakMinutes(String(user.pomodoroConfig.breakTime));
    setLongBreakMinutes(String(user.pomodoroConfig.longBreakTime ?? 15));
    setLongBreakIntervalInput(String(user.pomodoroConfig.longBreakInterval ?? 4));
    setIsConfiguring(true);
  };

  const saveConfig = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const parsedStudy = Math.round(Number(studyMinutes));
    const parsedBreak = Math.round(Number(breakMinutes));
    const parsedLongBreak = Math.round(Number(longBreakMinutes));
    const parsedInterval = Math.min(8, Math.max(2, Math.round(Number(longBreakIntervalInput) || 4)));

    if (!Number.isFinite(parsedStudy) || parsedStudy < 1 || parsedStudy > 180) {
      notify(tr.pomodoro.studyDurationError, 'info');
      return;
    }
    if (!Number.isFinite(parsedBreak) || parsedBreak < 1 || parsedBreak > 60) {
      notify(tr.pomodoro.breakDurationError, 'info');
      return;
    }
    if (!Number.isFinite(parsedLongBreak) || parsedLongBreak < 5 || parsedLongBreak > 90) {
      notify(tr.pomodoro.longBreakDurationError, 'info');
      return;
    }

    setUser(prev => {
      const shouldUpdateCurrent = !prev.activeTimer?.endTime && (prev.activeTimer?.preset ?? 'custom') === 'custom';
      const currentMode = prev.activeTimer?.mode ?? 'study';
      const nextDuration =
        currentMode === 'study'
          ? parsedStudy * 60
          : currentMode === 'longBreak'
          ? parsedLongBreak * 60
          : parsedBreak * 60;

      return {
        ...prev,
        pomodoroConfig: {
          studyTime: parsedStudy,
          breakTime: parsedBreak,
          longBreakTime: parsedLongBreak,
          longBreakInterval: parsedInterval,
        },
        activeTimer: shouldUpdateCurrent
          ? {
              endTime: null,
              timeLeft: nextDuration,
              mode: currentMode,
              sessions: prev.activeTimer?.sessions ?? 0,
              totalDuration: nextDuration,
              preset: 'custom',
              subjectId: prev.activeTimer?.subjectId,
              subjectName: prev.activeTimer?.subjectName,
              mission: prev.activeTimer?.mission ?? null,
            }
          : prev.activeTimer,
      };
    });

    setIsConfiguring(false);
    setIsKeyboardVisible(false);
    notify(tr.pomodoro.settingsSaved, 'success');
  };

  const circumference = 2 * Math.PI * 120;
  const pomodoroRatio = Math.max(0, Math.min(1, timeLeft / totalDuration));
  const charState = getResolvedCharacterState(user);

  const missionSteps = activeMission?.steps ?? [];
  const missionStepsDoneCount = missionSteps.filter(
    (_, idx) => Boolean(checkedSteps[`${activeMission?.taskId}_${idx}`])
  ).length;

  return (
    <div className="space-y-5 pb-8">
      <div className="flex justify-between items-center px-1">
        <ViewHeader
          title={timerType === 'pomodoro' ? tr.pomodoro.focusTitle : tr.pomodoro.stopwatchTitle}
          image={timerType === 'pomodoro' ? '/logo.png' : undefined}
          icon={TimerIcon}
        />
        {!isCalmRunning && (
          <div className="flex items-center gap-2">
            {timerType === 'pomodoro' && (
              <button
                type="button"
                onClick={() => {
                  playPomodoroAlarm('study_done');
                  notify(
                    language === 'bn'
                      ? '🔔 অ্যালার্ম বেল বাজানো হয়েছে (সেশন ও বিরতি শেষে এই সুরটি বাজবে)'
                      : '🔔 Alarm bell tested (sounds when study or break ends)',
                    'info'
                  );
                }}
                title={tr.pomodoro.testAlarmBtn}
                aria-label={tr.pomodoro.testAlarmBtn}
                className="p-2.5 glass rounded-full text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors"
              >
                <Bell className="w-5 h-5 animate-pulse" />
              </button>
            )}
            <button
              onClick={openConfigModal}
              aria-label={tr.pomodoro.configureAria}
              className="p-2.5 glass rounded-full text-gray-300 hover:text-cyan-400 transition-colors"
            >
              <Edit3 className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Calm Notice + Companion when actively focusing */}
      {isCalmRunning && (
        <div className="px-1">
          <div className="glass rounded-2xl p-3 border border-cyan-400/20 flex items-center gap-3">
            <CharacterAvatar
              characterId={charState.selectedCharacterId}
              outfit={charState.outfit}
              accessory={charState.accessory}
              background={charState.background}
              level={Math.floor(user.xp / 1000) + 1}
              size="xs"
              pose="studying"
            />
            <p className="text-[11px] text-cyan-100 leading-relaxed flex-1">
              {tr.planner.focusMission.calmModeNote}
            </p>
          </div>
        </div>
      )}

      {/* Tab switcher & Selectors (hidden while actively focusing for calm minimal screen) */}
      {!isCalmRunning && (
        <>
          <div className="flex glass p-1 rounded-2xl mx-1">
            <button
              onClick={() => setTimerType('pomodoro')}
              className={cn(
                'flex-1 py-2.5 text-xs font-bold rounded-xl transition-all',
                timerType === 'pomodoro' ? 'bg-white/10 text-white' : 'text-gray-400'
              )}
            >
              {tr.pomodoro.pomodoroTab}
            </button>
            <button
              onClick={() => setTimerType('stopwatch')}
              className={cn(
                'flex-1 py-2.5 text-xs font-bold rounded-xl transition-all',
                timerType === 'stopwatch' ? 'bg-white/10 text-white' : 'text-gray-400'
              )}
            >
              {tr.pomodoro.stopwatchTab}
            </button>
          </div>

          {timerType === 'pomodoro' && publishedTasks.length > 0 && (
            <div className="px-1">
              <label className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 mb-1.5">
                <Target className="w-3.5 h-3.5 text-cyan-400" />
                <span>{tr.planner.focusMission.pickMissionLabel}</span>
              </label>
              <select
                value={activeMission?.kind === 'weekly_task' ? activeMission.taskId : ''}
                onChange={e => selectMissionTask(e.target.value)}
                style={{ fontSize: '16px' }}
                className="w-full bg-slate-950 text-white border border-white/15 rounded-2xl px-3.5 py-2.5 text-xs outline-none focus:border-cyan-400"
              >
                <option value="">{tr.planner.focusMission.noMissionOption}</option>
                {publishedTasks.map(task => {
                  const done = Boolean(user.studyPlanner?.completedTasks?.[task.id]);
                  return (
                    <option key={task.id} value={task.id}>
                      {done ? '✓ ' : ''}
                      {task.subject} — {task.title} ({task.estimatedMinutes}m)
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Optional Subject Selector */}
          <div className="px-1">
            <label className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 mb-1.5">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span>{tr.pomodoro.subjectLabel}</span>
            </label>
            <select
              value={selectedSubjectId}
              onChange={e => handleSubjectSelect(e.target.value)}
              style={{ fontSize: '16px' }}
              className="w-full bg-slate-950 text-white border border-white/15 rounded-2xl px-3.5 py-2.5 text-xs outline-none focus:border-cyan-400"
            >
              <option value="">{tr.pomodoro.noSubjectOption}</option>
              {user.subjects.map(sub => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {/* Active Study Mission Card */}
      {timerType === 'pomodoro' && activeMission && (
        <section className="px-1">
          <GlassCard
            className={cn(
              'p-4 border space-y-3',
              isMissionCompleted
                ? 'border-emerald-400/35 bg-emerald-500/[0.06]'
                : 'border-cyan-400/30 bg-cyan-500/[0.04]'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-cyan-400/15 border border-cyan-400/30 text-cyan-200 inline-flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    {tr.planner.focusMission.activeMissionBadge}
                  </span>
                  <span className="text-[10px] font-bold text-purple-300">{activeMission.subject}</span>
                  {isMissionCompleted && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {tr.planner.focusMission.missionAlreadyDoneBadge}
                    </span>
                  )}
                </div>
                <h3 className={cn('text-sm font-black break-words', isMissionCompleted ? 'text-emerald-200 line-through' : 'text-white')}>
                  {activeMission.title}
                </h3>
                <p className="text-[11px] text-gray-400">{activeMission.topic}</p>
              </div>

              {!isActive && (
                <button
                  type="button"
                  onClick={() => selectMissionTask('')}
                  className="px-2 py-1 glass rounded-lg text-[10px] font-bold text-gray-300 hover:text-white border border-white/10 shrink-0 min-h-[30px]"
                >
                  {tr.planner.focusMission.clearMissionBtn}
                </button>
              )}
            </div>

            {(timerFinishedWithMission ||
              ((mode === 'break' || mode === 'longBreak') && sessions > 0)) &&
              !isMissionCompleted && (
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-[11px] text-amber-100 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>{tr.planner.focusMission.timerDoneNotice}</span>
              </div>
            )}

            <div className="space-y-1.5 text-[11px] bg-white/[0.03] rounded-xl p-2.5 border border-white/10">
              {activeMission.targetAmount && (
                <p className="text-gray-200">
                  <span className="font-bold text-cyan-300">{tr.planner.focusMission.targetLabel}:</span>{' '}
                  {activeMission.targetAmount}
                </p>
              )}
              <p className="text-gray-200 leading-relaxed">
                <span className="font-bold text-cyan-300">{tr.planner.focusMission.instructionsLabel}:</span>{' '}
                {activeMission.instructions}
              </p>

              {missionSteps.length > 0 && (
                <div className="pt-1.5 space-y-1.5 border-t border-white/10 mt-1.5">
                  <p className="text-[10px] font-black text-cyan-300 flex items-center gap-1">
                    <ListChecks className="w-3.5 h-3.5" />
                    <span>
                      {formatMsg(tr.planner.focusMission.stepsProgress, {
                        done: missionStepsDoneCount,
                        total: missionSteps.length,
                      })}
                    </span>
                  </p>
                  <div className="space-y-1">
                    {missionSteps.map((stepText, idx) => {
                      const stepKey = `${activeMission.taskId}_${idx}`;
                      const checked = Boolean(checkedSteps[stepKey]);
                      return (
                        <button
                          key={stepKey}
                          type="button"
                          onClick={() =>
                            setCheckedSteps(prev => ({
                              ...prev,
                              [stepKey]: !prev[stepKey],
                            }))
                          }
                          className={cn(
                            'w-full text-left flex items-start gap-2 p-2 rounded-lg border transition-colors min-h-[38px]',
                            checked
                              ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-100'
                              : 'bg-white/[0.02] border-white/10 text-gray-200 hover:border-cyan-400/30'
                          )}
                        >
                          <span
                            className={cn(
                              'w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 border',
                              checked
                                ? 'bg-emerald-500 border-emerald-400 text-white'
                                : 'border-white/35 bg-white/5'
                            )}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span className={cn('text-[11px] leading-snug', checked && 'line-through opacity-80')}>
                            {stepText}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </GlassCard>
        </section>
      )}

      {isConfiguring && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <GlassCard className="w-full max-w-xs space-y-4">
            <form onSubmit={saveConfig} className="space-y-4">
              <h3 className="text-white font-bold text-center">{tr.pomodoro.configTitle}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] text-gray-400 font-bold block">{tr.pomodoro.studyLabel}</label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={studyMinutes}
                    onChange={e => setStudyMinutes(e.target.value)}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                    style={{ fontSize: '16px' }}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-cyan-400 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] text-gray-400 font-bold block">{tr.pomodoro.breakLabel}</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={breakMinutes}
                    onChange={e => setBreakMinutes(e.target.value)}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                    style={{ fontSize: '16px' }}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-green-400 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] text-gray-400 font-bold block">{tr.pomodoro.longBreakLabel}</label>
                  <input
                    type="number"
                    min={5}
                    max={90}
                    value={longBreakMinutes}
                    onChange={e => setLongBreakMinutes(e.target.value)}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                    style={{ fontSize: '16px' }}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-emerald-400 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] text-gray-400 font-bold block">{tr.pomodoro.longBreakIntervalLabel}</label>
                  <input
                    type="number"
                    min={2}
                    max={8}
                    value={longBreakIntervalInput}
                    onChange={e => setLongBreakIntervalInput(e.target.value)}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                    style={{ fontSize: '16px' }}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-purple-400 outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 neon-bg-cyan text-black font-bold py-3 rounded-xl text-sm"
                >
                  {tr.common.apply}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsConfiguring(false);
                    setIsKeyboardVisible(false);
                  }}
                  className="px-4 glass rounded-xl text-sm text-gray-300"
                >
                  {tr.common.cancel}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      <div className="flex flex-col items-center">
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            <circle cx="128" cy="128" r="120" className="fill-none stroke-white/5 stroke-[8]" />
            {timerType === 'pomodoro' ? (
              <motion.circle
                cx="128"
                cy="128"
                r="120"
                className={cn(
                  'fill-none stroke-[8]',
                  mode === 'study'
                    ? 'stroke-cyan-500'
                    : mode === 'longBreak'
                    ? 'stroke-emerald-400'
                    : 'stroke-green-500'
                )}
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: circumference * (1 - pomodoroRatio) }}
                style={{ strokeLinecap: 'round' }}
              />
            ) : (
              <motion.circle
                cx="128"
                cy="128"
                r="120"
                className="fill-none stroke-[8] stroke-purple-500"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: circumference * (1 - (stopwatchTime % 60) / 60) }}
                style={{ strokeLinecap: 'round' }}
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <span className="text-xs font-bold tracking-wider text-gray-400 mb-2">
              {timerType === 'pomodoro'
                ? mode === 'study'
                  ? tr.pomodoro.modeStudy
                  : mode === 'longBreak'
                  ? tr.pomodoro.modeLongBreak
                  : tr.pomodoro.modeBreak
                : isStopwatchRunning
                ? tr.pomodoro.swRunning
                : stopwatchTime > 0
                ? tr.pomodoro.swPaused
                : tr.pomodoro.swReady}
            </span>
            <span className={cn('font-bold font-mono tracking-tighter', (timerType === 'stopwatch' ? stopwatchTime : timeLeft) >= 3600 ? 'text-4xl' : 'text-5xl sm:text-6xl')}>
              {formatTime(timerType === 'pomodoro' ? timeLeft : stopwatchTime)}
            </span>
            {timerType === 'pomodoro' ? (
              <div className="mt-3 space-y-0.5">
                <span className="text-xs text-cyan-400 flex items-center justify-center gap-1">
                  <Zap className="w-3 h-3" /> {tr.pomodoro.sessionLabel}{sessions + 1}
                </span>
                {preset !== 'deep' && mode === 'study' && (
                  <p className="text-[10px] text-gray-400">
                    {formatMsg(tr.pomodoro.longBreakCounter, { remaining: remainingToLongBreak })}
                  </p>
                )}
              </div>
            ) : (
              <span className="text-xs text-purple-400 mt-4 flex items-center gap-1">
                <Flame className="w-3 h-3" /> {tr.pomodoro.perMinXp}
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-4 mt-8">
          {timerType === 'pomodoro' ? (
            <>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={togglePomodoro}
                aria-label={isActive ? tr.pomodoro.pauseTimerAria : tr.pomodoro.startTimerAria}
                className={cn(
                  'px-10 py-3 rounded-2xl font-bold transition-all',
                  isActive ? 'glass text-white' : 'neon-bg-cyan text-black'
                )}
              >
                {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={resetPomodoro}
                aria-label={tr.pomodoro.resetTimerAria}
                className="p-3 glass rounded-2xl"
              >
                <RefreshCw className="w-6 h-6 text-gray-300" />
              </motion.button>
            </>
          ) : (
            <>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={toggleStopwatch}
                aria-label={isStopwatchRunning ? tr.pomodoro.pauseSwAria : tr.pomodoro.startSwAria}
                className={cn(
                  'px-10 py-3 rounded-2xl font-bold transition-all',
                  isStopwatchRunning ? 'glass text-white' : 'neon-bg-purple text-white'
                )}
              >
                {isStopwatchRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={stopAndSaveStopwatch}
                disabled={stopwatchTime === 0}
                aria-label={tr.pomodoro.stopSwAria}
                className={cn(
                  'p-3 glass rounded-2xl transition-opacity',
                  stopwatchTime === 0 ? 'opacity-40 cursor-not-allowed' : 'opacity-100 hover:bg-red-500/10'
                )}
              >
                <Square className="w-6 h-6 text-red-400" />
              </motion.button>
            </>
          )}
        </div>

        {/* Focus Session Action Controls: Distracted & Honest Mission Completion */}
        {timerType === 'pomodoro' && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4 px-2 w-full">
            {(isActive || timeLeft < totalDuration) && mode === 'study' && (
              <button
                type="button"
                onClick={handleOpenDistractionModal}
                className="px-3.5 py-2.5 glass rounded-xl border border-amber-400/30 text-amber-200 hover:bg-amber-500/10 text-xs font-bold inline-flex items-center gap-1.5 min-h-[42px] transition-colors"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{tr.planner.focusMission.distractedBtn}</span>
              </button>
            )}

            {activeMission && !isMissionCompleted && (
              <button
                type="button"
                onClick={handleOpenHonestCompletion}
                className="px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 hover:bg-emerald-500/30 text-xs font-black inline-flex items-center gap-1.5 min-h-[42px] transition-colors"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{tr.planner.focusMission.completeMissionBtn}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 10m / 15m Beginner + Custom + 50m Deep Focus Presets (hidden when calm-running) */}
      {timerType === 'pomodoro' && !isCalmRunning && (
        <div className="grid grid-cols-2 gap-3 px-1">
          <GlassCard
            onClick={() => selectPreset('starter_10')}
            className={cn(
              'p-3.5 cursor-pointer transition-all',
              preset === 'starter_10' && 'neon-border-cyan bg-cyan-500/10'
            )}
          >
            <div className="font-black text-sm text-center text-white">10 / 3</div>
            <div className="text-[11px] text-cyan-300 text-center font-bold mt-1">
              {tr.planner.focusMission.preset10Title}
            </div>
            <div className="text-[10px] text-gray-400 text-center mt-0.5">
              {tr.planner.focusMission.preset10Sub}
            </div>
          </GlassCard>

          <GlassCard
            onClick={() => selectPreset('starter_15')}
            className={cn(
              'p-3.5 cursor-pointer transition-all',
              preset === 'starter_15' && 'neon-border-cyan bg-cyan-500/10'
            )}
          >
            <div className="font-black text-sm text-center text-white">15 / 5</div>
            <div className="text-[11px] text-emerald-300 text-center font-bold mt-1">
              {tr.planner.focusMission.preset15Title}
            </div>
            <div className="text-[10px] text-gray-400 text-center mt-0.5">
              {tr.planner.focusMission.preset15Sub}
            </div>
          </GlassCard>

          <GlassCard
            onClick={() => selectPreset('custom')}
            className={cn('p-3.5 cursor-pointer transition-all', preset === 'custom' && 'neon-border-cyan')}
          >
            <div className="font-bold text-sm text-center">
              {user.pomodoroConfig.studyTime} / {user.pomodoroConfig.breakTime} / {configLongBreakMins}
            </div>
            <div className="text-[11px] text-gray-400 text-center font-semibold mt-1">{tr.pomodoro.customPreset}</div>
          </GlassCard>

          <GlassCard
            onClick={() => selectPreset('deep')}
            className={cn('p-3.5 cursor-pointer transition-all', preset === 'deep' && 'neon-border-purple')}
          >
            <div className="font-bold text-sm text-center">50 / 10</div>
            <div className="text-[11px] text-gray-400 text-center font-semibold mt-1">{tr.pomodoro.deepPreset}</div>
          </GlassCard>
        </div>
      )}

      {/* Optional Private Distraction Log Modal */}
      {showDistractionModal && (
        <div className="fixed inset-0 z-[115] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <GlassCard className="w-full max-w-sm space-y-4 my-auto border-amber-400/30">
            <form onSubmit={handleSaveDistraction} className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-white">
                    {tr.planner.focusMission.distractionTitle}
                  </h3>
                  <p className="text-[11px] text-gray-300 leading-relaxed mt-1">
                    {tr.planner.focusMission.distractionSub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowDistractionModal(false);
                    setIsKeyboardVisible(false);
                  }}
                  className="p-1.5 glass rounded-lg text-gray-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                {(
                  ['phone', 'hard_or_boring', 'tired', 'noise', 'other'] as DistractionReason[]
                ).map(reasonKey => (
                  <button
                    key={reasonKey}
                    type="button"
                    onClick={() => setDistractionReason(reasonKey)}
                    className={cn(
                      'w-full text-left px-3 py-2.5 rounded-xl border text-xs font-bold transition-all min-h-[44px] flex items-center justify-between',
                      distractionReason === reasonKey
                        ? 'bg-amber-400/20 border-amber-400/50 text-amber-100'
                        : 'bg-white/[0.03] border-white/10 text-gray-200 hover:border-white/25'
                    )}
                  >
                    <span>{tr.planner.focusMission.distractionReasons[reasonKey]}</span>
                    {distractionReason === reasonKey && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={distractionNote}
                onChange={e => setDistractionNote(e.target.value)}
                onFocus={() => setIsKeyboardVisible(true)}
                onBlur={() => setIsKeyboardVisible(false)}
                placeholder={tr.planner.focusMission.distractionNotePlaceholder}
                style={{ fontSize: '16px' }}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-amber-400"
              />

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 bg-amber-400 text-black font-black py-3 rounded-xl text-xs min-h-[44px]"
                >
                  {tr.planner.focusMission.saveDistractionBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDistractionModal(false);
                    setIsKeyboardVisible(false);
                  }}
                  className="px-4 glass rounded-xl text-xs font-bold text-gray-300 min-h-[44px]"
                >
                  {tr.common.cancel}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      {/* Honest Mission Completion Confirmation Modal */}
      {showHonestConfirm && activeMission && (
        <div className="fixed inset-0 z-[115] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <GlassCard className="w-full max-w-sm space-y-4 border-emerald-400/35">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="text-sm font-black text-white">
                  {tr.planner.focusMission.honestConfirmTitle}
                </h3>
                <p className="text-[11px] text-cyan-200 font-bold">{activeMission.title}</p>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  {tr.planner.focusMission.honestConfirmDesc}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleConfirmMissionComplete}
                className="w-full py-3 px-4 rounded-xl bg-emerald-400 text-black font-black text-xs min-h-[44px] flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr.planner.focusMission.confirmFinishedBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHonestConfirm(false)}
                className="w-full py-2.5 px-4 glass rounded-xl border border-white/15 text-xs font-bold text-gray-200 min-h-[44px]"
              >
                {tr.planner.focusMission.needMoreTimeBtn}
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {timerType === 'pomodoro' && (
        <div className="space-y-3">
          {/* Toggle for Break Guide when studying (hidden when calm-running) */}
          {mode === 'study' && !isCalmRunning && (
            <div className="flex justify-center px-1">
              <button
                type="button"
                onClick={() => setManualShowBreakGuide(!manualShowBreakGuide)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 glass rounded-full text-xs font-semibold text-gray-300 hover:text-white border border-white/10 hover:border-cyan-400/30 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>{tr.pomodoro.breakActivitiesGuideTitle}</span>
                {manualShowBreakGuide ? (
                  <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                )}
              </button>
            </div>
          )}

          {/* Break Activities Guide Card */}
          {((mode === 'break' || mode === 'longBreak') || (manualShowBreakGuide && !isCalmRunning)) && (
            <motion.section
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="px-1"
            >
              <GlassCard
                className={cn(
                  'p-4 space-y-3.5 border transition-all',
                  mode === 'break' || mode === 'longBreak'
                    ? 'border-emerald-500/30 bg-emerald-950/10 shadow-lg shadow-emerald-500/5'
                    : 'border-white/10'
                )}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <h3 className="font-bold text-sm text-white flex items-center gap-2">
                        <span>{tr.pomodoro.breakActivitiesGuideTitle}</span>
                        {(mode === 'break' || mode === 'longBreak') && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                            {mode === 'longBreak' ? tr.pomodoro.modeLongBreak : tr.pomodoro.modeBreak}
                          </span>
                        )}
                      </h3>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {tr.pomodoro.breakActivitiesGuideSub}
                      </p>
                    </div>
                  </div>
                  <div className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 shrink-0">
                    {Object.values(completedBreakHabits).filter(Boolean).length}/6{' '}
                    {language === 'bn' ? 'সম্পন্ন' : 'done'}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {[
                    {
                      id: 'water',
                      icon: Droplets,
                      title: tr.pomodoro.breakStepWater,
                      desc: tr.pomodoro.breakStepWaterDesc,
                      accent: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
                    },
                    {
                      id: 'eyes',
                      icon: Eye,
                      title: tr.pomodoro.breakStepEyes,
                      desc: tr.pomodoro.breakStepEyesDesc,
                      accent: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
                    },
                    {
                      id: 'stretch',
                      icon: Activity,
                      title: tr.pomodoro.breakStepStretch,
                      desc: tr.pomodoro.breakStepStretchDesc,
                      accent: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
                    },
                    {
                      id: 'breathe',
                      icon: Wind,
                      title: tr.pomodoro.breakStepBreathe,
                      desc: tr.pomodoro.breakStepBreatheDesc,
                      accent: 'text-teal-400 bg-teal-400/10 border-teal-400/20',
                    },
                    {
                      id: 'walk',
                      icon: Footprints,
                      title: tr.pomodoro.breakStepWalk,
                      desc: tr.pomodoro.breakStepWalkDesc,
                      accent: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
                    },
                    {
                      id: 'noscreen',
                      icon: Smartphone,
                      title: tr.pomodoro.breakStepNoScreen,
                      desc: tr.pomodoro.breakStepNoScreenDesc,
                      accent: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
                    },
                  ].map(habit => {
                    const isDone = Boolean(completedBreakHabits[habit.id]);
                    const IconComponent = habit.icon;
                    return (
                      <div
                        key={habit.id}
                        onClick={() => toggleBreakHabit(habit.id)}
                        className={cn(
                          'p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none',
                          isDone
                            ? 'bg-emerald-500/[0.07] border-emerald-500/30'
                            : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                        )}
                      >
                        <div
                          className={cn(
                            'p-2 rounded-lg border shrink-0 transition-all',
                            isDone
                              ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                              : habit.accent
                          )}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h4
                              className={cn(
                                'text-xs font-bold transition-colors leading-tight',
                                isDone ? 'text-gray-300 line-through' : 'text-white'
                              )}
                            >
                              {habit.title}
                            </h4>
                            <div
                              className={cn(
                                'w-4 h-4 rounded-md flex items-center justify-center shrink-0 border transition-all',
                                isDone
                                  ? 'bg-emerald-500 border-emerald-400 text-white'
                                  : 'border-white/30 bg-white/5'
                              )}
                            >
                              {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-0.5 leading-snug">
                            {habit.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            </motion.section>
          )}
        </div>
      )}

      {/* Recent Focus Sessions (hidden while actively focusing for calm screen) */}
      {!isCalmRunning && (
        <section className="px-1">
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400 shrink-0" />
              <h3 className="text-xs font-black text-white">{tr.pomodoro.recentSessionsTitle}</h3>
            </div>
            {user.history.length === 0 ? (
              <p className="text-[11px] text-gray-400">{tr.pomodoro.noSessionsYet}</p>
            ) : (
              <div className="space-y-2">
                {user.history.slice(0, 5).map(session => (
                  <div
                    key={session.id}
                    className="glass rounded-xl p-3 border-white/5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white">
                          {formatTime(session.duration)}
                        </span>
                        {session.subjectName && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-cyan-400/15 text-cyan-300 truncate max-w-[140px]">
                            {session.subjectName}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {session.type === 'pomodoro' ? tr.pomodoro.pomodoroTab : tr.pomodoro.stopwatchTab} ·{' '}
                        {new Date(session.timestamp).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-emerald-400 shrink-0">
                      +{session.xpEarnings} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </section>
      )}
    </div>
  );
};
