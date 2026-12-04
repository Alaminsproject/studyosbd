import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { differenceInSeconds, parseISO, isAfter } from 'date-fns';
import { Zap, Trash2 } from 'lucide-react';
import { GlassCard } from './ui/GlassComponents';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';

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
  const { tr } = useLanguage();
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const target = parseISO(exam.date);

    const update = () => {
      const now = new Date();
      if (Number.isNaN(target.getTime()) || !isAfter(target, now)) {
        setIsFinished(true);
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
        return;
      }

      setIsFinished(false);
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
        {timeLeft.d > 0 && <span>{timeLeft.d}{tr.common.daysShort}</span>}
        <span>{String(timeLeft.h).padStart(2, '0')}{tr.common.hoursShort}</span>
        <span>{String(timeLeft.m).padStart(2, '0')}{tr.common.minsShort}</span>
        <span className="text-[10px] opacity-50">{String(timeLeft.s).padStart(2, '0')}{tr.common.secsShort}</span>
      </div>
    );
  }

  const isUrgent = timeLeft.d < 7;
  const ringRatio = Math.max(0, Math.min(1, timeLeft.d / 30));
  const displayTitle = exam.subject === exam.type ? (tr.dashboard.examTypes[exam.type] ?? exam.subject) : exam.subject;

  return (
    <GlassCard className={cn(
      "relative overflow-hidden p-5 sm:p-6 border-white/5",
      isUrgent && !isFinished ? "neon-border-orange" : "neon-border-cyan"
    )}>
      <div className="absolute top-0 right-0 p-3">
        {onRemove && (
          <button
            onClick={() => onRemove(exam.id)}
            aria-label={tr.countdown.removeAria}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
        <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="44"
              className="stroke-white/5"
              strokeWidth="4"
              fill="none"
            />
            <motion.circle
              cx="48"
              cy="48"
              r="44"
              stroke={isUrgent ? "#fb923c" : "#22d3ee"}
              strokeWidth="4"
              strokeDasharray="276"
              initial={{ strokeDashoffset: 276 }}
              animate={{ strokeDashoffset: 276 * (1 - ringRatio) }}
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-white">{timeLeft.d}</span>
            <span className="text-[9px] font-bold text-gray-400">{tr.countdown.days}</span>
          </div>
        </div>

        <div className="flex-1 text-center sm:text-left min-w-0">
          <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
            <Zap className={cn("w-3 h-3 shrink-0", isUrgent ? "text-orange-400" : "text-cyan-400")} />
            <span className={cn("text-[10px] font-bold tracking-wider", isUrgent ? "text-orange-400" : "text-cyan-400")}>
              {isFinished ? tr.countdown.examStarted : isUrgent ? tr.countdown.upcomingSoon : tr.countdown.upcomingExam}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white mb-2 truncate">{displayTitle}</h3>

          <div className="flex items-center justify-center sm:justify-start gap-3 sm:gap-4">
            <div className="flex flex-col">
              <span className="text-xl font-mono font-black text-white">{String(timeLeft.h).padStart(2, '0')}</span>
              <span className="text-[9px] text-gray-400 font-bold">{tr.countdown.hours}</span>
            </div>
            <span className="text-gray-700 font-black">:</span>
            <div className="flex flex-col">
              <span className="text-xl font-mono font-black text-white">{String(timeLeft.m).padStart(2, '0')}</span>
              <span className="text-[9px] text-gray-400 font-bold">{tr.countdown.mins}</span>
            </div>
            <span className="text-gray-700 font-black">:</span>
            <div className="flex flex-col">
              <span className="text-xl font-mono font-black text-cyan-400">{String(timeLeft.s).padStart(2, '0')}</span>
              <span className="text-[9px] text-gray-400 font-bold">{tr.countdown.secs}</span>
            </div>
          </div>
        </div>
      </div>

      {isUrgent && !isFinished && (
        <div className="mt-4 pt-3 border-t border-orange-500/15 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold text-orange-400">{tr.countdown.finalStretch}</span>
          <span className="text-[11px] font-medium text-gray-400">{tr.countdown.stayConsistent}</span>
        </div>
      )}
    </GlassCard>
  );
};
