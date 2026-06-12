
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { differenceInSeconds, parseISO, isAfter } from 'date-fns';
import { Timer, Zap, Trash2 } from 'lucide-react';
import { GlassCard } from './ui/GlassComponents';
import { cn } from '@/lib/utils';

interface LiveCountdownProps {
  exam: {
    id: string;
    subject: string;
    date: string;
    time: string;
    type: string;
  };
  onRemove?: (id: string) => void;
  variant?: 'mini' | 'full';
}

export const LiveCountdown = ({ exam, onRemove, variant = 'full' }: LiveCountdownProps) => {
  const [timeLeft, setTimeLeft] = useState<{ d: number, h: number, m: number, s: number } | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const target = parseISO(exam.date);
    
    const update = () => {
      const now = new Date();
      if (!isAfter(target, now)) {
        setIsFinished(true);
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
        return;
      }
      
      const diff = differenceInSeconds(target, now);
      setTimeLeft({
        d: Math.floor(diff / (24 * 3600)),
        h: Math.floor((diff % (24 * 3600)) / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60
      });
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [exam.date]);

  if (!timeLeft) return null;

  if (variant === 'mini') {
    return (
      <div className="flex items-center gap-2 font-mono text-cyan-400 font-bold">
        {timeLeft.d > 0 && <span>{timeLeft.d}d</span>}
        <span>{String(timeLeft.h).padStart(2, '0')}h</span>
        <span>{String(timeLeft.m).padStart(2, '0')}m</span>
        <span className="text-[10px] opacity-50">{String(timeLeft.s).padStart(2, '0')}s</span>
      </div>
    );
  }

  const isUrgent = timeLeft.d < 7;

  return (
    <GlassCard className={cn(
      "relative overflow-hidden p-6 border-white/5",
      isUrgent && !isFinished ? "neon-border-orange animate-pulse-slow" : "neon-border-cyan"
    )}>
      <div className="absolute top-0 right-0 p-4">
        {onRemove && (
          <button onClick={() => onRemove(exam.id)} className="p-2 text-gray-500 hover:text-red-500 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Circular Animation Rings */}
        <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
                <circle 
                    cx="48" cy="48" r="44" 
                    className="stroke-white/5" 
                    strokeWidth="4" 
                    fill="none" 
                />
                <motion.circle 
                    cx="48" cy="48" r="44" 
                    stroke={isUrgent ? "#fb923c" : "#22d3ee"}
                    strokeWidth="4" 
                    strokeDasharray="276"
                    initial={{ strokeDashoffset: 276 }}
                    animate={{ strokeDashoffset: 276 * (1 - (timeLeft.d / 30)) }} // Example logic
                    fill="none" 
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-white">{timeLeft.d}</span>
                <span className="text-[8px] font-black uppercase text-gray-500 tracking-tighter">Days</span>
            </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
            <Zap className={cn("w-3 h-3", isUrgent ? "text-orange-400" : "text-cyan-400")} />
            <span className={cn("text-[10px] font-black uppercase tracking-[0.3em]", isUrgent ? "text-orange-400" : "text-cyan-400")}>
              {isFinished ? 'MISSION ACTIVE' : isUrgent ? 'CRITICAL OBJECTIVE' : 'FUTURE OBJECTIVE'}
            </span>
          </div>
          <h3 className="text-2xl font-black text-white mb-2">{exam.subject}</h3>
          
          <div className="flex items-center justify-center md:justify-start gap-4">
            <div className="flex flex-col">
              <span className="text-xl font-mono font-black text-white">{String(timeLeft.h).padStart(2, '0')}</span>
              <span className="text-[7px] text-gray-500 uppercase font-black tracking-widest">Hours</span>
            </div>
            <span className="text-gray-700 font-black">:</span>
            <div className="flex flex-col">
              <span className="text-xl font-mono font-black text-white">{String(timeLeft.h).padStart(2, '0')}</span>
              <span className="text-[7px] text-gray-500 uppercase font-black tracking-widest">Mins</span>
            </div>
            <span className="text-gray-700 font-black">:</span>
            <div className="flex flex-col">
              <span className="text-xl font-mono font-black text-cyan-400">{String(timeLeft.s).padStart(2, '0')}</span>
              <span className="text-[7px] text-gray-500 uppercase font-black tracking-widest">Secs</span>
            </div>
          </div>
        </div>
      </div>

      {isUrgent && !isFinished && (
        <div className="mt-4 pt-4 border-t border-orange-500/10 flex items-center justify-between">
           <span className="text-[8px] font-black text-orange-400 uppercase tracking-widest animate-pulse">Panic Mode Engage</span>
           <span className="text-[10px] font-bold text-gray-500 italic">"Every second matters ⚡"</span>
        </div>
      )}
    </GlassCard>
  );
};
