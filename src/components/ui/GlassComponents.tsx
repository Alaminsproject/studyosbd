
import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export const GlassCard = ({ children, className, onClick, style, noHover }: any) => (
  <motion.div 
    whileHover={onClick && !noHover ? { scale: 0.985, backgroundColor: 'rgba(255,255,255,0.08)' } : {}}
    whileTap={onClick ? { scale: 0.97 } : {}}
    onClick={onClick}
    className={cn("glass rounded-[2rem] p-5 transition-all duration-300", className)}
    style={style}
  >
    {children}
  </motion.div>
);

export const ViewHeader = ({ title, icon: Icon, image }: any) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="p-2 glass rounded-xl overflow-hidden flex items-center justify-center w-10 h-10">
      {image ? (
        <img src={image} alt="Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
      ) : (
        <Icon className="w-6 h-6 text-cyan-400" />
      )}
    </div>
    <h2 className="text-2xl font-bold font-sans tracking-tight">{title}</h2>
  </div>
);

export const NeonBadge = ({ children, color = 'cyan' }: { children: React.ReactNode, color?: 'cyan' | 'purple' | 'pink' | 'orange' }) => {
  const colors = {
    cyan: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]',
    purple: 'border-purple-400/30 bg-purple-400/10 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.2)]',
    pink: 'border-pink-400/30 bg-pink-400/10 text-pink-400 shadow-[0_0_10px_rgba(236,72,153,0.2)]',
    orange: 'border-orange-400/30 bg-orange-400/10 text-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.2)]',
  };
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider border", colors[color])}>
      {children}
    </span>
  );
};
