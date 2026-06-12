import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import { 
  Zap, Calendar, History, Trash2, Send, Bot,
  Bookmark as BookmarkIcon, Timer as TimerIcon, 
  LayoutDashboard, BookOpen, BarChart3, User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { INITIAL_STATE, RANKS, TABS } from '@/constants';
import { UserState } from '@/types';


const NeuralPlaceholder = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="min-h-[70vh] flex items-center justify-center px-6"
  >
    <div className="w-full max-w-md">

      <div className="bg-gradient-to-r from-purple-600 to-cyan-500 rounded-3xl p-6 shadow-2xl border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-black/30 flex items-center justify-center">
            <Bot className="w-7 h-7 text-cyan-300" />
          </div>

          <div>
            <h1 className="text-2xl font-black text-white">
              Neural AI
            </h1>
            <p className="text-xs tracking-[0.25em] uppercase text-cyan-100">
              Upcoming Features
            </p>
          </div>
        </div>

        <p className="text-sm text-white/80 leading-relaxed">
          Powerful AI-based study tools are coming soon to your app.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {[
          'AI Study Assistant',
          'Smart Routine Generator',
          'Voice Notes',
          'Neural Quiz Mode',
          'Performance Prediction',
          'Offline AI Support'
        ].map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass rounded-2xl border border-cyan-400/20 px-5 py-4 text-white font-medium"
          >
            ✨ {feature}
          </motion.div>
        ))}
      </div>

      <p className="text-center text-xs text-gray-500 mt-8">
        More features will be added in future updates.
      </p>
    </div>
  </motion.div>
);


// --- Lazy loaded views ---
const Dashboard = lazy(() => import('@/components/views/Dashboard').then(m => ({ default: m.Dashboard })));
const SyllabusView = lazy(() => import('@/components/views/SyllabusView').then(m => ({ default: m.SyllabusView })));
const PomodoroView = lazy(() => import('@/components/views/PomodoroView').then(m => ({ default: m.PomodoroView })));
const AnalyticsView = lazy(() => import('@/components/views/AnalyticsView').then(m => ({ default: m.AnalyticsView })));
const GuideView = lazy(() => import('@/components/views/GuideView').then(m => ({ default: m.GuideView })));
const SettingsView = lazy(() => import('@/components/views/SettingsView').then(m => ({ default: m.SettingsView })));

// --- Shared Components ---

import { LevelUpOverlay } from '@/components/LevelUpOverlay';
import confetti from 'canvas-confetti';

export default function App() {
  const [user, setUser] = useState<UserState>(() => {
    const saved = localStorage.getItem('studyos_user_v2');
    if (!saved) return INITIAL_STATE;
    try {
      const parsed = JSON.parse(saved);
      return { ...INITIAL_STATE, ...parsed };
    } catch {
      return INITIAL_STATE;
    }
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [notification, setNotification] = useState<{ message: string, type: 'xp' | 'info' | 'success' } | null>(null);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('studyos_user_v2', JSON.stringify(user));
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

  const notify = useCallback((message: string, type: 'xp' | 'info' | 'success' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const addXp = useCallback((amount: number, reason: string) => {
    setUser(prev => {
      const oldLevel = Math.floor(prev.xp / 1000) + 1;
      const newXp = prev.xp + amount;
      const newLevel = Math.floor(newXp / 1000) + 1;
      
      if (newLevel > oldLevel) {
        setLevelUp(newLevel);
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#22d3ee', '#818cf8', '#f472b6']
        });
      }
      
      return { ...prev, xp: newXp };
    });
    notify(`+${amount} XP: ${reason}`, 'xp');
  }, [notify]);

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

  return (
    <div className="min-h-screen pb-32 max-w-md mx-auto relative px-4 pt-6 bg-[#030712] text-white selection:bg-cyan-500/30 overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />
      </div>
      
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ y: -50, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -50, opacity: 0, scale: 0.9 }}
            className={cn("fixed top-4 left-1/2 -translate-x-1/2 z-[110] px-6 py-2 rounded-full glass border text-sm font-bold shadow-2xl flex items-center gap-2", 
              notification.type === 'xp' ? "neon-border-purple text-purple-400" : "neon-border-cyan text-cyan-400"
            )}
          >
            {notification.type === 'xp' && <Zap className="w-4 h-4" />}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {levelUp && (
          <LevelUpOverlay level={levelUp} onClose={() => setLevelUp(null)} />
        )}
      </AnimatePresence>

      <main className="relative z-10 px-0.5">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <motion.div 
              animate={{ rotate: 360, scale: [1, 1.2, 1] }} 
              transition={{ duration: 2, repeat: Infinity }}
              className="w-12 h-12 border-t-2 border-cyan-400 rounded-full"
            />
            <p className="text-[10px] font-black uppercase tracking-[0.5em] animate-pulse">Initializing System...</p>
          </div>
        }>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              {activeTab === 'dashboard' && <Dashboard user={user} stats={stats} addXp={addXp} setActiveTab={setActiveTab} setUser={setUser} setIsKeyboardVisible={setIsKeyboardVisible} notify={notify} />}
              {activeTab === 'syllabus' && <SyllabusView user={user} setUser={setUser} addXp={addXp} notify={notify} setIsKeyboardVisible={setIsKeyboardVisible} />}
              {activeTab === 'focus' && <PomodoroView user={user} setUser={setUser} addXp={addXp} notify={notify} setIsKeyboardVisible={setIsKeyboardVisible} />}
          
              {activeTab === 'analytics' && <AnalyticsView user={user} stats={stats} />}
              {activeTab === 'guide' && <GuideView setActiveTab={setActiveTab} />}
              {activeTab === 'settings' && <SettingsView />}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </main>

      <nav className={cn(
        "fixed bottom-4 left-1/2 -translate-x-1/2 w-[92%] glass p-1 z-40 border border-white/10 max-w-md rounded-[2.5rem] shadow-2xl backdrop-blur-3xl transition-all duration-500",
        isKeyboardVisible ? "translate-y-24 opacity-0 pointer-events-none" : "translate-y-0"
      )}>
        <div className="flex justify-between items-center h-16 px-2">
          {TABS.map(tab => (
            <button 
              key={tab.id} 
              onClick={() => setActiveTab(tab.id)} 
              className={cn(
                "relative flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 min-w-[48px]", 
                activeTab === tab.id ? "text-cyan-400 bg-cyan-400/10" : "text-white/40 hover:text-white/60"
              )}
            >
              <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "animate-pulse" : "")} />
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="navGlow"
                  className="absolute inset-0 bg-cyan-400/20 rounded-2xl blur-md -z-10"
                />
              )}
              <span className="text-[7px] font-black uppercase tracking-widest mt-1">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
