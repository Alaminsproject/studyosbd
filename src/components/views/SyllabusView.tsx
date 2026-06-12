
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Plus, ChevronRight, CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserState, Subject } from '@/types';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';

export const SubjectCard = ({ subject, onUpdate, onRemove, addXp }: any) => {
  const [expanded, setExpanded] = useState(false);
  const [newChapter, setNewChapter] = useState('');

  const completion = subject.chapters.length > 0 
    ? Math.round((subject.chapters.filter((c: any) => c.completed).length / subject.chapters.length) * 100) 
    : 0;

  return (
    <GlassCard className="transition-all duration-500 overflow-hidden" style={{ borderLeft: `4px solid ${subject.color}` }}>
      <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div>
          <h4 className="font-bold text-lg">{subject.name}</h4>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">{subject.chapters.length} Chapters</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-sm font-bold" style={{ color: subject.color }}>{completion}%</div>
            <div className="h-1 w-16 bg-white/5 rounded-full overflow-hidden mt-1">
              <div className="h-full" style={{ backgroundColor: subject.color, width: `${completion}%` }} />
            </div>
          </div>
          <motion.div animate={{ rotate: expanded ? 90 : 0 }}>
            <ChevronRight className={cn("w-5 h-5 text-gray-600 transition-transform")} />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="pt-4 space-y-3"
          >
            <form 
              onSubmit={e => {
                e.preventDefault();
                if (newChapter.trim()) {
                  onUpdate({
                    ...subject,
                    chapters: [...subject.chapters, { id: Date.now().toString(), name: newChapter, completed: false }]
                  });
                  setNewChapter('');
                }
              }}
              className="flex gap-2"
            >
              <input 
                type="text" 
                placeholder="New chapter..."
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:ring-1 focus:ring-cyan-400 transition-all"
                value={newChapter}
                onChange={e => setNewChapter(e.target.value)}
              />
              <button 
                type="submit"
                className="p-2 glass rounded-lg text-cyan-400 hover:bg-white/10 transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {subject.chapters.map((chapter: any) => (
              <div key={chapter.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      const wasCompleted = chapter.completed;
                      const newChapters = subject.chapters.map((c: any) => 
                        c.id === chapter.id 
                          ? { ...c, completed: !c.completed, completedAt: !c.completed ? new Date().toISOString() : undefined } 
                          : c
                      );
                      const updated = {
                        ...subject,
                        chapters: newChapters
                      };
                      onUpdate(updated);
                      if (!wasCompleted) {
                        addXp(50, `Chapter: ${chapter.name}`);
                        const allCompleted = newChapters.every((c: any) => c.completed);
                        if (allCompleted && newChapters.length > 0) {
                          addXp(200, `${subject.name} fully synchronized!`);
                        }
                      }
                    }}
                    className={cn(
                      "w-4 h-4 rounded border transition-all",
                      chapter.completed ? "bg-white border-white" : "border-white/20"
                    )}
                  >
                    {chapter.completed && <CheckCircle2 className="w-3 h-3 text-black" />}
                  </button>
                  <span className={cn("text-sm", chapter.completed && "text-gray-500 line-through")}>{chapter.name}</span>
                </div>
                <button 
                  onClick={() => {
                    onUpdate({
                      ...subject,
                      chapters: subject.chapters.filter((c: any) => c.id !== chapter.id)
                    });
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all font-bold"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

            <button 
              onClick={() => onRemove(subject.id)}
              className="w-full text-[10px] text-red-500/50 hover:text-red-500 uppercase tracking-widest pt-2 border-t border-white/5"
            >
              Delete Subject
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
};

export const SyllabusView = ({ user, setUser, addXp, notify, setIsKeyboardVisible }: { user: UserState, setUser: any, addXp: any, notify: any, setIsKeyboardVisible: (visible: boolean) => void }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newName, setNewName] = useState('');
    const [newColor, setNewColor] = useState('#bc13fe');

    const addSubject = () => {
      if (!newName.trim()) {
        notify('Please enter a subject name', 'info');
        return;
      }
      const newSub: Subject = {
        id: Date.now().toString(),
        name: newName.trim(),
        color: newColor,
        chapters: []
      };
      setUser((prev: UserState) => ({ ...prev, subjects: [...prev.subjects, newSub] }));
      setNewName('');
      setIsAdding(false);
      addXp(50, 'Subject synchronization initiated');
      notify('New subject synced!', 'success');
    };

    return (
      <div className="space-y-6 pb-20">
        <div className="flex justify-between items-center px-1">
          <ViewHeader title="Study Syllabus" icon={BookOpen} />
          <button 
            onClick={() => setIsAdding(true)}
            className="p-2 glass rounded-full neon-border-cyan"
          >
            <Plus className="w-5 h-5 text-cyan-400" />
          </button>
        </div>

        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
            <GlassCard className="w-full max-w-sm space-y-6 my-auto">
              <form onSubmit={(e) => { e.preventDefault(); addSubject(); }} className="space-y-6">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-white font-bold text-sm">Sync New Subject</h3>
                  <button type="button" onClick={() => setIsAdding(false)} className="text-gray-500 hover:text-white"><Plus className="w-4 h-4 rotate-45" /></button>
                </div>
                <div className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="Subject name (e.g. Physics)"
                    autoFocus
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white focus:bg-white/10 outline-none transition-all"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                  />
                  
                  <div className="space-y-2">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block pl-1">Theme Color</span>
                    <div className="flex gap-3 p-1">
                      {['#bc13fe', '#00f2ff', '#34d399', '#f43f5e', '#fbbf24'].map(c => (
                        <button 
                          key={c}
                          type="button"
                          className={cn("w-8 h-8 rounded-full border-2 transition-transform active:scale-90", newColor === c ? "border-white scale-110 shadow-lg shadow-white/20" : "border-transparent opacity-60")}
                          style={{ backgroundColor: c }}
                          onClick={() => setNewColor(c)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button 
                      type="submit"
                      className="flex-1 neon-bg-cyan text-black font-bold py-3 rounded-xl active:scale-95 transition-all"
                    >
                      Sync Subject
                    </button>
                    <button 
                      type="button"
                      onClick={() => setIsAdding(false)}
                      className="px-4 glass rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            </GlassCard>
          </div>
        )}

        <div className="space-y-4">
          {user.subjects.length === 0 ? (
            <div className="text-center py-12 glass rounded-2xl border border-white/5 mx-1">
              <BookOpen className="w-10 h-10 text-white/10 mx-auto mb-4" />
              <h3 className="text-sm font-bold text-gray-400">কোন সাবজেক্ট যোগ করা নেই</h3>
              <p className="text-[10px] text-gray-600 mt-1 uppercase tracking-widest">নতুন সাবজেক্ট যোগ করে শুরু করো</p>
              <button 
                onClick={() => setIsAdding(true)}
                className="mt-6 px-6 py-2 glass rounded-xl text-xs font-bold text-cyan-400 border border-cyan-400/20"
              >
                সাবজেক্ট যোগ করো
              </button>
            </div>
          ) : (
            user.subjects.map(subject => (
              <SubjectCard 
                key={subject.id} 
                subject={subject} 
                onUpdate={(updated: any) => {
                  setUser((prev: UserState) => ({
                    ...prev,
                    subjects: prev.subjects.map(s => s.id === updated.id ? updated : s)
                  }));
                }}
                onRemove={(id: string) => {
                  setUser((prev: UserState) => ({ ...prev, subjects: prev.subjects.filter(s => s.id !== id) }));
                  notify('Subject removed from system', 'info');
                }}
                addXp={addXp}
              />
            ))
          )}
        </div>
      </div>
    );
};
