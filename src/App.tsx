import React, { Component, useState, useEffect, useCallback, useMemo, useRef, Suspense, lazy } from 'react';
import { Settings, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { cn } from '@/lib/utils';
import { INITIAL_STATE, RANKS, TABS } from '@/constants';
import { ActiveFocusMission, FocusPreset, UserState } from '@/types';
import { LevelUpOverlay } from '@/components/LevelUpOverlay';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { QuickTipsWidget, QuickTipsTab } from '@/components/QuickTipsWidget';
import { Dashboard } from '@/components/views/Dashboard';
import { SyllabusView } from '@/components/views/SyllabusView';
import { PomodoroView } from '@/components/views/PomodoroView';
import {
  applyStudyActivityToStreak,
  completeActivePomodoroIfDue,
  evaluateAchievements,
  getLocalDateKey,
  hydrateUserState,
  reconcileStreakForToday,
} from '@/lib/gamification';
import { useLanguage } from '@/i18n/LanguageContext';
import { playPomodoroAlarm } from '@/lib/audioAlarm';
import { CharacterOnboardingModal } from '@/components/character/CharacterOnboardingModal';
import { findNewlyUnlockedCustomizations, getResolvedCharacterState } from '@/lib/characterSystem';

function lazyWithRetry<P extends object>(
  importer: () => Promise<{ default: React.ComponentType<P> }>
): React.FC<P> {
  let LazyComponent = lazy(() => loadWithRetry(importer));

  async function loadWithRetry(
    fn: () => Promise<{ default: React.ComponentType<P> }>
  ): Promise<{ default: React.ComponentType<P> }> {
    const delays = [250, 600];
    let lastError: unknown;
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        if (attempt < delays.length) {
          await new Promise(resolve => window.setTimeout(resolve, delays[attempt]));
        }
      }
    }
    // Reset cached lazy wrapper so subsequent renders/retries can attempt a fresh import
    LazyComponent = lazy(() => loadWithRetry(importer));
    throw lastError;
  }

  return function ResilientLazyView(props: P) {
    return <LazyComponent {...props} />;
  };
}

class ViewErrorBoundary extends Component<
  { children: React.ReactNode; resetKey: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; resetKey: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[45vh] px-6 text-center gap-4">
          <div className="glass rounded-2xl p-5 border border-white/10 max-w-xs space-y-3">
            <p className="text-sm font-bold text-white">Failed to load view</p>
            <p className="text-xs text-gray-400">Please retry or refresh the app.</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false })}
                className="flex-1 py-2.5 px-4 glass text-white font-bold text-xs rounded-xl border border-white/15"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 py-2.5 px-4 neon-bg-cyan text-black font-black text-xs rounded-xl"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Lazy loaded secondary views ---
const AnalyticsView = lazyWithRetry(() => import('@/components/views/AnalyticsView').then(m => ({ default: m.AnalyticsView })));
const CommunityView = lazyWithRetry(() => import('@/components/views/CommunityView').then(m => ({ default: m.CommunityView })));
const SettingsView = lazyWithRetry(() => import('@/components/views/SettingsView').then(m => ({ default: m.SettingsView })));
const AppSettingsView = lazyWithRetry(() => import('@/components/views/AppSettingsView').then(m => ({ default: m.AppSettingsView })));
const CharacterView = lazyWithRetry(() => import('@/components/views/CharacterView').then(m => ({ default: m.CharacterView })));

export default function App() {
  const { language, tr, formatMsg } = useLanguage();
  const [user, setUser] = useState<UserState>(() => {
    try {
      const saved = localStorage.getItem('studyos_user_v2');
      if (!saved) return INITIAL_STATE;
      const parsed = JSON.parse(saved);
      const hydrated = hydrateUserState(parsed);
      return reconcileStreakForToday(hydrated);
    } catch {
      return INITIAL_STATE;
    }
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const previousTabRef = useRef('dashboard');
  const [studySection, setStudySection] = useState<'planner' | 'syllabus' | 'routine' | 'extracurricular' | 'quiz'>('syllabus');
  const [notification, setNotification] = useState<{ message: string; type: 'xp' | 'info' | 'success' } | null>(null);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isQuickTipsOpen, setIsQuickTipsOpen] = useState(false);
  const [quickTipsCategory, setQuickTipsCategory] = useState<QuickTipsTab>('howToUse');
  const notifyTimerRef = useRef<number | null>(null);
  const userRef = useRef<UserState>(user);
  userRef.current = user;
  const prevLevelRef = useRef<number>(Math.floor(user.xp / 1000) + 1);
  const lastStreakToastDateRef = useRef<string | null>(null);
  const lastCompletedTimerEndRef = useRef<string | null>(null);

  const openAppSettings = useCallback(() => {
    setActiveTab(curr => {
      if (curr === 'app_settings') {
        return previousTabRef.current || 'dashboard';
      }
      previousTabRef.current = curr;
      return 'app_settings';
    });
  }, []);

  // Persistence
  useEffect(() => {
    try {
      localStorage.setItem('studyos_user_v2', JSON.stringify(user));
    } catch {
      // Ignore storage quota or restricted context errors
    }
  }, [user]);

  // Viewport Height Fix for mobile
  useEffect(() => {
    const updateHeight = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    };
    window.addEventListener('resize', updateHeight);
    updateHeight();
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  // Verify Firestore reachability once on startup only if Firebase env vars are configured
  useEffect(() => {
    const hasEnv =
      Boolean(import.meta.env?.VITE_FIREBASE_API_KEY) &&
      Boolean(import.meta.env?.VITE_FIREBASE_PROJECT_ID) &&
      Boolean(import.meta.env?.VITE_FIREBASE_APP_ID);
    if (!hasEnv) return;
    import('@/lib/firebase')
      .then(mod => {
        if (mod.isFirebaseConfigured()) {
          void mod.testFirestoreConnection();
        }
      })
      .catch(() => {
        // Ignore optional connectivity probe failure
      });
  }, []);

  const notify = useCallback((message: string, type: 'xp' | 'info' | 'success' = 'info') => {
    setNotification({ message, type });
    if (notifyTimerRef.current) {
      window.clearTimeout(notifyTimerRef.current);
    }
    notifyTimerRef.current = window.setTimeout(() => setNotification(null), 3000);
  }, []);

  const triggerLevelCelebration = useCallback((newLevel: number) => {
    setLevelUp(newLevel);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#22d3ee', '#818cf8', '#f472b6']
    });
  }, []);

  // Trigger Level-Up celebration reliably across XP changes (React 19 safe)
  useEffect(() => {
    const currentLevel = Math.floor(user.xp / 1000) + 1;
    if (currentLevel > prevLevelRef.current) {
      triggerLevelCelebration(currentLevel);
    }
    prevLevelRef.current = currentLevel;
  }, [user.xp, triggerLevelCelebration]);

  const addXp = useCallback((amount: number, reason: string, countsForStreak: boolean = true) => {
    if (amount <= 0) return;

    const snapshot = userRef.current;
    const today = getLocalDateKey();
    let freezeUsed = false;
    let streakIncreased = false;

    if (countsForStreak && lastStreakToastDateRef.current !== today) {
      const streakPreview = applyStudyActivityToStreak({ ...snapshot, xp: snapshot.xp + amount });
      freezeUsed = streakPreview.freezeUsed;
      streakIncreased = streakPreview.streakIncreased;
      if (freezeUsed || streakIncreased) {
        lastStreakToastDateRef.current = today;
      }
    }

    setUser(prev => {
      const baseNext: UserState = { ...prev, xp: prev.xp + amount };
      if (!countsForStreak) {
        return baseNext;
      }
      return applyStudyActivityToStreak(baseNext).user;
    });

    if (freezeUsed) {
      notify(formatMsg(tr.app.xpToastStreakFreeze, { amount, reason }), 'xp');
    } else if (streakIncreased) {
      notify(formatMsg(tr.app.xpToastStreakUpdated, { amount, reason }), 'xp');
    } else {
      notify(formatMsg(tr.app.xpToastSimple, { amount, reason }), 'xp');
    }
  }, [notify, formatMsg, tr]);

  const recordStudyActivity = useCallback(() => {
    setUser(prev => applyStudyActivityToStreak(prev).user);
  }, []);

  // Reconcile daily streak on visibility change / across midnight
  useEffect(() => {
    const checkDateChange = () => {
      setUser(prev => reconcileStreakForToday(prev));
    };
    const interval = window.setInterval(checkDateChange, 60_000);
    document.addEventListener('visibilitychange', checkDateChange);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', checkDateChange);
    };
  }, []);

  // Background Pomodoro completion check (works across all tabs and inactive browser tabs)
  useEffect(() => {
    if (!user.activeTimer?.endTime) return;

    const checkPomodoro = () => {
      const currentUser = userRef.current;
      const endTime = currentUser.activeTimer?.endTime;
      if (!endTime || lastCompletedTimerEndRef.current === endTime) return;

      const now = new Date();
      const preview = completeActivePomodoroIfDue(currentUser, now);
      if (!preview.completedMode) return;

      lastCompletedTimerEndRef.current = endTime;

      setUser(prev => {
        const result = completeActivePomodoroIfDue(prev, now);
        return result.completedMode ? result.user : prev;
      });

      if (preview.completedMode === 'study') {
        playPomodoroAlarm('study_done');
        notify(formatMsg(tr.app.focusCompleteToast, { xp: preview.awardedXp }), 'xp');
      } else if (preview.completedMode === 'longBreak') {
        playPomodoroAlarm('break_done');
        notify(tr.app.longBreakCompleteToast, 'info');
      } else if (preview.completedMode === 'break') {
        playPomodoroAlarm('break_done');
        notify(tr.app.breakCompleteToast, 'info');
      }
    };

    checkPomodoro();
    const interval = window.setInterval(checkPomodoro, 1000);
    document.addEventListener('visibilitychange', checkPomodoro);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', checkPomodoro);
    };
  }, [user.activeTimer?.endTime, notify, formatMsg, tr]);

  // Evaluate and unlock achievements automatically when qualifying state changes
  useEffect(() => {
    const result = evaluateAchievements(user);
    if (result.newlyUnlocked.length === 0) return;

    setUser(result.user);

    const first = result.newlyUnlocked[0];
    const localizedName = tr.analytics.achievements[first.id]?.name ?? first.name;
    notify(formatMsg(tr.app.achievementUnlockedToast, { name: localizedName, xp: first.xp }), 'success');
  }, [user, notify, formatMsg, tr]);

  // Detect newly unlocked character cosmetic customizations and notify encouragingly
  useEffect(() => {
    const charState = getResolvedCharacterState(user);
    if (!charState.onboarded) return;
    const newlyUnlocked = findNewlyUnlockedCustomizations(user);
    if (newlyUnlocked.length === 0) return;

    const newKeys = newlyUnlocked.map(item => item.key);
    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      return {
        ...prev,
        character: {
          ...prevChar,
          seenUnlockIds: Array.from(new Set([...(prevChar.seenUnlockIds ?? []), ...newKeys])),
        },
      };
    });

    const firstItem = newlyUnlocked[0];
    const itemName = language === 'bn' ? firstItem.nameBn : firstItem.nameEn;
    notify(formatMsg(tr.character.newUnlockToast, { name: itemName }), 'success');
  }, [user, language, notify, formatMsg, tr]);

  const stats = useMemo(() => {
    const level = Math.floor(user.xp / 1000) + 1;
    const progressToNextLevel = Math.floor((user.xp % 1000) / 10);
    const studyHours = (user.studyTime / 3600).toFixed(1);
    const currentRank = RANKS.reduce((prev, curr) => (level >= curr.level ? curr : prev), RANKS[0]);

    let totalChapters = 0;
    let completedChapters = 0;
    user.subjects.forEach(s => {
      totalChapters += s.chapters.length;
      completedChapters += s.chapters.filter(c => c.completed).length;
    });
    const overallProgress = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

    return { level, progressToNextLevel, studyHours, currentRank, overallProgress };
  }, [user]);

  const openStudySection = useCallback((section: 'planner' | 'syllabus' | 'routine' | 'extracurricular' | 'quiz') => {
    setStudySection(section);
    setActiveTab('syllabus');
  }, []);

  const openQuickTips = useCallback((tab: QuickTipsTab = 'howToUse') => {
    setQuickTipsCategory(tab);
    setIsQuickTipsOpen(true);
  }, []);

  const startMissionFocus = useCallback((mission: ActiveFocusMission) => {
    const est = mission.estimatedMinutes || 15;
    const preset: FocusPreset =
      est <= 12 ? 'starter_10' : est <= 20 ? 'starter_15' : 'custom';
    const durationSeconds =
      preset === 'starter_10'
        ? 10 * 60
        : preset === 'starter_15'
        ? 15 * 60
        : Math.max(10, Math.min(180, est)) * 60;

    setUser(prev => {
      const matchedSubject = prev.subjects.find(
        s => s.name.trim().toLowerCase() === mission.subject.trim().toLowerCase()
      );
      return {
        ...prev,
        activeTimer: {
          endTime: null,
          timeLeft: durationSeconds,
          mode: 'study',
          sessions: prev.activeTimer?.sessions ?? 0,
          totalDuration: durationSeconds,
          preset,
          subjectId: matchedSubject?.id,
          subjectName: matchedSubject?.name ?? mission.subject,
          mission,
        },
      };
    });
    setActiveTab('focus');
  }, []);

  return (
    <div className="min-h-screen pb-32 max-w-md mx-auto relative px-4 pt-6 app-shell-bg selection:bg-cyan-500/30 overflow-x-hidden transition-colors duration-300">
      <div className="bg-decorations">
        <div className="glow-cyan" />
        <div className="glow-purple" />
        <div className="grid-pattern" />
      </div>

      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ y: -50, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -50, opacity: 0, scale: 0.9 }}
            className={cn(
              "fixed top-4 left-1/2 -translate-x-1/2 z-[110] px-4 py-2.5 rounded-2xl glass border text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 max-w-[92vw] text-center",
              notification.type === 'xp'
                ? "neon-border-purple text-purple-300"
                : notification.type === 'success'
                ? "neon-border-green text-emerald-300"
                : "neon-border-cyan text-cyan-300"
            )}
          >
            {notification.type === 'xp' && <Zap className="w-4 h-4 shrink-0" />}
            <span className="leading-snug break-words">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {levelUp && (
          <LevelUpOverlay
            level={levelUp}
            character={getResolvedCharacterState(user)}
            onClose={() => setLevelUp(null)}
          />
        )}
      </AnimatePresence>

      {!user.character?.onboarded && (
        <CharacterOnboardingModal
          user={user}
          setUser={setUser}
          notify={notify}
          setIsKeyboardVisible={setIsKeyboardVisible}
        />
      )}

      <header className="relative z-10 flex items-center justify-between gap-2 pb-3 mb-2 border-b border-white/10">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2.5 min-h-[44px] pr-2 text-left rounded-xl hover:opacity-90 transition-opacity"
        >
          <img
            src="/logo.png"
            alt="StudyOS"
            className="w-8 h-8 rounded-xl object-contain shrink-0 shadow-lg border border-cyan-400/25 bg-slate-900/60 p-0.5"
          />
          <div className="leading-tight">
            <span className="text-sm font-black tracking-tight text-white block">StudyOS</span>
            <span className="text-[9px] font-semibold text-gray-400 block">{tr.settings.headerSubtitle}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={openAppSettings}
          aria-label={tr.settings.openAria}
          aria-pressed={activeTab === 'app_settings'}
          className={cn(
            'min-w-[44px] min-h-[44px] px-3 rounded-2xl glass border flex items-center justify-center gap-1.5 text-xs font-bold transition-all',
            activeTab === 'app_settings'
              ? 'border-cyan-400/60 text-cyan-300 theme-primary-bg-soft'
              : 'border-white/15 text-gray-300 hover:text-white hover:bg-white/10'
          )}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span className="text-[11px] font-bold">{tr.settings.shortLabel}</span>
        </button>
      </header>

      <main className="relative z-10 px-0.5">
        <OfflineIndicator />
        <ViewErrorBoundary resetKey={activeTab}>
          <Suspense
            fallback={
              <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <motion.div
                  animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-12 h-12 border-t-2 border-cyan-400 rounded-full"
                />
                <p className="text-[11px] font-bold tracking-wider animate-pulse">{tr.app.loading}</p>
              </div>
            }
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14, ease: 'easeOut' }}
              >
                {activeTab === 'dashboard' && (
                  <Dashboard
                    user={user}
                    stats={stats}
                    addXp={addXp}
                    setActiveTab={setActiveTab}
                    openStudySection={openStudySection}
                    openQuickTips={openQuickTips}
                    onStartMissionFocus={startMissionFocus}
                    setUser={setUser}
                    setIsKeyboardVisible={setIsKeyboardVisible}
                    notify={notify}
                  />
                )}
                {activeTab === 'syllabus' && (
                  <SyllabusView
                    user={user}
                    setUser={setUser}
                    addXp={addXp}
                    notify={notify}
                    setIsKeyboardVisible={setIsKeyboardVisible}
                    activeSection={studySection}
                    setActiveSection={setStudySection}
                    onStartMissionFocus={startMissionFocus}
                  />
                )}
                {activeTab === 'focus' && (
                  <PomodoroView
                    user={user}
                    setUser={setUser}
                    addXp={addXp}
                    recordStudyActivity={recordStudyActivity}
                    notify={notify}
                    setIsKeyboardVisible={setIsKeyboardVisible}
                  />
                )}
                {activeTab === 'analytics' && (
                  <AnalyticsView
                    user={user}
                    setUser={setUser}
                    addXp={addXp}
                    notify={notify}
                    stats={stats}
                    setIsKeyboardVisible={setIsKeyboardVisible}
                    onOpenCharacter={() => setActiveTab('character')}
                  />
                )}
                {activeTab === 'character' && (
                  <CharacterView
                    user={user}
                    setUser={setUser}
                    onBack={() => setActiveTab('dashboard')}
                    notify={notify}
                    setIsKeyboardVisible={setIsKeyboardVisible}
                  />
                )}
                {activeTab === 'community' && (
                  <CommunityView notify={notify} setIsKeyboardVisible={setIsKeyboardVisible} />
                )}
                {activeTab === 'settings' && <SettingsView />}
                {activeTab === 'app_settings' && (
                  <AppSettingsView onBack={() => setActiveTab(previousTabRef.current || 'dashboard')} />
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </ViewErrorBoundary>
      </main>

      <nav
        className={cn(
          "fixed bottom-3 left-1/2 -translate-x-1/2 w-[94%] glass p-1 z-40 border border-white/10 max-w-md rounded-[2.25rem] shadow-2xl backdrop-blur-3xl transition-all duration-300",
          isKeyboardVisible ? "translate-y-28 opacity-0 pointer-events-none" : "translate-y-0"
        )}
      >
        <div className="flex justify-between items-center h-15 px-1 gap-0.5">
          {TABS.map(tab => {
            const label = tr.nav[tab.id as keyof typeof tr.nav] ?? tab.label;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                aria-label={label}
                className={cn(
                  "relative flex-1 flex flex-col items-center justify-center py-2 px-0.5 rounded-2xl transition-all duration-300 min-w-[44px]",
                  activeTab === tab.id ? "text-cyan-400 theme-primary-bg-soft" : "text-white/45 hover:text-white/75"
                )}
              >
                <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "scale-105" : "")} />
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="navGlow"
                    className="absolute inset-0 bg-cyan-400/15 rounded-2xl blur-md -z-10"
                  />
                )}
                <span className="text-[9px] font-bold mt-1 whitespace-nowrap leading-tight tracking-normal">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <QuickTipsWidget
        isOpen={isQuickTipsOpen}
        activeCategory={quickTipsCategory}
        onSetOpen={setIsQuickTipsOpen}
        onSetCategory={setQuickTipsCategory}
        hideFloatingButton={
          isKeyboardVisible ||
          activeTab === 'app_settings' ||
          activeTab === 'character' ||
          !user.character?.onboarded
        }
      />
    </div>
  );
}
