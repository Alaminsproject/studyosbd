
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { 
  Timer as TimerIcon, Edit3, Pause, Play, RefreshCw, Zap, Flame, Square, 
  Droplets, Wind, Sparkles 
} from 'lucide-react';
import { differenceInSeconds, parseISO, addSeconds } from 'date-fns';
import { cn } from '@/lib/utils';
import { UserState, StudySession } from '@/types';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';

export const PomodoroView = ({ user, setUser, addXp, notify, setIsKeyboardVisible }: { user: UserState, setUser: any, addXp: any, notify: any, setIsKeyboardVisible: (visible: boolean) => void }) => {
  const [timerType, setTimerType] = useState<'pomodoro' | 'stopwatch'>('pomodoro');
  const [isConfiguring, setIsConfiguring] = useState(false);
  
  // Custom settings local state
  const [studyMinutes, setStudyMinutes] = useState(user.pomodoroConfig.studyTime);
  const [breakMinutes, setBreakMinutes] = useState(user.pomodoroConfig.breakTime);

  // Stopwatch state
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchActive, setIsStopwatchActive] = useState(false);

  const [timeLeft, setTimeLeft] = useState(() => {
    if (user.activeTimer?.endTime) {
      const diff = differenceInSeconds(parseISO(user.activeTimer.endTime), new Date());
      return Math.max(0, diff);
    }
    return user.activeTimer?.timeLeft ?? user.pomodoroConfig.studyTime * 60;
  });
  const [isActive, setIsActive] = useState(!!user.activeTimer?.endTime);
  const [mode, setMode] = useState<'study' | 'break'>(user.activeTimer?.mode ?? 'study');
  const [sessions, setSessions] = useState(user.activeTimer?.sessions ?? 0);
  const [showBreakSuggestions, setShowBreakSuggestions] = useState(false);
  const [lastSpacePress, setLastSpacePress] = useState(0);

  // Timer Toggle Shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable || target.closest('input, textarea, select, [contenteditable="true"]')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        const now = Date.now();
        if (now - lastSpacePress < 300) return;
        setLastSpacePress(now);

        if (timerType === 'pomodoro') {
          toggleTimer();
        } else {
          setIsStopwatchActive(!isStopwatchActive);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, isStopwatchActive, timerType, lastSpacePress, mode, timeLeft, sessions]);

  // Sync local state to global state for persistence
  const syncToGlobal = useCallback((active: boolean, time: number, m: 'study' | 'break', s: number) => {
    if (timerType === 'stopwatch') return; 
    setUser((prev: UserState) => ({
      ...prev,
      activeTimer: {
        endTime: active ? addSeconds(new Date(), time).toISOString() : null,
        timeLeft: time,
        mode: m,
        sessions: s
      }
    }));
  }, [timerType, setUser]);

  // Stopwatch logic
  useEffect(() => {
    let interval: any = null;
    if (isStopwatchActive && timerType === 'stopwatch') {
      const startTime = Date.now() - (stopwatchTime * 1000);
      interval = setInterval(() => {
        const current = Math.floor((Date.now() - startTime) / 1000);
        setStopwatchTime(current);
        
        if (current > 0 && current % 60 === 0) {
          addXp(2, 'Persistence bonus');
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isStopwatchActive, timerType, stopwatchTime, addXp]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0 && timerType === 'pomodoro') {
      const targetEndTime = addSeconds(new Date(), timeLeft);
      
      interval = setInterval(() => {
        const now = new Date();
        const remaining = Math.max(0, differenceInSeconds(targetEndTime, now));
        
        if (remaining !== timeLeft) {
          setTimeLeft(remaining);
        }

        if (remaining === 0) {
          clearInterval(interval);
        }
      }, 500);
    } else if (timeLeft === 0 && isActive && timerType === 'pomodoro') {
      setIsActive(false);
      if (mode === 'study') {
        addXp(100, 'Focus session complete');
        const newSessions = sessions + 1;
        setSessions(newSessions);
        setMode('break');
        const breakTime = user.pomodoroConfig.breakTime * 60;
        setTimeLeft(breakTime);
        setShowBreakSuggestions(true);
        
        const session: StudySession = {
          id: Date.now().toString(),
          duration: user.pomodoroConfig.studyTime * 60,
          timestamp: new Date().toISOString(),
          type: 'pomodoro',
          xpEarnings: 100
        };
        
        setUser((prev: UserState) => ({ 
          ...prev, 
          studyTime: prev.studyTime + (user.pomodoroConfig.studyTime * 60),
          history: [session, ...prev.history].slice(0, 50),
          activeTimer: {
            endTime: null,
            timeLeft: breakTime,
            mode: 'break',
            sessions: newSessions
          }
        }));
      } else {
        setMode('study');
        const studyTime = user.pomodoroConfig.studyTime * 60;
        setTimeLeft(studyTime);
        setShowBreakSuggestions(false);
        notify('Break over! Back to focus.', 'info');
        setUser((prev: UserState) => ({
          ...prev,
          activeTimer: {
            endTime: null,
            timeLeft: studyTime,
            mode: 'study',
            sessions
          }
        }));
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft === 0, mode, addXp, notify, sessions, timerType, user.pomodoroConfig, setUser]);

  const toggleTimer = () => {
    const newActive = !isActive;
    setIsActive(newActive);
    syncToGlobal(newActive, timeLeft, mode, sessions);
  };

  const resetTimer = () => {
    resetTimerLogic();
  };

  const resetTimerLogic = () => {
    setIsActive(false);
    const newTime = mode === 'study' ? user.pomodoroConfig.studyTime * 60 : user.pomodoroConfig.breakTime * 60;
    setTimeLeft(newTime);
    syncToGlobal(false, newTime, mode, sessions);
  };

  const saveConfig = () => {
    setUser((prev: UserState) => ({
      ...prev,
      pomodoroConfig: {
        studyTime: studyMinutes,
        breakTime: breakMinutes
      }
    }));
    if (!isActive) {
      setTimeLeft(mode === 'study' ? studyMinutes * 60 : breakMinutes * 60);
    }
    setIsConfiguring(false);
    notify('Timer settings saved', 'success');
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center px-1">
        <ViewHeader 
          title={timerType === 'pomodoro' ? "Focus OS" : "Stopwatch"} 
          image={timerType === 'pomodoro' ? "https://i.ibb.co.com/QF4Fy1Cx/logo.png" : undefined}
          icon={TimerIcon} 
        />
        <div className="flex gap-2">
          <button 
            onClick={() => setIsConfiguring(true)}
            className="p-2 glass rounded-full"
          >
            <Edit3 className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      <div className="flex glass p-1 rounded-2xl mx-1">
        <button 
          onClick={() => setTimerType('pomodoro')}
          className={cn(
            "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
            timerType === 'pomodoro' ? "bg-white/10 text-white" : "text-gray-500"
          )}
        >
          Pomodoro
        </button>
        <button 
          onClick={() => setTimerType('stopwatch')}
          className={cn(
            "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
            timerType === 'stopwatch' ? "bg-white/10 text-white" : "text-gray-500"
          )}
        >
          Stopwatch
        </button>
      </div>

      {isConfiguring && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <GlassCard className="w-full max-w-xs space-y-4">
            <h3 className="text-white font-bold text-center mb-2">Timer Configuration</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] text-gray-500 uppercase font-bold">Study (Min)</label>
                <input 
                  type="number" 
                  value={studyMinutes}
                  onChange={e => setStudyMinutes(Number(e.target.value))}
                  onFocus={() => setIsKeyboardVisible(true)}
                  onBlur={() => setIsKeyboardVisible(false)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:border-cyan-400 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] text-gray-500 uppercase font-bold">Break (Min)</label>
                <input 
                  type="number" 
                  value={breakMinutes}
                  onChange={e => setBreakMinutes(Number(e.target.value))}
                  onFocus={() => setIsKeyboardVisible(true)}
                  onBlur={() => setIsKeyboardVisible(false)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:border-green-400 outline-none"
                />
              </div>
            </div>
      <div className="flex gap-2 pt-2">
        <button 
          onClick={saveConfig}
          className="flex-1 neon-bg-cyan text-black font-bold py-3 rounded-xl text-sm"
        >
          প্রয়োগ করো (Apply)
        </button>
        <button 
          onClick={() => setIsConfiguring(false)}
          className="px-4 glass rounded-xl text-sm"
        >
          বাতিল (Cancel)
        </button>
      </div>
          </GlassCard>
        </div>
      )}

      <div className="flex flex-col items-center">
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            <circle 
              cx="128" cy="128" r="120" 
              className="fill-none stroke-white/5 stroke-[8]" 
            />
            {timerType === 'pomodoro' ? (
              <motion.circle 
                cx="128" cy="128" r="120" 
                className={cn("fill-none stroke-[8]", mode === 'study' ? 'stroke-cyan-500' : 'stroke-green-500')}
                strokeDasharray={2 * Math.PI * 120}
                animate={{ strokeDashoffset: (2 * Math.PI * 120) * (1 - timeLeft / (mode === 'study' ? user.pomodoroConfig.studyTime * 60 : user.pomodoroConfig.breakTime * 60)) }}
                style={{ strokeLinecap: 'round' }}
              />
            ) : (
              <motion.circle 
                cx="128" cy="128" r="120" 
                className="fill-none stroke-[8] stroke-purple-500"
                strokeDasharray={2 * Math.PI * 120}
                animate={{ strokeDashoffset: (2 * Math.PI * 120) * (1 - (stopwatchTime % 60) / 60) }}
                style={{ strokeLinecap: 'round' }}
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs uppercase tracking-[0.3em] text-gray-500 mb-2">
              {timerType === 'pomodoro' ? mode : 'Elapsed'}
            </span>
            <span className="text-6xl font-bold font-mono tracking-tighter">
              {formatTime(timerType === 'pomodoro' ? timeLeft : stopwatchTime)}
            </span>
            {timerType === 'pomodoro' ? (
              <span className="text-xs text-cyan-400 mt-4 flex items-center gap-1">
                <Zap className="w-3 h-3" /> Session #{sessions + 1}
              </span>
            ) : (
              <span className="text-xs text-purple-400 mt-4 flex items-center gap-1">
                <Flame className="w-3 h-3" /> +2 XP / min
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-4 mt-8">
          {timerType === 'pomodoro' ? (
            <>
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={toggleTimer}
                className={cn(
                  "px-10 py-3 rounded-2xl font-bold uppercase tracking-widest transition-all",
                  isActive ? "glass text-white" : "neon-bg-cyan text-black"
                )}
              >
                {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </motion.button>
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={resetTimerLogic}
                className="p-3 glass rounded-2xl"
              >
                <RefreshCw className="w-6 h-6 text-gray-400" />
              </motion.button>
            </>
          ) : (
            <>
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsStopwatchActive(!isStopwatchActive)}
                className={cn(
                  "px-10 py-3 rounded-2xl font-bold uppercase tracking-widest transition-all",
                  isStopwatchActive ? "glass text-white" : "neon-bg-purple text-black"
                )}
              >
                {isStopwatchActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </motion.button>
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (isStopwatchActive) {
                    const session: StudySession = {
                      id: Date.now().toString(),
                      duration: stopwatchTime,
                      timestamp: new Date().toISOString(),
                      type: 'stopwatch',
                      xpEarnings: Math.floor(stopwatchTime / 60) * 2
                    };
                    setUser((prev: UserState) => ({
                      ...prev,
                      studyTime: prev.studyTime + stopwatchTime,
                      history: [session, ...prev.history].slice(0, 50)
                    }));
                  }
                  setIsStopwatchActive(false);
                  setStopwatchTime(0);
                }}
                className="p-3 glass rounded-2xl"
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
            onClick={() => { 
              setMode('study'); 
              const t = user.pomodoroConfig.studyTime * 60;
              setTimeLeft(t); 
              setIsActive(false);
              syncToGlobal(false, t, 'study', sessions);
            }}
            className={cn(mode === 'study' && "neon-border-cyan")}
          >
            <div className="font-bold text-center">{user.pomodoroConfig.studyTime} / {user.pomodoroConfig.breakTime}</div>
            <div className="text-[10px] text-gray-500 text-center uppercase tracking-widest mt-1">Custom</div>
          </GlassCard>
          <GlassCard 
            onClick={() => { 
              setMode('study'); 
              const t = 50 * 60;
              setTimeLeft(t); 
              setIsActive(false); 
              syncToGlobal(false, t, 'study', sessions);
            }}
            className={cn(mode === 'study' && timeLeft === 50 * 60 && "neon-border-purple")}
          >
            <div className="font-bold text-center">50 / 10</div>
            <div className="text-[10px] text-gray-500 text-center uppercase tracking-widest mt-1">Deep Focus</div>
          </GlassCard>
        </div>
      )}

      {showBreakSuggestions && mode === 'break' && timerType === 'pomodoro' && (
        <motion.section 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h3 className="font-semibold text-sm uppercase tracking-wider">Active Break Protocol</h3>
          </div>
          <div className="grid grid-cols-1 gap-2">
             {[
               { icon: <Droplets className="w-5 h-5" />, text: "Hydration Sync", desc: "Drink 250ml water" },
               { icon: <Wind className="w-5 h-5" />, text: "Oxygen Flush", desc: "10 deep breaths" }
             ].map((s, i) => (
              <GlassCard key={i} className="flex items-center gap-4 py-3">
                <div className="p-2 glass rounded-lg text-cyan-400">{s.icon}</div>
                <div>
                  <div className="text-sm font-bold">{s.text}</div>
                  <div className="text-[10px] text-gray-500 uppercase">{s.desc}</div>
                </div>
              </GlassCard>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
};
