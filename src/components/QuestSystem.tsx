import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, CheckCircle2, Trash2, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserState, Task } from '@/types';
import { getLocalDateKey } from '@/lib/gamification';
import { GlassCard, NeonBadge } from './ui/GlassComponents';
import { useLanguage } from '@/i18n/LanguageContext';

interface QuestSystemProps {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible: (v: boolean) => void;
}

export const QuestSystem = ({ user, setUser, addXp, notify, setIsKeyboardVisible }: QuestSystemProps) => {
  const { tr } = useLanguage();
  const [isAdding, setIsAdding] = useState(false);
  const [text, setText] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  const todayKey = getLocalDateKey();

  const handleAddTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim()) {
      notify(tr.quests.enterTaskError, 'info');
      return;
    }
    const newTask: Task = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
      difficulty,
    };
    setUser(prev => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    setText('');
    setIsAdding(false);
    setIsKeyboardVisible(false);
    notify(tr.quests.questAdded, 'info');
  };

  const completeTask = (taskId: string) => {
    const task = user.tasks.find(t => t.id === taskId);
    if (!task || task.completed) return;

    const xpMap = { easy: 10, medium: 25, hard: 50 };
    const xp = xpMap[task.difficulty];
    const incompleteRemaining = user.tasks.filter(t => !t.completed && t.id !== taskId).length;
    const shouldAwardDailyBonus =
      incompleteRemaining === 0 &&
      user.tasks.length > 0 &&
      user.lastDailyBonusDate !== todayKey;

    setUser(prev => ({
      ...prev,
      lastDailyBonusDate: shouldAwardDailyBonus ? todayKey : prev.lastDailyBonusDate,
      tasks: prev.tasks.map(t =>
        t.id === taskId ? { ...t, completed: true, completedAt: new Date().toISOString() } : t
      ),
    }));

    addXp(xp, `${tr.quests.questReasonPrefix}: ${task.text}`);

    if (shouldAwardDailyBonus) {
      addXp(100, tr.quests.dailyClearedReason);
    }
  };

  const removeTask = (taskId: string) => {
    setUser(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== taskId) }));
  };

  const activeQuests = user.tasks.filter(t => !t.completed);
  const completedToday = user.tasks.filter(t => {
    if (!t.completed || !t.completedAt) return false;
    const d = new Date(t.completedAt);
    return !Number.isNaN(d.getTime()) && getLocalDateKey(d) === todayKey;
  });

  return (
    <section className="space-y-4">
      <div className="flex justify-between items-center px-1 gap-2">
        <div className="min-w-0">
          <h3 className="font-black text-xs tracking-wider text-cyan-400">{tr.quests.activeQuests}</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">{tr.quests.subtitle}</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 glass px-3.5 py-2 rounded-xl text-[11px] font-bold text-cyan-400 active:scale-95 transition-all shrink-0"
        >
          <Plus className="w-3.5 h-3.5" /> {tr.quests.newTarget}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GlassCard className="border-cyan-400/20">
              <form onSubmit={handleAddTask} className="space-y-4">
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onFocus={() => setIsKeyboardVisible(true)}
                  onBlur={() => setIsKeyboardVisible(false)}
                  placeholder={tr.quests.placeholder}
                  style={{ fontSize: '16px' }}
                  className="w-full bg-white/5 border border-white/15 rounded-2xl px-4 py-3.5 text-white focus:border-cyan-400 outline-none transition-all"
                  autoFocus
                />
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <div className="flex gap-1.5">
                    {(['easy', 'medium', 'hard'] as const).map(d => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all',
                          difficulty === d
                            ? 'bg-cyan-400 text-black shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                            : 'glass text-gray-400'
                        )}
                      >
                        {tr.quests.difficulty[d]}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(false);
                        setIsKeyboardVisible(false);
                      }}
                      className="text-[11px] text-gray-400 font-bold px-3 py-2"
                    >
                      {tr.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="neon-bg-cyan text-black px-5 py-2 rounded-xl text-[11px] font-black"
                    >
                      {tr.common.add}
                    </button>
                  </div>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {activeQuests.length === 0 && !isAdding && (
          <div className="text-center py-10 glass rounded-3xl border border-white/5 opacity-75">
            <Trophy className="w-8 h-8 text-white/15 mx-auto mb-2" />
            <p className="text-xs font-semibold text-gray-400">
              {tr.quests.empty}
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {activeQuests.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: i * 0.04 }}
            >
              <GlassCard
                onClick={() => completeTask(task.id)}
                className="flex items-center justify-between gap-3 group cursor-pointer border-white/5"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-6 h-6 shrink-0 rounded-lg border border-white/25 flex items-center justify-center transition-all group-hover:border-cyan-400">
                    <CheckCircle2 className="w-4 h-4 text-white/20 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-white break-words">{task.text}</h4>
                    <div className="flex gap-2 mt-1">
                      <NeonBadge
                        color={task.difficulty === 'hard' ? 'pink' : task.difficulty === 'medium' ? 'purple' : 'cyan'}
                      >
                        {tr.quests.difficulty[task.difficulty]} • {task.difficulty === 'hard' ? '+50' : task.difficulty === 'medium' ? '+25' : '+10'} XP
                      </NeonBadge>
                    </div>
                  </div>
                </div>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    removeTask(task.id);
                  }}
                  aria-label={`${tr.quests.deleteAriaPrefix} ${task.text}`}
                  className="p-2 text-gray-500 hover:text-red-400 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>

        {completedToday.length > 0 && (
          <div className="mt-6 space-y-2.5 opacity-60">
            <h5 className="text-[10px] font-bold text-gray-400 pl-1">
              {tr.quests.completedToday} ({completedToday.length})
            </h5>
            {completedToday.slice(0, 5).map(task => (
              <div
                key={task.id}
                className="flex items-center justify-between glass p-3 rounded-2xl border-white/5 gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-xs font-semibold line-through text-gray-400 truncate">{task.text}</span>
                </div>
                <span className="text-[10px] font-bold text-cyan-400/75 shrink-0">{tr.quests.doneBadge}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
