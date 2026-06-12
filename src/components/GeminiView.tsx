import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Trash2, Zap, Clock, Target, Calendar, 
  CalendarDays, Flame as FlameIcon, ArrowRight, ChevronRight,
  Bot, Trophy, Sparkles, BarChart3, Bell, Wifi, Brain,
  Smartphone, Star, Lock, ChevronDown
} from 'lucide-react';
import { isAfter } from 'date-fns';
import { cn } from '@/lib/utils';
import { UserState } from '@/types';
import { GlassCard, NeonBadge } from '@/components/ui/GlassComponents';
import { LiveCountdown } from '@/components/LiveCountdown';
import { QuestSystem } from '@/components/QuestSystem';

// ─── Mobile Input Fix ─────────────────────────────────────────
const mobileInputStyle: React.CSSProperties = {
  fontSize: '16px',
  WebkitUserSelect: 'text',
  userSelect: 'text',
  touchAction: 'manipulation',
  pointerEvents: 'auto',
  opacity: 1,
  cursor: 'text',
  color: 'white',
  WebkitAppearance: 'none',
};

// ─── Upcoming Features Data ───────────────────────────────────
const UPCOMING_FEATURES = [
  {
    icon: '🤖',
    title: 'AI Study Assistant',
    desc: 'Gemini AI দিয়ে প্রশ্নের উত্তর, নোট সারাংশ ও স্মার্ট পড়ার পরামর্শ পাবে।',
    color: 'from-purple-500/20 to-indigo-500/20',
    border: 'border-purple-500/30',
    badge: 'purple',
    badgeText: 'AI Powered',
    eta: 'Coming Soon',
  },
  {
    icon: '🔔',
    title: 'Smart Push Notifications',
    desc: 'পরীক্ষার আগে, পড়ার সময় ও streak reminder — সব notification পাবে।',
    color: 'from-cyan-500/20 to-blue-500/20',
    border: 'border-cyan-500/30',
    badge: 'cyan',
    badgeText: 'Productivity',
    eta: 'Coming Soon',
  },
  {
    icon: '📴',
    title: 'Full Offline Mode',
    desc: 'Internet ছাড়াও সব features কাজ করবে। Data auto-sync হবে।',
    color: 'from-emerald-500/20 to-green-500/20',
    border: 'border-emerald-500/30',
    badge: 'green',
    badgeText: 'Offline First',
    eta: 'Coming Soon',
  },
  {
    icon: '👥',
    title: 'Study Group & Leaderboard',
    desc: 'বন্ধুদের সাথে study group বানাও, XP compare করো, এক সাথে পড়ো।',
    color: 'from-pink-500/20 to-rose-500/20',
    border: 'border-pink-500/30',
    badge: 'pink',
    badgeText: 'Social',
    eta: 'Coming Soon',
  },
  {
    icon: '📊',
    title: 'Advanced Analytics',
    desc: 'Subject-wise performance graph, weekly/monthly report ও AI insight পাবে।',
    color: 'from-orange-500/20 to-amber-500/20',
    border: 'border-orange-500/30',
    badge: 'orange',
    badgeText: 'Analytics',
    eta: 'Coming Soon',
  },
  {
    icon: '🎴',
    title: 'Smart Flashcards',
    desc: 'HSC সিলেবাস অনুযায়ী automatic flashcard, spaced repetition system সহ।',
    color: 'from-violet-500/20 to-purple-500/20',
    border: 'border-violet-500/30',
    badge: 'purple',
    badgeText: 'Learning',
    eta: 'Coming Soon',
  },
  {
    icon: '📱',
    title: 'Native Android & iOS App',
    desc: 'Play Store ও App Store এ full native app — আরো fast ও smooth experience।',
    color: 'from-sky-500/20 to-cyan-500/20',
    border: 'border-sky-500/30',
    badge: 'cyan',
    badgeText: 'Mobile App',
    eta: 'Coming Soon',
  },
  {
    icon: '🏆',
    title: 'Achievement & Reward System',
    desc: 'পড়লে badge, trophy ও special reward unlock হবে। Daily challenge থাকবে।',
    color: 'from-amber-500/20 to-yellow-500/20',
    border: 'border-amber-500/30',
    badge: 'orange',
    badgeText: 'Gamification',
    eta: 'Coming Soon',
  },
];

const BADGE_COLORS: any = {
  purple: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
  cyan: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30',
  green: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  pink: 'bg-pink-500/20 text-pink-400 border border-pink-500/30',
  orange: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
};

// ─── Stat Card ────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon: Icon, colorClass, delay = 0 }: any) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
    <GlassCard className={cn("p-4 border-white/5 bg-white/[0.02]", colorClass)}>
      <div className="flex items-center justify-between mb-2">
        <div className="p-2 glass rounded-lg bg-white/5"><Icon className="w-3.5 h-3.5" /></div>
        <span className="text-[8px] font-black uppercase text-gray-500 tracking-[0.2em]">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-black">{value}</span>
        <span className="text-[10px] font-bold text-gray-600">{sub}</span>
      </div>
    </GlassCard>
  </motion.div>
);

export const Dashboard = ({ user, stats, addXp, setActiveTab, setUser, setIsKeyboardVisible, notify }: { 
  user: UserState, stats: any, addXp: any, 
  setActiveTab: (tab: string) => void, 
  setUser: any, setIsKeyboardVisible: (visible: boolean) => void, notify: any 
}) => {
  const [isAddingExam, setIsAddingExam] = useState(false);
  const [examMissionType, setExamMissionType] = useState('');
  const [examSubjectName, setExamSubjectName] = useState('');
  const [isCustomType, setIsCustomType] = useState(false);
  const [examDate, setExamDate] = useState('');
  const [examTime, setExamTime] = useState('');
  const [showAllFeatures, setShowAllFeatures] = useState(false);

  const upcomingExams = useMemo(() => {
    return [...user.examRoutine]
      .filter(ex => isAfter(new Date(ex.date), new Date()))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [user.examRoutine]);

  const nearestExam = upcomingExams[0];

  const handleMissionTypeChange = (val: string) => {
    setExamMissionType(val);
    if (val === 'custom') { setIsCustomType(true); setExamSubjectName(''); }
    else { setIsCustomType(false); setExamSubjectName(''); }
  };

  const handleAddExam = () => {
    const finalSubject = examSubjectName.trim() ? examSubjectName.trim() : examMissionType;
    if (!examMissionType) { notify('Exam type select করো', 'info'); return; }
    if (isCustomType && !examSubjectName.trim()) { notify('Exam name লিখো', 'info'); return; }
    if (!examDate) { notify('Date দাও', 'info'); return; }
    if (!examTime) { notify('Time দাও', 'info'); return; }
    const newItem = { id: Date.now().toString(), subject: finalSubject, date: new Date(examDate).toISOString(), time: examTime, type: examMissionType };
    setUser((prev: UserState) => ({ ...prev, examRoutine: [...prev.examRoutine, newItem] }));
    addXp(40, 'Mission Logged');
    setExamMissionType(''); setExamSubjectName(''); setIsCustomType(false);
    setExamDate(''); setExamTime(''); setIsAddingExam(false);
    notify('✅ Exam added!', 'success');
  };

  const handleAbort = () => {
    setIsAddingExam(false);
    setExamMissionType(''); setExamSubjectName('');
    setIsCustomType(false); setExamDate(''); setExamTime('');
  };

  const visibleFeatures = showAllFeatures ? UPCOMING_FEATURES : UPCOMING_FEATURES.slice(0, 3);

  return (
    <div className="space-y-8 pb-32">

      {/* ── HERO SECTION ── */}
      <section className="relative px-1 pt-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-[10px] font-black uppercase text-cyan-400 tracking-[0.4em]">Neural Link: Active</span>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-black tracking-tighter leading-tight">
              Welcome Back,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500">Warrior ⚡</span>
            </motion.h1>
          </div>
          <div className="relative">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} className="absolute -inset-2 bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 rounded-2xl blur-md opacity-20" />
            <div className="relative z-10 w-14 h-14 glass rounded-3xl p-1 flex items-center justify-center border border-white/20">
              <img src="https://i.ibb.co.com/QF4Fy1Cx/logo.png" alt="Profile" className="w-full h-full object-cover rounded-2xl" />
            </div>
            <div className="absolute -bottom-2 -right-2 glass border border-cyan-400/50 rounded-lg px-2 py-0.5 text-[9px] font-black text-white shadow-lg">LVL {stats.level}</div>
          </div>
        </div>
        <div className="mt-6 space-y-2">
          <div className="flex justify-between items-end">
            <div className="flex gap-2 items-center">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{stats.currentRank.name}</span>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 font-bold">{stats.progressToNextLevel}% TO NEXT LEVEL</span>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-[1px]">
            <motion.div initial={{ width: 0 }} animate={{ width: `${stats.progressToNextLevel}%` }} className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
          </div>
        </div>
        <div className="flex gap-4 mt-4">
          <div className="flex items-center gap-1.5 p-2 glass rounded-xl bg-orange-500/10 border-orange-500/20">
            <FlameIcon className="w-4 h-4 text-orange-500 fill-orange-500/20" />
            <span className="text-sm font-black text-white">{user.streak} DAY STREAK</span>
          </div>
          <div className="flex items-center gap-1.5 p-2 glass rounded-xl bg-purple-500/10 border-purple-500/20">
            <Zap className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-black text-white">{user.xp % 1000} XP CURRENT</span>
          </div>
        </div>
      </section>

      {/* ── STATS GRID ── */}
      <section className="grid grid-cols-2 gap-3 px-1">
        <StatCard label="Study Duration" value={stats.studyHours} sub="Hours" icon={Clock} colorClass="text-cyan-400" delay={0.1} />
        <StatCard label="Neural Mastery" value={stats.overallProgress} sub="%" icon={Target} colorClass="text-purple-400" delay={0.2} />
        <StatCard label="Objectives" value={user.tasks.filter((t: any) => t.completed).length} sub="Secured" icon={Zap} colorClass="text-pink-400" delay={0.3} />
        <StatCard label="Focus Score" value={Math.min(100, Math.round((Number(stats.studyHours) / 4) * 100))} sub="Pts" icon={BarChart3} colorClass="text-emerald-400" delay={0.4} />
      </section>

      {/* ── EXAM COUNTDOWN ── */}
      <section className="px-1 space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-black text-[12px] uppercase tracking-[0.2em] text-orange-400 flex items-center gap-2">
            <CalendarDays className="w-4 h-4" /> Strategic Objectives
          </h3>
          <button onClick={() => isAddingExam ? handleAbort() : setIsAddingExam(true)} className="text-[9px] font-black uppercase text-gray-500 hover:text-white transition-colors">
            {isAddingExam ? 'ABORT' : '+ NEW MISSION'}
          </button>
        </div>

        <AnimatePresence>
          {isAddingExam && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <GlassCard className="p-4 border-orange-400/30 mb-4 space-y-4">
                <div>
                  <label className="text-[9px] font-black uppercase text-orange-400 tracking-widest mb-2 block">📋 Exam Type</label>
                  <select style={{ fontSize: '16px', color: 'white', background: '#060614' }} className="w-full border border-white/10 rounded-2xl px-4 py-4 outline-none focus:border-orange-400" value={examMissionType} onChange={e => handleMissionTypeChange(e.target.value)}>
                    <option value="" style={{ background: '#060614' }}>— Exam Type বেছে নাও —</option>
                    <optgroup label="🎓 বোর্ড পরীক্ষা" style={{ background: '#060614' }}>
                      <option value="HSC Exam" style={{ background: '#060614' }}>HSC Exam</option>
                      <option value="SSC Exam" style={{ background: '#060614' }}>SSC Exam</option>
                      <option value="Board Exam" style={{ background: '#060614' }}>Board Exam</option>
                      <option value="JSC Exam" style={{ background: '#060614' }}>JSC Exam</option>
                    </optgroup>
                    <optgroup label="📅 বার্ষিক পরীক্ষা" style={{ background: '#060614' }}>
                      <option value="Half Yearly Exam" style={{ background: '#060614' }}>Half Yearly Exam</option>
                      <option value="Year Final Exam" style={{ background: '#060614' }}>Year Final Exam</option>
                      <option value="Annual Exam" style={{ background: '#060614' }}>Annual Exam</option>
                      <option value="First Term Exam" style={{ background: '#060614' }}>First Term Exam</option>
                      <option value="Second Term Exam" style={{ background: '#060614' }}>Second Term Exam</option>
                      <option value="Mid Term Exam" style={{ background: '#060614' }}>Mid Term Exam</option>
                      <option value="Final Term Exam" style={{ background: '#060614' }}>Final Term Exam</option>
                    </optgroup>
                    <optgroup label="✍️ টেস্ট পরীক্ষা" style={{ background: '#060614' }}>
                      <option value="Test Exam" style={{ background: '#060614' }}>Test Exam</option>
                      <option value="Pre-Test Exam" style={{ background: '#060614' }}>Pre-Test Exam</option>
                      <option value="Model Test" style={{ background: '#060614' }}>Model Test</option>
                      <option value="Mock Test" style={{ background: '#060614' }}>Mock Test</option>
                    </optgroup>
                    <optgroup label="📝 অন্যান্য" style={{ background: '#060614' }}>
                      <option value="Class Test" style={{ background: '#060614' }}>Class Test</option>
                      <option value="Viva Exam" style={{ background: '#060614' }}>Viva Exam</option>
                      <option value="Practical Exam" style={{ background: '#060614' }}>Practical Exam</option>
                      <option value="Quiz" style={{ background: '#060614' }}>Quiz</option>
                      <option value="custom" style={{ background: '#060614' }}>✏️ Custom (নিজে লিখুন)</option>
                    </optgroup>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase text-orange-400 tracking-widest mb-2 block">✏️ {isCustomType ? 'Exam Name লিখো *' : 'Subject Name (Optional)'}</label>
                  <input type="text" placeholder={isCustomType ? 'যেমন: Physics Special Test...' : 'যেমন: Physics 1st Paper...'} style={mobileInputStyle} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-orange-400" value={examSubjectName} onChange={e => setExamSubjectName(e.target.value)} onFocus={() => setIsKeyboardVisible(true)} onBlur={() => setIsKeyboardVisible(false)} />
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase text-orange-400 tracking-widest mb-2 block">📅 Date ও Time</label>
                  <div className="grid grid-cols-2 gap-3">
                    <input type="date" style={{ fontSize: '16px', color: 'white', background: '#060614' }} className="border border-white/10 rounded-2xl p-4 outline-none focus:border-orange-400 [color-scheme:dark]" value={examDate} onChange={e => setExamDate(e.target.value)} />
                    <input type="time" style={{ fontSize: '16px', color: 'white', background: '#060614' }} className="border border-white/10 rounded-2xl p-4 outline-none focus:border-orange-400 [color-scheme:dark]" value={examTime} onChange={e => setExamTime(e.target.value)} />
                  </div>
                </div>
                {examMissionType && examDate && (
                  <div className="bg-orange-400/10 border border-orange-400/20 rounded-xl p-3">
                    <p className="text-[9px] text-orange-400 font-black uppercase tracking-widest mb-1">👁 Preview</p>
                    <p className="text-sm font-black text-white">{examSubjectName.trim() || examMissionType}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{examDate} {examTime && `• ${examTime}`}</p>
                  </div>
                )}
                <button onClick={handleAddExam} className="w-full bg-orange-400 text-black py-4 rounded-2xl font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(251,146,60,0.3)] active:scale-95 transition-transform">
                  ⚡ Establish Protocol
                </button>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {nearestExam ? (
          <LiveCountdown exam={nearestExam} onRemove={(id) => setUser((p: UserState) => ({ ...p, examRoutine: p.examRoutine.filter(ex => ex.id !== id) }))} />
        ) : (
          <GlassCard className="opacity-50 text-center py-10" onClick={() => setIsAddingExam(true)}>
            <Calendar className="w-8 h-8 text-white/10 mx-auto mb-2" />
            <p className="text-[10px] font-black uppercase text-gray-600 tracking-widest">No Active Missions</p>
            <p className="text-[9px] text-gray-700 mt-1">+ NEW MISSION tap করো</p>
          </GlassCard>
        )}

        {upcomingExams.length > 1 && (
          <div className="space-y-2">
            <p className="text-[9px] font-black uppercase text-gray-600 tracking-widest px-1">Other Missions ({upcomingExams.length - 1})</p>
            {upcomingExams.slice(1).map(exam => (
              <GlassCard key={exam.id} className="p-3 border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-black text-white">{exam.subject}</p>
                  <p className="text-[9px] text-gray-500">{exam.time} • {new Date(exam.date).toLocaleDateString()}</p>
                </div>
                <button onClick={() => setUser((p: UserState) => ({ ...p, examRoutine: p.examRoutine.filter(ex => ex.id !== exam.id) }))} className="p-2 text-red-500/50 hover:text-red-500">
                  <Trash2 className="w-3 h-3" />
                </button>
              </GlassCard>
            ))}
          </div>
        )}
      </section>

      {/* ── UPCOMING FEATURES SECTION ── */}
      <section className="px-1">

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400/20 to-purple-500/20 border border-cyan-400/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-black text-[12px] uppercase tracking-[0.2em] text-white">Upcoming Features</h3>
              <p className="text-[8px] text-gray-500 uppercase tracking-widest">What's coming next 🚀</p>
            </div>
          </div>
          <div className="px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20">
            <span className="text-[8px] font-black text-cyan-400 uppercase tracking-widest">v2.0 Roadmap</span>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="space-y-3">
          <AnimatePresence>
            {visibleFeatures.map((feature, idx) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className={cn(
                  "relative overflow-hidden rounded-2xl border p-4",
                  `bg-gradient-to-br ${feature.color}`,
                  feature.border
                )}>
                  {/* Coming Soon Tag */}
                  <div className="absolute top-3 right-3">
                    <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/30 border border-white/10">
                      <Lock className="w-2.5 h-2.5 text-gray-400" />
                      <span className="text-[7px] font-black text-gray-400 uppercase tracking-widest">Soon</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pr-16">
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-xl bg-black/30 border border-white/10 flex items-center justify-center flex-shrink-0 text-xl">
                      {feature.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h4 className="text-sm font-black text-white">{feature.title}</h4>
                        <span className={cn("text-[7px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest", BADGE_COLORS[feature.badge])}>
                          {feature.badgeText}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 leading-relaxed">{feature.desc}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Show More / Less Button */}
        <button
          onClick={() => setShowAllFeatures(!showAllFeatures)}
          className="w-full mt-3 py-3 glass border border-white/10 rounded-2xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-colors active:scale-95"
        >
          {showAllFeatures ? (
            <>Show Less <ChevronDown className="w-3 h-3 rotate-180" /></>
          ) : (
            <>See All {UPCOMING_FEATURES.length} Features <ChevronDown className="w-3 h-3" /></>
          )}
        </button>

        {/* Bottom Note */}
        <div className="mt-3 text-center">
          <p className="text-[8px] text-gray-600 uppercase tracking-widest">
            🔨 Actively being developed by Abdullah Al Mamun
          </p>
        </div>
      </section>

      {/* ── QUEST SYSTEM ── */}
      <section className="px-1">
        <QuestSystem user={user} setUser={setUser} addXp={addXp} notify={notify} setIsKeyboardVisible={setIsKeyboardVisible} />
      </section>

      {/* ── HEATMAP LINK ── */}
      <section className="px-1">
        <GlassCard onClick={() => setActiveTab('analytics')} className="p-4 border-white/5 flex items-center justify-between group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-emerald-400"><BarChart3 className="w-5 h-5" /></div>
            <div>
              <h4 className="text-xs font-black uppercase text-white tracking-widest">Neural Heatmap</h4>
              <p className="text-[8px] text-gray-500 uppercase tracking-tighter">Analyze focus distribution</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-emerald-400 transition-all" />
        </GlassCard>
      </section>

    </div>
  );
};
