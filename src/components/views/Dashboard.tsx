import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Trash2, Zap, Clock, Target, Calendar, 
  CalendarDays, Flame as FlameIcon, Bookmark as BookmarkIcon, ArrowRight, ChevronRight,
  Bot, Wind, Timer as TimerIcon, Trophy, Sparkles, BarChart3, Menu, Bell
} from 'lucide-react';
import { format, parseISO, isAfter, differenceInDays, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { UserState } from '@/types';
import { GlassCard, NeonBadge } from '@/components/ui/GlassComponents';
import { LiveCountdown } from '@/components/LiveCountdown';
import { QuestSystem } from '@/components/QuestSystem';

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

  const upcomingExams = useMemo(() => {
    return [...user.examRoutine]
      .filter(ex => isAfter(new Date(ex.date), new Date()))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [user.examRoutine]);

  const nearestExam = upcomingExams[0];

  const handleMissionTypeChange = (val: string) => {
    setExamMissionType(val);
    if (val === 'custom') {
      setIsCustomType(true);
      setExamSubjectName('');
    } else {
      setIsCustomType(false);
      setExamSubjectName('');
    }
  };

  const handleAddExam = () => {
    const finalSubject = examSubjectName.trim()
      ? examSubjectName.trim()
      : examMissionType;

    if (!examMissionType) { notify('Exam type select করো', 'info'); return; }
    if (isCustomType && !examSubjectName.trim()) { notify('Exam name লিখো', 'info'); return; }
    if (!examDate) { notify('Date দাও', 'info'); return; }
    if (!examTime) { notify('Time দাও', 'info'); return; }

    const newItem = {
      id: Date.now().toString(),
      subject: finalSubject,
      date: new Date(examDate).toISOString(),
      time: examTime,
      type: examMissionType,
    };

    setUser((prev: UserState) => ({ ...prev, examRoutine: [...prev.examRoutine, newItem] }));
    addXp(40, 'Mission Logged');
    setExamMissionType(''); setExamSubjectName(''); setIsCustomType(false);
    setExamDate(''); setExamTime(''); setIsAddingExam(false);
    notify('✅ Exam added successfully!', 'success');
  };

  const handleAbort = () => {
    setIsAddingExam(false);
    setExamMissionType(''); setExamSubjectName('');
    setIsCustomType(false); setExamDate(''); setExamTime('');
  };

  return (
    <div className="space-y-8 pb-32">

      {/* HERO */}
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

      {/* STATS */}
      <section className="grid grid-cols-2 gap-3 px-1">
        <StatCard label="Study Duration" value={stats.studyHours} sub="Hours" icon={Clock} colorClass="text-cyan-400" delay={0.1} />
        <StatCard label="Neural Mastery" value={stats.overallProgress} sub="%" icon={Target} colorClass="text-purple-400" delay={0.2} />
        <StatCard label="Objectives" value={user.tasks.filter((t: any) => t.completed).length} sub="Secured" icon={Zap} colorClass="text-pink-400" delay={0.3} />
        <StatCard label="Focus Score" value={Math.min(100, Math.round((Number(stats.studyHours) / 4) * 100))} sub="Pts" icon={BarChart3} colorClass="text-emerald-400" delay={0.4} />
      </section>

      {/* EXAM SECTION */}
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

                {/* Exam Type Select */}
                <div>
                  <label className="text-[9px] font-black uppercase text-orange-400 tracking-widest mb-2 block">
                    📋 Exam Type
                  </label>
                  <select
                    style={{ fontSize: '16px', color: 'white', background: '#060614' }}
                    className="w-full border border-white/10 rounded-2xl px-4 py-4 outline-none focus:border-orange-400 transition-all"
                    value={examMissionType}
                    onChange={e => handleMissionTypeChange(e.target.value)}
                  >
                    <option value="" style={{ background: '#060614' }}>— Exam Type বেছে নাও —</option>

                    <optgroup label="🎓 বোর্ড পরীক্ষা" style={{ background: '#060614', color: '#22d3ee' }}>
                      <option value="HSC Exam" style={{ background: '#060614' }}>HSC Exam</option>
                      <option value="SSC Exam" style={{ background: '#060614' }}>SSC Exam</option>
                      <option value="Board Exam" style={{ background: '#060614' }}>Board Exam</option>
                      <option value="JSC Exam" style={{ background: '#060614' }}>JSC Exam</option>
                      <option value="PEC Exam" style={{ background: '#060614' }}>PEC Exam</option>
                    </optgroup>

                    <optgroup label="📅 বার্ষিক ও টার্ম পরীক্ষা" style={{ background: '#060614', color: '#a855f7' }}>
                      <option value="Half Yearly Exam" style={{ background: '#060614' }}>Half Yearly Exam</option>
                      <option value="Year Final Exam" style={{ background: '#060614' }}>Year Final Exam</option>
                      <option value="Annual Exam" style={{ background: '#060614' }}>Annual Exam</option>
                      <option value="First Term Exam" style={{ background: '#060614' }}>First Term Exam</option>
                      <option value="Second Term Exam" style={{ background: '#060614' }}>Second Term Exam</option>
                      <option value="Mid Term Exam" style={{ background: '#060614' }}>Mid Term Exam</option>
                      <option value="Final Term Exam" style={{ background: '#060614' }}>Final Term Exam</option>
                      <option value="Third Term Exam" style={{ background: '#060614' }}>Third Term Exam</option>
                    </optgroup>

                    <optgroup label="✍️ টেস্ট পরীক্ষা" style={{ background: '#060614', color: '#fb923c' }}>
                      <option value="Test Exam" style={{ background: '#060614' }}>Test Exam</option>
                      <option value="Pre-Test Exam" style={{ background: '#060614' }}>Pre-Test Exam</option>
                      <option value="Model Test" style={{ background: '#060614' }}>Model Test</option>
                      <option value="Trial Test" style={{ background: '#060614' }}>Trial Test</option>
                      <option value="Mock Test" style={{ background: '#060614' }}>Mock Test</option>
                      <option value="Selection Test" style={{ background: '#060614' }}>Selection Test</option>
                    </optgroup>

                    <optgroup label="📝 অন্যান্য" style={{ background: '#060614', color: '#34d399' }}>
                      <option value="Class Test" style={{ background: '#060614' }}>Class Test</option>
                      <option value="Viva Exam" style={{ background: '#060614' }}>Viva Exam</option>
                      <option value="Practical Exam" style={{ background: '#060614' }}>Practical Exam</option>
                      <option value="Oral Exam" style={{ background: '#060614' }}>Oral Exam</option>
                      <option value="Quiz" style={{ background: '#060614' }}>Quiz</option>
                    </optgroup>

                    <optgroup label="✏️ কাস্টম" style={{ background: '#060614', color: '#f472b6' }}>
                      <option value="custom" style={{ background: '#060614' }}>✏️ নিজে লিখুন (Custom)</option>
                    </optgroup>
                  </select>
                </div>

                {/* Subject / Custom Name Input */}
                <div>
                  <label className="text-[9px] font-black uppercase text-orange-400 tracking-widest mb-2 block">
                    ✏️ {isCustomType ? 'Exam Name লিখো *' : 'Subject Name (Optional)'}
                  </label>
                  <input
                    type="text"
                    placeholder={isCustomType ? 'যেমন: Physics Special Test...' : 'যেমন: Physics 1st Paper...'}
                    style={mobileInputStyle}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-orange-400 transition-all"
                    value={examSubjectName}
                    onChange={e => setExamSubjectName(e.target.value)}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                  />
                </div>

                {/* Date & Time */}
                <div>
                  <label className="text-[9px] font-black uppercase text-orange-400 tracking-widest mb-2 block">
                    📅 Date ও Time
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="date"
                      style={{ fontSize: '16px', color: 'white', background: '#060614' }}
                      className="border border-white/10 rounded-2xl p-4 outline-none focus:border-orange-400 [color-scheme:dark]"
                      value={examDate}
                      onChange={e => setExamDate(e.target.value)}
                    />
                    <input
                      type="time"
                      style={{ fontSize: '16px', color: 'white', background: '#060614' }}
                      className="border border-white/10 rounded-2xl p-4 outline-none focus:border-orange-400 [color-scheme:dark]"
                      value={examTime}
                      onChange={e => setExamTime(e.target.value)}
                    />
                  </div>
                </div>

                {/* Preview */}
                {examMissionType && examDate && (
                  <div className="bg-orange-400/10 border border-orange-400/20 rounded-xl p-3">
                    <p className="text-[9px] text-orange-400 font-black uppercase tracking-widest mb-1">👁 Preview</p>
                    <p className="text-sm font-black text-white">{examSubjectName.trim() || examMissionType}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{examDate} {examTime && `• ${examTime}`}</p>
                  </div>
                )}

                <button
                  onClick={handleAddExam}
                  className="w-full bg-orange-400 text-black py-4 rounded-2xl font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(251,146,60,0.3)] active:scale-95 transition-transform"
                >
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

      {/* AI PANEL */}
      <section className="px-1">
        <GlassCard onClick={() => setActiveTab('ai')} className="relative overflow-hidden group border-white/5 bg-gradient-to-br from-indigo-500/10 via-black/40 to-black/60 p-6">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Bot className="w-32 h-32 text-indigo-400 group-hover:scale-110 transition-transform duration-700" />
          </div>
          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-indigo-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Neural Mentor v2.0</span>
            </div>
            <div className="space-y-2">
              <p className="text-lg font-bold text-white pr-12">"Focus on Physics today. You studied 20% more than yesterday 🔥"</p>
              <div className="flex gap-2 flex-wrap">
                <NeonBadge color="purple">Suggested Revision</NeonBadge>
                <NeonBadge color="cyan">+50 XP Streak Potential</NeonBadge>
              </div>
            </div>
            <button className="flex items-center gap-2 text-[10px] font-black uppercase text-indigo-400 group-hover:gap-4 transition-all">
              Access Intelligence Link <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </GlassCard>
      </section>

      {/* QUEST */}
      <section className="px-1">
        <QuestSystem user={user} setUser={setUser} addXp={addXp} notify={notify} setIsKeyboardVisible={setIsKeyboardVisible} />
      </section>

      {/* HEATMAP */}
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
