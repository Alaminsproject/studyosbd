
import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { BarChart3, Zap, Clock, Brain, TrendingDown, RefreshCcw, AlertCircle } from 'lucide-react';
import { isSameDay, differenceInDays, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { RANKS } from '@/constants';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';

export const AnalyticsView = ({ user, stats }: any) => {
  const data = useMemo(() => {
    /* ... (previous data calculation) */
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { date: d, name: days[d.getDay()], hours: 0, xp: 0 };
    });
    user.history.forEach((session: any) => {
      const d = new Date(session.timestamp);
      const idx = last7Days.findIndex(ld => isSameDay(ld.date, d));
      if (idx !== -1) {
        last7Days[idx].hours += session.duration / 3600;
        last7Days[idx].xp += session.xpEarned || session.xpEarnings;
      }
    });
    return last7Days.map(d => ({ ...d, hours: Number(d.hours.toFixed(1)) }));
  }, [user.history]);

  const weakSubjects = useMemo(() => {
    return user.subjects
      .map((s: any) => {
        const total = s.chapters.length;
        const completed = s.chapters.filter((c: any) => c.completed).length;
        const percent = total > 0 ? (completed / total) * 100 : 100;
        return { ...s, percent };
      })
      .filter((s: any) => s.percent < 50 && s.chapters.length > 0)
      .sort((a: any, b: any) => a.percent - b.percent)
      .slice(0, 3);
  }, [user.subjects]);

  const revisionDue = useMemo(() => {
    const milestones = [1, 3, 7, 30];
    const due: any[] = [];
    user.subjects.forEach((s: any) => {
      s.chapters.forEach((c: any) => {
        if (c.completed && c.completedAt) {
          const daysSince = differenceInDays(new Date(), parseISO(c.completedAt));
          const nextMilestone = milestones.find(m => m >= daysSince);
          if (nextMilestone && daysSince === nextMilestone) {
            due.push({ subject: s.name, chapter: c.name, daysSince, color: s.color });
          }
        }
      });
    });
    return due.slice(0, 5);
  }, [user.subjects]);

  return (
    <div className="space-y-6 pb-20 px-1">
      <ViewHeader title="System Analytics" icon={BarChart3} />
      
      {/* (Previous Rank Card) */}
      <GlassCard className="bg-gradient-to-br from-cyan-900/20 to-purple-900/20 border-white/5 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-400/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 glass rounded-2xl flex items-center justify-center text-2xl shadow-inner">
              {stats.currentRank.icon}
            </div>
            <div>
              <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-[0.2em] mb-1">Current Rank</p>
              <h3 className="text-xl font-bold tracking-tight">{stats.currentRank.name}</h3>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Level {stats.level} Progress</span>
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

      {/* Smart Revision & Weakness Detection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard className="border-orange-500/10">
          <div className="flex items-center gap-2 mb-4">
            <RefreshCcw className="w-4 h-4 text-orange-400" />
            <h4 className="text-[10px] uppercase font-black text-white tracking-widest">Smart Revision Due</h4>
          </div>
          <div className="space-y-3">
            {revisionDue.length === 0 ? (
              <p className="text-[9px] text-gray-600 uppercase italic">No chapters due for neural re-link today.</p>
            ) : (
              revisionDue.map((r, i) => (
                <div key={i} className="flex items-center gap-3 p-2 glass rounded-xl border-white/5">
                  <div className="w-1.5 h-8 rounded-full" style={{ backgroundColor: r.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-white truncate">{r.chapter}</p>
                    <p className="text-[8px] text-gray-500 uppercase truncate">{r.subject} • Day {r.daysSince} Review</p>
                  </div>
                  <div className="text-orange-400 animate-pulse">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>

        <GlassCard className="border-red-500/10">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-4 h-4 text-red-400" />
            <h4 className="text-[10px] uppercase font-black text-white tracking-widest">Weak Subject Detection</h4>
          </div>
          <div className="space-y-3">
            {weakSubjects.length === 0 ? (
              <div className="flex flex-col items-center py-2 opacity-30">
                <Brain className="w-6 h-6 mb-1" />
                <p className="text-[8px] uppercase font-bold">Neural Balance Optimal</p>
              </div>
            ) : (
              weakSubjects.map((s, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-gray-300">{s.name}</span>
                    <span className="text-red-400">{Math.round(s.percent)}% Mastery</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500/50" style={{ width: `${s.percent}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="h-48 pt-6 border-white/5">
        <div className="flex justify-between items-center mb-4 px-2">
            <h4 className="text-[10px] uppercase font-black text-cyan-400 tracking-widest">Weekly Output</h4>
            <span className="text-[9px] text-gray-500 font-mono">ACTIVITY SYNC</span>
        </div>
         <ResponsiveContainer width="100%" height="80%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
            <XAxis dataKey="name" stroke="#555" fontSize={8} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip 
              contentStyle={{ backgroundColor: '#09090b', border: '1px solid #ffffff10', borderRadius: '12px', fontSize: '10px' }}
              itemStyle={{ color: '#22d3ee' }}
              cursor={{ fill: '#ffffff05' }}
            />
            <Bar dataKey="hours" fill="#22d3ee" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      <section className="space-y-4">
        <h4 className="text-[10px] uppercase font-bold text-gray-500 px-1 tracking-widest">Rank Progression</h4>
        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-1 px-1">
          {RANKS.map((r, i) => (
            <div 
              key={i} 
              className={cn(
                "flex-shrink-0 w-28 p-4 rounded-3xl border transition-all duration-500 relative overflow-hidden",
                stats.level >= r.level ? "glass border-cyan-400/30 opacity-100" : "bg-white/5 border-white/5 opacity-40 grayscale"
              )}
            >
              {stats.level >= r.level && (
                <motion.div 
                  animate={{ opacity: [0.1, 0.2, 0.1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className={cn("absolute inset-0", r.bg)}
                />
              )}
              <div className={cn("text-2xl mb-3 relative z-10", stats.level >= r.level ? r.color : "text-gray-600")}>{r.icon}</div>
              <div className="text-[10px] font-black leading-tight uppercase tracking-tighter mb-1 h-6 line-clamp-2 relative z-10">{r.name}</div>
              <div className="text-[8px] text-gray-500 font-mono relative z-10">REQ LVL {r.level}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
