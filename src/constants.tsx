
import React from 'react';
import { 
  Droplets, Activity, Timer as TimerIcon, Smile, Wind, X, 
  Terminal, Cpu, Sparkles, Layout, Crown, Infinity as InfinityIcon, Zap,
  BarChart3, LayoutDashboard, BookOpen, Bot, Bookmark as BookmarkIcon, User
} from 'lucide-react';
import { UserState } from './types';

export const INITIAL_STATE: UserState = {
  xp: 150, // Start with some XP to show off UI
  streak: 0,
  lastActiveDate: new Date().toISOString(),
  studyTime: 0,
  subjects: [],
  tasks: [],
  history: [],
  examRoutine: [],
  streakFreezeCount: 1,
  achievements: [],
  activeTimer: null,
  pomodoroConfig: {
    studyTime: 25,
    breakTime: 5
  }
};

export const ACHIEVEMENTS = [
  { id: 'first_quest', name: 'Focused Learner', description: 'Complete your first study quest', icon: '🎯', xp: 50 },
  { id: 'streak_7', name: '7 Day Streak', description: 'Maintain consistency for a week', icon: '🔥', xp: 200 },
  { id: 'night_grinder', name: 'Night Grinder', description: 'Complete a session after 11 PM', icon: '🌙', xp: 100 },
  { id: 'revision_king', name: 'Revision King', description: 'Complete 10 revision chapters', icon: '👑', xp: 150 }
];

export const BREAK_SUGGESTIONS = [
  { icon: <Droplets className="w-5 h-5 text-cyan-400" />, text: "পানি পান করো", desc: "মনোযোগ ধরে রাখতে হাইড্রেশন জরুরি।" },
  { icon: <Activity className="w-5 h-5 text-green-400" />, text: "শরীর স্ট্রেচ করো", desc: "ঘাড় এবং পিঠের টান কমাতে সাহায্য করবে।" },
  { icon: <TimerIcon className="w-5 h-5 text-orange-400" />, text: "২ মিনিট হাঁটো", desc: "রক্ত সঞ্চালন বৃদ্ধি করে ক্লান্তি দূর করবে।" },
  { icon: <Smile className="w-5 h-5 text-yellow-400" />, text: "গভীর শ্বাস নাও", desc: "৫ বার গভীর শ্বাস নিয়ে মন শান্ত করো।" },
  { icon: <Wind className="w-5 h-5 text-purple-400" />, text: "চোখকে বিশ্রাম দাও", desc: "২০ সেকেন্ড দূরে কোথাও তাকিয়ে থাকো।" },
  { icon: <X className="w-5 h-5 text-red-500" />, text: "ফোন স্ক্রলিং থেকে দূরে থাকো", desc: "বিরতির সময় সোশ্যাল মিডিয়া মস্তিষ্ককে আরও ক্লান্ত করে।" }
];

export const RANKS = [
  { level: 1, name: 'Initiate 01', icon: <Droplets className="w-4 h-4" />, color: 'text-slate-400', bg: 'bg-slate-400/10', glow: 'shadow-slate-500/20' },
  { level: 5, name: 'Code Breaker', icon: <Terminal className="w-4 h-4" />, color: 'text-emerald-400', bg: 'bg-emerald-400/10', glow: 'shadow-emerald-500/20' },
  { level: 10, name: 'Quantum Quester', icon: <Cpu className="w-4 h-4" />, color: 'text-cyan-400', bg: 'bg-cyan-400/10', glow: 'shadow-cyan-500/20' },
  { level: 20, name: 'Nebula Scholar', icon: <Sparkles className="w-4 h-4" />, color: 'text-sky-400', bg: 'bg-sky-400/10', glow: 'shadow-sky-500/20' },
  { level: 35, name: 'Core Architect', icon: <Layout className="w-4 h-4" />, color: 'text-indigo-400', bg: 'bg-indigo-400/10', glow: 'shadow-indigo-500/20' },
  { level: 50, name: 'Apex Predator', icon: <Zap className="w-4 h-4" />, color: 'text-purple-400', bg: 'bg-purple-400/10', glow: 'shadow-purple-500/20' },
  { level: 75, name: 'Zenith Master', icon: <Crown className="w-4 h-4" />, color: 'text-amber-400', bg: 'bg-amber-400/10', glow: 'shadow-amber-500/20' },
  { level: 100, name: 'Transcendant', icon: <InfinityIcon className="w-4 h-4" />, color: 'text-rose-400', bg: 'bg-rose-400/10', glow: 'shadow-rose-500/20' },
];

export const TABS = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
  { id: 'syllabus', icon: BookOpen, label: 'Study' },
  { id: 'focus', icon: TimerIcon, label: 'Focus' },
  { id: 'ai', icon: Bot, label: 'Neural' },
  { id: 'guide', icon: BookmarkIcon, label: 'Tips' },
  { id: 'analytics', icon: BarChart3, label: 'Stats' },
  { id: 'settings', icon: User, label: 'Dev' }
];
