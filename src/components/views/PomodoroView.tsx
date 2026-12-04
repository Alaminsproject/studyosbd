import React, { useState, useEffect, useCallback, useRef } from 'react';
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
} from 'lucide-react';
import { addSeconds } from 'date-fns';
import { cn } from '@/lib/utils';
import { PomodoroMode, StudySession, UserState } from '@/types';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';
import { useLanguage } from '@/i18n/LanguageContext';
import { playPomodoroAlarm } from '@/lib/audioAlarm';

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
  const preset: 'custom' | 'deep' = activeTimer?.preset ?? 'custom';
  const sessions = activeTimer?.sessions ?? 0;
  const isActive = Boolean(activeTimer?.endTime);

  const configLongBreakMins = user.pomodoroConfig.longBreakTime ?? 15;
  const configLongBreakInterval = user.pomodoroConfig.longBreakInterval ?? 4;

  const defaultTotalForMode =
    mode === 'study'
      ? preset === 'deep'
        ? 50 * 60
        : user.pomodoroConfig.studyTime * 60
      : mode === 'longBreak'
      ? preset === 'deep'
        ? 15 * 60
        : configLongBreakMins * 60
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
    } else if (mode === 'study') {
      setShowBreakSuggestions(false);
    }
    lastModeRef.current = mode;
  }, [mode]);

  // Smooth tick loop only when Pomodoro or Stopwatch is actively running
  useEffect(() => {
    if (!isActive && !isStopwatchRunning) return;
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => window.clearInterval(interval);
  }, [isActive, isStopwatchRunning]);

  // Award stopwatch +2 XP/min accurately without duplicates or skipped minutes
  useEffect(() => {
    if (!sw || !sw.isRunning) return;
    const completedMinutes = Math.floor(stopwatchTime / 60);
    if (completedMinutes > sw.awardedMinutes) {
      const minutesToAward = completedMinutes - sw.awardedMinutes;
      const xpToAward = minutesToAward * 2;
      setUser(prev => {
        if (!prev.activeStopwatch || !prev.activeStopwatch.isRunning) return prev;
        if (completedMinutes <= prev.activeStopwatch.awardedMinutes) return prev;
        return {
          ...prev,
          activeStopwatch: {
            ...prev.activeStopwatch,
            awardedMinutes: completedMinutes,
          },
        };
      });
      addXp(
        xpToAward,
        minutesToAward === 1
          ? tr.pomodoro.swPersistenceReason
          : formatMsg(tr.pomodoro.swMinutesReason, { minutes: minutesToAward })
      );
    }
  }, [stopwatchTime, sw, setUser, addXp, tr, formatMsg]);

  const togglePomodoro = useCallback(() => {
    const now = new Date();
    const subjectId = selectedSubject?.id ?? activeTimer?.subjectId;
    const subjectName = selectedSubject?.name ?? activeTimer?.subjectName;

    if (isActive) {
      // Pause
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
          subjectId,
          subjectName,
        },
      }));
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
        },
      }));
    }
    setNowMs(now.getTime());
  }, [isActive, activeTimer, timeLeft, mode, sessions, totalDuration, preset, selectedSubject, setUser]);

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
      },
    }));
  }, [defaultTotalForMode, mode, sessions, preset, selectedSubject, setUser]);

  const selectPreset = useCallback(
    (targetPreset: 'custom' | 'deep') => {
      const studySeconds =
        targetPreset === 'deep' ? 50 * 60 : user.pomodoroConfig.studyTime * 60;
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
        },
      }));
    },
    [user.pomodoroConfig.studyTime, selectedSubject, setUser]
  );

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

    const totalMinutes = Math.floor(totalElapsed / 60);
    const remainingMinutesToAward = Math.max(0, totalMinutes - sw.awardedMinutes);
    const remainingXp = remainingMinutesToAward * 2;
    const totalSessionXp = totalMinutes * 2;

    const session: StudySession = {
      id: now.toString(),
      duration: totalElapsed,
      timestamp: new Date(now).toISOString(),
      type: 'stopwatch',
      xpEarnings: totalSessionXp,
      subjectId: selectedSubject?.id ?? sw.subjectId,
      subjectName: selectedSubject?.name ?? sw.subjectName,
    };

    setUser(prev => ({
      ...prev,
      studyTime: prev.studyTime + totalElapsed,
      history: [session, ...prev.history].slice(0, 80),
      activeStopwatch: null,
    }));

    if (remainingXp > 0) {
      addXp(remainingXp, tr.pomodoro.swLoggedReason, true);
    } else if (totalElapsed >= 60) {
      recordStudyActivity();
    }

    notify(formatMsg(tr.pomodoro.savedSessionToast, { duration: formatTime(totalElapsed) }), 'success');
  }, [sw, selectedSubject, setUser, addXp, recordStudyActivity, notify, tr, formatMsg]);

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

      if (e.code === 'Space') {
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
  }, [timerType, togglePomodoro, toggleStopwatch]);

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

  return (
    <div className="space-y-6 pb-8">
      <div className="flex justify-between items-center px-1">
        <ViewHeader
          title={timerType === 'pomodoro' ? tr.pomodoro.focusTitle : tr.pomodoro.stopwatchTitle}
          image={timerType === 'pomodoro' ? '/logo.png' : undefined}
          icon={TimerIcon}
        />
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
      </div>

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
      </div>

      {timerType === 'pomodoro' && (
        <div className="grid grid-cols-2 gap-4">
          <GlassCard
            onClick={() => selectPreset('custom')}
            className={cn(preset === 'custom' && 'neon-border-cyan')}
          >
            <div className="font-bold text-center">
              {user.pomodoroConfig.studyTime} / {user.pomodoroConfig.breakTime} / {configLongBreakMins}
            </div>
            <div className="text-[11px] text-gray-400 text-center font-semibold mt-1">{tr.pomodoro.customPreset}</div>
          </GlassCard>
          <GlassCard
            onClick={() => selectPreset('deep')}
            className={cn(preset === 'deep' && 'neon-border-purple')}
          >
            <div className="font-bold text-center">50 / 10</div>
            <div className="text-[11px] text-gray-400 text-center font-semibold mt-1">{tr.pomodoro.deepPreset}</div>
          </GlassCard>
        </div>
      )}

      {timerType === 'pomodoro' && (
        <div className="space-y-3">
          {/* Toggle for Break Guide when studying */}
          {mode === 'study' && (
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
          {((mode === 'break' || mode === 'longBreak') || manualShowBreakGuide) && (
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

      {/* Recent Focus Sessions */}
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
    </div>
  );
};
