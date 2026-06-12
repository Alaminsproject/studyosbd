
import React from 'react';
import { motion } from 'motion/react';
import { Globe, Facebook, ExternalLink, Activity, Trash2 } from 'lucide-react';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';

export const SettingsView = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-6 pb-20 px-1"
  >
    <ViewHeader title="Developer Link" icon={Globe} />
    
    <GlassCard className="text-center py-10 relative overflow-hidden group border-white/5">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500" />
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent pointer-events-none" />
      
      <motion.div 
        whileHover={{ scale: 1.05, rotate: 2 }}
        className="w-28 h-28 rounded-[2rem] bg-gradient-to-br from-cyan-400 to-purple-500 p-[3px] mx-auto mb-6 shadow-2xl shadow-cyan-500/30 relative z-10"
      >
         <div className="w-full h-full rounded-[1.85rem] bg-black overflow-hidden flex items-center justify-center border border-white/10">
            <img 
              src="https://i.ibb.co.com/FbxQcvMj/profile.jpg" 
              alt="Abdullah Al Mamun" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
              referrerPolicy="no-referrer" 
            />
         </div>
      </motion.div>

      <div className="relative z-10 space-y-1">
        <h3 className="font-black text-2xl italic tracking-tight text-white">Abdullah Al Mamun</h3>
        <p className="text-[10px] text-cyan-400 font-black uppercase tracking-[0.4em]">Integrated Systems Architect</p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 px-4">
        <div className="glass p-3 rounded-2xl border-white/5">
          <p className="text-[8px] text-gray-500 uppercase tracking-widest mb-1">Status</p>
          <p className="text-xs font-bold text-gray-200">Student Developer</p>
        </div>
        <div className="glass p-3 rounded-2xl border-white/5">
          <p className="text-[8px] text-gray-500 uppercase tracking-widest mb-1">Batch</p>
          <p className="text-xs font-bold text-gray-200">HSC 2026</p>
        </div>
      </div>

      <div className="mt-8 px-6 space-y-4">
        <motion.a 
          href="https://www.facebook.com/abdullah.al.mamun.931420"
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(34, 211, 238, 0.4)' }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center justify-center gap-3 w-full py-4 bg-[#1877F2]/10 border border-[#1877F2]/20 rounded-2xl text-[#1877F2] font-black uppercase tracking-[0.2em] text-[10px] transition-all"
        >
          <Facebook className="w-4 h-4" />
          Connect on Facebook
          <ExternalLink className="w-3 h-3 opacity-50" />
        </motion.a>

        <p className="text-[9px] text-gray-400 italic">“Made with passion for students”</p>
      </div>

      <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-1">
          <p className="text-[8px] text-gray-500 uppercase tracking-tighter">Region</p>
          <div className="flex items-center gap-1.5 grayscale opacity-60">
            <span className="text-xs">🇧🇩</span>
            <span className="text-[10px] font-bold">Bangladesh</span>
          </div>
        </div>
        <div className="w-px h-8 bg-white/5" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-[8px] text-gray-500 uppercase tracking-tighter">Identity</p>
          <div className="flex items-center gap-1.5 opacity-60">
            <img src="https://i.ibb.co.com/QF4Fy1Cx/logo.png" className="w-4 h-4 rounded" referrerPolicy="no-referrer" />
            <span className="text-[10px] font-bold italic">StudyOS v2.0</span>
          </div>
        </div>
      </div>
    </GlassCard>

    <div className="space-y-4">
        <h4 className="text-[10px] uppercase font-black text-gray-500 px-4 tracking-[0.3em]">Neural Preferences</h4>
        
        <GlassCard className="flex items-center justify-between py-5 bg-white/[0.02]">
          <div className="flex items-center gap-4">
            <div className="p-3 glass rounded-2xl text-cyan-400 bg-cyan-400/5 shadow-inner">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-gray-200">Biometric Sync</span>
              <p className="text-[9px] text-gray-500 uppercase tracking-tighter">Automated progression tracking</p>
            </div>
          </div>
          <div className="w-12 h-6 bg-cyan-400/20 rounded-full relative p-1 cursor-pointer">
            <motion.div 
              layout
              className="w-4 h-4 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.5)] ml-auto" 
            />
          </div>
        </GlassCard>

        <GlassCard className="flex items-center justify-between py-5 border-red-500/20 bg-red-400/5">
          <div className="flex items-center gap-4">
            <div className="p-3 glass rounded-2xl text-red-500 bg-red-500/5">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-red-500/80">Neural Purge</span>
              <p className="text-[9px] text-gray-500 uppercase tracking-tighter">Erase all session history</p>
            </div>
          </div>
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (confirm('Total neural wipe requested. Are you sure?')) {
                localStorage.removeItem('studyos_user_v2');
                window.location.reload();
              }
            }}
            className="px-5 py-2 bg-red-500/10 text-red-500 text-[9px] font-black uppercase tracking-widest rounded-xl border border-red-500/20 hover:bg-red-500/20 transition-all"
          >
            PURGE
          </motion.button>
        </GlassCard>
    </div>

    <div className="text-center py-6">
      <p className="text-[8px] text-gray-600 font-mono uppercase tracking-[0.5em]">End of Core System Logs</p>
    </div>
  </motion.div>
);
