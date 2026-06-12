
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, CheckCircle2, Trash2, Zap, Trophy, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserState, Task } from '@/types';
import { GlassCard, NeonBadge } from './ui/GlassComponents';

interface QuestSystemProps {
  user: UserState;
  setUser: any;
  addXp: (amount: number, reason: string) => void;
  notify: any;
  setIsKeyboardVisible: (v: boolean) => void;
}

export const QuestSystem = ({ user, setUser, addXp, notify, setIsKeyboardVisible }: QuestSystemProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [text, setText] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  const handleAddTask = () => {
    if (!text.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
      difficulty
    };
    setUser((prev: UserState) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    setText('');
    setIsAdding(false);
    notify('Quest initialized 🎯', 'info');
  };

  const completeTask = (taskId: string) => {
    const task = user.tasks.find(t => t.id === taskId);
    if (!task || task.completed) return;

    const xpMap = { easy: 10, medium: 25, hard: 50 };
    const xp = xpMap[task.difficulty];

    setUser((prev: UserState) => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === taskId ? { ...t, completed: true, completedAt: new Date().toISOString() } : t)
    }));

    addXp(xp, `Quest Completed: ${task.text}`);
    
    // Check if daily completion bonus
    const incompleteToday = user.tasks.filter(t => !t.completed && t.id !== taskId).length;
    if (incompleteToday === 0 && user.tasks.length > 0) {
      addXp(100, 'Daily Objective Cleared! 🏆');
      notify('All quests completed! +100 bonus XP', 'success');
    }
  };

  const removeTask = (taskId: string) => {
    setUser((prev: UserState) => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== taskId) }));
  };

  const activeQuests = user.tasks.filter(t => !t.completed);
  const completedQuests = user.tasks.filter(t => t.completed);

  return (
    <section className="space-y-4">
      <div className="flex justify-between items-center px-1">
        <div>
          <h3 className="font-black text-[12px] uppercase tracking-[0.2em] text-cyan-400">Active Missions</h3>
          <p className="text-[8px] text-gray-500 uppercase tracking-widest mt-0.5">Initialize targets for high XP yield</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 glass px-4 py-2 rounded-xl text-[10px] font-black uppercase text-cyan-400 active:scale-95 transition-all"
        >
          <Plus className="w-3 h-3" /> New Target
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GlassCard className="border-cyan-400/20 space-y-4">
              <input 
                value={text}
                onChange={e => setText(e.target.value)}
                onFocus={() => setIsKeyboardVisible(true)}
                onBlur={() => setIsKeyboardVisible(false)}
                placeholder="Target objective name..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-xs focus:border-cyan-400 outline-none transition-all"
                autoFocus
              />
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  {(['easy', 'medium', 'hard'] as const).map(d => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                        difficulty === d ? "bg-cyan-400 text-black shadow-[0_0_15px_rgba(34,211,238,0.3)]" : "glass text-gray-500"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setIsAdding(false)} className="text-[10px] text-gray-500 font-bold uppercase p-2">Cancel</button>
                    <button onClick={handleAddTask} className="neon-bg-cyan text-black px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">Deploy</button>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {activeQuests.length === 0 && !isAdding && (
          <div className="text-center py-12 glass rounded-3xl border border-white/5 opacity-50">
            <Trophy className="w-8 h-8 text-white/5 mx-auto mb-2" />
            <p className="text-[10px] uppercase tracking-widest font-bold">All objectives secured. System idle.</p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {activeQuests.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: i * 0.05 }}
            >
              <GlassCard 
                onClick={() => completeTask(task.id)}
                className="flex items-center justify-between group cursor-pointer border-white/5"
              >
                <div className="flex items-center gap-4">
                  <div className="w-6 h-6 rounded-lg border border-white/20 flex items-center justify-center transition-all group-hover:border-cyan-400 group-hover:shadow-[0_0_10px_rgba(34,211,238,0.2)]">
                    <CheckCircle2 className="w-4 h-4 text-white/10 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">{task.text}</h4>
                    <div className="flex gap-2 mt-1">
                      <NeonBadge color={task.difficulty === 'hard' ? 'pink' : task.difficulty === 'medium' ? 'purple' : 'cyan'}>
                        {task.difficulty} Yield: {task.difficulty === 'hard' ? '+50' : task.difficulty === 'medium' ? '+25' : '+10'} XP
                      </NeonBadge>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={e => { e.stopPropagation(); removeTask(task.id); }}
                  className="p-2 text-gray-800 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>

        {completedQuests.length > 0 && (
          <div className="mt-8 space-y-3 opacity-40">
            <h5 className="text-[8px] font-black uppercase text-gray-600 tracking-[0.4em] pl-1">Completed Today</h5>
            {completedQuests.slice(0, 3).map(task => (
                <div key={task.id} className="flex items-center justify-between glass p-3 rounded-2xl border-white/5 grayscale">
                    <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                        <span className="text-xs font-bold line-through text-gray-500">{task.text}</span>
                    </div>
                    <span className="text-[8px] font-black text-cyan-400/50">SECURED</span>
                </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
