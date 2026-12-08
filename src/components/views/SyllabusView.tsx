import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Plus,
  ChevronRight,
  CheckCircle2,
  X,
  Award,
  Calendar,
  Clock,
  Trash2,
  Pencil,
  ListChecks,
  AlertCircle,
  HeartHandshake,
  HelpCircle,
  Brain,
  FileText,
  Lightbulb,
  ShieldCheck,
  RotateCcw,
  Check,
  XCircle,
  Target,
  CalendarCheck,
} from 'lucide-react';
import { isAfter, parseISO, subDays } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  DONATION_TYPES,
  EXTRACURRICULAR_CATEGORIES,
  EXTRACURRICULAR_STATUSES,
} from '@/constants';
import {
  ActiveFocusMission,
  Chapter,
  ExtracurricularActivity,
  ExtracurricularCategory,
  ExtracurricularStatus,
  QuizQuestion,
  RoutineSlot,
  Subject,
  UserState,
} from '@/types';
import {
  getLocalDateKey,
  getSuggestedExtracurricularHours,
  MAX_DAILY_SETUP_XP_COUNT,
} from '@/lib/gamification';
import { getResolvedCharacterState } from '@/lib/characterSystem';
import {
  applyCompletedQuizToUser,
  findQuestionsForChapter,
  scoreQuizAttempt,
  PRACTICE_XP_DAILY_CAP,
  QuizScoreResult,
  QuizXpReasonKey,
} from '@/lib/quizEngine';
import { getLocalizedQuizQuestion } from '@/data/quizTranslations';
import { GlassCard, NeonBadge, ViewHeader } from '@/components/ui/GlassComponents';
import { QuizView } from '@/components/views/QuizView';
import { StudyPlannerSection } from '@/components/views/StudyPlannerSection';
import { useLanguage } from '@/i18n/LanguageContext';

function formatChapterTestElapsed(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function toBanglaDigits(num: number | string): string {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/[0-9]/g, d => bnDigits[Number(d)]);
}

export const SubjectCard = ({
  subject,
  loggedMinutes = 0,
  userGrade,
  onUpdate,
  onRemove,
  onStartChapterTest,
  addXp,
  notify,
  setIsKeyboardVisible,
}: {
  subject: Subject;
  loggedMinutes?: number;
  userGrade?: string;
  onUpdate: (updated: Subject) => void;
  onRemove: (id: string) => void;
  onStartChapterTest: (subject: Subject, chapter: Chapter, matchedQuestions: QuizQuestion[]) => void;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible: (visible: boolean) => void;
}) => {
  const { tr, formatMsg, language } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [addMode, setAddMode] = useState<'single' | 'batch'>('single');
  const [newChapter, setNewChapter] = useState('');
  const [batchCount, setBatchCount] = useState('5');
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editingChapterName, setEditingChapterName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [openNotesChapterId, setOpenNotesChapterId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const completion =
    subject.chapters.length > 0
      ? Math.round((subject.chapters.filter(c => c.completed).length / subject.chapters.length) * 100)
      : 0;

  const toggleChapterCompletion = (chapter: Chapter) => {
    const wasCompleted = chapter.completed;
    const shouldAwardChapterXp = !wasCompleted && !chapter.xpAwarded;

    const newChapters = subject.chapters.map(c =>
      c.id === chapter.id
        ? {
            ...c,
            completed: !c.completed,
            completedAt: !c.completed ? new Date().toISOString() : c.completedAt,
            xpAwarded: c.xpAwarded || !c.completed,
          }
        : c
    );

    const allCompleted = newChapters.length > 0 && newChapters.every(c => c.completed);
    const shouldAwardMasteryXp = !wasCompleted && allCompleted && !subject.masteryXpAwarded;

    onUpdate({
      ...subject,
      chapters: newChapters,
      masteryXpAwarded: subject.masteryXpAwarded || shouldAwardMasteryXp,
    });

    if (shouldAwardChapterXp) {
      addXp(50, `${tr.study.syllabus.chapterReasonPrefix}: ${chapter.name}`);
    }
    if (shouldAwardMasteryXp) {
      addXp(200, `${subject.name} ${tr.study.syllabus.subjectMasteredSuffix}`);
    }
  };

  const handleBatchAddChapters = (e: React.FormEvent) => {
    e.preventDefault();
    const count = Math.min(50, Math.max(1, parseInt(batchCount, 10) || 1));
    const currentCount = subject.chapters.length;
    const prefix = language === 'bn' ? 'অধ্যায় ' : 'Chapter ';
    const newItems: Chapter[] = [];
    for (let i = 1; i <= count; i++) {
      const serial = currentCount + i;
      const serialLabel = language === 'bn' ? toBanglaDigits(serial) : String(serial);
      newItems.push({
        id: `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        name: `${prefix}${serialLabel}`,
        completed: false,
        xpAwarded: false,
      });
    }
    onUpdate({
      ...subject,
      chapters: [...subject.chapters, ...newItems],
    });
    notify(formatMsg(tr.study.syllabus.batchAddedToast, { count }), 'success');
  };

  return (
    <GlassCard className="transition-all duration-300 overflow-hidden" style={{ borderLeft: `4px solid ${subject.color}` }}>
      <div className="flex items-center justify-between cursor-pointer gap-3" onClick={() => setExpanded(!expanded)}>
        <div className="min-w-0">
          <h4 className="font-bold text-lg truncate">{subject.name}</h4>
          <p className="text-[11px] text-gray-400">
            {subject.chapters.filter(c => c.completed).length}/{subject.chapters.length} {tr.study.syllabus.chaptersCount}
            {loggedMinutes > 0 && (
              <span className="ml-2 text-cyan-400 font-semibold">
                · {formatMsg(tr.study.syllabus.subjectTimeLabel, { mins: loggedMinutes })}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-sm font-bold" style={{ color: subject.color }}>
              {completion}%
            </div>
            <div className="h-1 w-16 bg-white/5 rounded-full overflow-hidden mt-1">
              <div className="h-full transition-all" style={{ backgroundColor: subject.color, width: `${completion}%` }} />
            </div>
          </div>
          <motion.div animate={{ rotate: expanded ? 90 : 0 }}>
            <ChevronRight className="w-5 h-5 text-gray-500 transition-transform" />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden pt-4 space-y-3"
          >
            {/* Chapter Add Mode Switcher */}
            <div className="space-y-2 pb-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setAddMode('single')}
                    className={cn(
                      'px-2.5 py-1 rounded-lg font-bold transition-all',
                      addMode === 'single' ? 'neon-bg-cyan text-black shadow-sm' : 'text-gray-400 hover:text-white'
                    )}
                  >
                    {tr.study.syllabus.singleAddTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddMode('batch')}
                    className={cn(
                      'px-2.5 py-1 rounded-lg font-bold transition-all',
                      addMode === 'batch' ? 'neon-bg-cyan text-black shadow-sm' : 'text-gray-400 hover:text-white'
                    )}
                  >
                    {tr.study.syllabus.batchAddTab}
                  </button>
                </div>
                <span className="text-[10px] text-gray-400 font-medium">
                  {addMode === 'batch'
                    ? (language === 'bn' ? 'ধারাবাহিক নম্বরে একসাথে তৈরি হবে' : 'Adds sequentially in serial')
                    : (language === 'bn' ? 'একটি নির্দিষ্ট অধ্যায় লিখুন' : 'Enter specific chapter name')}
                </span>
              </div>

              {addMode === 'single' ? (
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    if (newChapter.trim()) {
                      onUpdate({
                        ...subject,
                        chapters: [
                          ...subject.chapters,
                          { id: Date.now().toString(), name: newChapter.trim(), completed: false, xpAwarded: false },
                        ],
                      });
                      setNewChapter('');
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    placeholder={tr.study.syllabus.addChapterPlaceholder}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                    style={{ fontSize: '16px' }}
                    className="flex-1 min-w-0 bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:ring-1 focus:ring-cyan-400 transition-all"
                    value={newChapter}
                    onChange={e => setNewChapter(e.target.value)}
                  />
                  <button
                    type="submit"
                    aria-label={tr.study.syllabus.addChapterAria}
                    className="px-3.5 glass rounded-xl text-cyan-400 hover:bg-white/10 transition-all shrink-0 min-h-[44px]"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleBatchAddChapters} className="flex gap-2 items-center">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    placeholder={tr.study.syllabus.batchCountPlaceholder}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                    style={{ fontSize: '16px' }}
                    className="flex-1 min-w-0 bg-white/5 border border-cyan-400/30 rounded-xl px-3.5 py-2.5 text-white outline-none focus:ring-1 focus:ring-cyan-400 transition-all font-mono"
                    value={batchCount}
                    onChange={e => setBatchCount(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl hover:opacity-90 transition-all shrink-0 min-h-[44px] flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{tr.study.syllabus.batchAddBtn}</span>
                  </button>
                </form>
              )}
            </div>

            {subject.chapters.map(chapter => {
              const isNotesOpen = openNotesChapterId === chapter.id;
              const isEditing = editingChapterId === chapter.id;
              const hasNotes = Boolean(chapter.notes && chapter.notes.trim().length > 0);
              const hasTestScore =
                chapter.lastTestedAt !== undefined &&
                chapter.testScore !== undefined &&
                chapter.testTotal !== undefined &&
                chapter.testTotal > 0;

              return (
                <div
                  key={chapter.id}
                  className={cn(
                    'rounded-xl border transition-all px-3 py-2.5 space-y-2',
                    chapter.completed
                      ? 'border-emerald-500/25 bg-emerald-500/[0.04]'
                      : 'border-white/10 bg-white/[0.02]'
                  )}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    {/* Beautiful Tick Icon for Chapter Completion */}
                    <button
                      type="button"
                      aria-label={chapter.completed ? tr.study.syllabus.markIncompleteAria : tr.study.syllabus.markCompleteAria}
                      title={chapter.completed ? tr.study.syllabus.markIncompleteAria : tr.study.syllabus.markCompleteAria}
                      onClick={() => toggleChapterCompletion(chapter)}
                      className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all cursor-pointer mt-0.5',
                        chapter.completed
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30 border border-emerald-400 scale-105'
                          : 'border-2 border-white/30 text-transparent hover:border-emerald-400 hover:text-emerald-400/60 bg-white/5'
                      )}
                    >
                      <Check className={cn('w-4 h-4 stroke-[3]', chapter.completed ? 'text-white' : 'opacity-0 hover:opacity-100')} />
                    </button>

                    {isEditing ? (
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          if (editingChapterName.trim()) {
                            onUpdate({
                              ...subject,
                              chapters: subject.chapters.map(c =>
                                c.id === chapter.id ? { ...c, name: editingChapterName.trim() } : c
                              ),
                            });
                            setEditingChapterId(null);
                          }
                        }}
                        className="flex items-center gap-1.5 flex-1 min-w-0"
                      >
                        <input
                          type="text"
                          value={editingChapterName}
                          onChange={e => setEditingChapterName(e.target.value)}
                          autoFocus
                          style={{ fontSize: '15px' }}
                          className="flex-1 min-w-0 bg-white/10 border border-cyan-400 rounded-lg px-2.5 py-1 text-sm text-white outline-none focus:ring-1 focus:ring-cyan-300"
                        />
                        <button
                          type="submit"
                          title={tr.study.syllabus.saveChapterBtn}
                          className="p-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors shrink-0"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                        <button
                          type="button"
                          title={tr.study.syllabus.cancelEditBtn}
                          onClick={() => setEditingChapterId(null)}
                          className="p-1.5 rounded-lg glass text-gray-400 hover:text-white transition-colors shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <div className="flex-1 min-w-0 flex items-center gap-2 flex-wrap pt-0.5">
                        <span
                          onClick={() => toggleChapterCompletion(chapter)}
                          className={cn(
                            'text-sm break-words leading-snug cursor-pointer select-none transition-all',
                            chapter.completed ? 'text-gray-400 line-through' : 'text-white hover:text-cyan-200'
                          )}
                        >
                          {chapter.name}
                        </span>
                        {chapter.completed && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                            ✓ {tr.study.syllabus.completedBadge}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Edit and Delete Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title={tr.study.syllabus.editChapterBtn}
                        aria-label={`${tr.study.syllabus.editChapterBtn} ${chapter.name}`}
                        onClick={() => {
                          setEditingChapterId(chapter.id);
                          setEditingChapterName(chapter.name);
                        }}
                        className="p-1.5 text-gray-400 hover:text-cyan-300 transition-colors rounded-lg hover:bg-white/5"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={tr.study.syllabus.deleteChapterAria}
                        aria-label={`${tr.study.syllabus.deleteChapterAria} ${chapter.name}`}
                        onClick={() => {
                          if (isNotesOpen) setOpenNotesChapterId(null);
                          if (editingChapterId === chapter.id) setEditingChapterId(null);
                          onUpdate({
                            ...subject,
                            chapters: subject.chapters.filter(c => c.id !== chapter.id),
                          });
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-400 transition-colors rounded-lg hover:bg-white/5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Chapter action row & indicators */}
                  <div className="flex items-center justify-between gap-2 flex-wrap pl-8">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(chapter.reviewCount ?? 0) > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-cyan-400/10 border border-cyan-400/20 text-cyan-300">
                          {formatMsg(tr.study.syllabus.reviewedCountBadge, { count: chapter.reviewCount })}
                        </span>
                      )}
                      {hasTestScore && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-400/10 border border-emerald-400/25 text-emerald-300 font-mono tabular-nums">
                          {chapter.testScore}/{chapter.testTotal}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 ml-auto">
                      <button
                        type="button"
                        onClick={() => {
                          if (isNotesOpen) {
                            setOpenNotesChapterId(null);
                            setIsKeyboardVisible(false);
                          } else {
                            setNotesDraft(chapter.notes ?? '');
                            setOpenNotesChapterId(chapter.id);
                          }
                        }}
                        className={cn(
                          'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all min-h-[32px]',
                          isNotesOpen || hasNotes
                            ? 'bg-amber-400/15 border-amber-400/35 text-amber-200'
                            : 'bg-white/5 border-white/10 text-gray-300 hover:text-white hover:bg-white/10'
                        )}
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>{tr.study.syllabus.notesBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const matched = findQuestionsForChapter(subject.name, chapter.name, userGrade);
                          onStartChapterTest(subject, chapter, matched);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-cyan-400/30 bg-cyan-400/10 text-cyan-200 hover:bg-cyan-400/20 transition-all min-h-[32px]"
                      >
                        <Brain className="w-3.5 h-3.5 shrink-0" />
                        <span>{tr.study.syllabus.testChapterBtn}</span>
                      </button>
                    </div>
                  </div>

                  {/* Expandable Local Quick Notes */}
                  <AnimatePresence>
                    {isNotesOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pt-1"
                      >
                        <div className="rounded-xl bg-slate-950/70 border border-white/10 p-3 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              {tr.study.syllabus.notesTitle}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenNotesChapterId(null);
                                setIsKeyboardVisible(false);
                              }}
                              className="text-[11px] font-bold text-gray-400 hover:text-white"
                            >
                              {tr.study.syllabus.closeNotes}
                            </button>
                          </div>

                          {!hasNotes && !notesDraft.trim() && (
                            <p className="text-[11px] text-gray-400 leading-relaxed">
                              {tr.study.syllabus.notesEmpty}
                            </p>
                          )}

                          <textarea
                            rows={3}
                            value={notesDraft}
                            onChange={e => setNotesDraft(e.target.value)}
                            onFocus={() => setIsKeyboardVisible(true)}
                            onBlur={() => setIsKeyboardVisible(false)}
                            placeholder={tr.study.syllabus.notesPlaceholder}
                            style={{ fontSize: '16px' }}
                            className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400/60 transition-all resize-y"
                          />

                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenNotesChapterId(null);
                                setIsKeyboardVisible(false);
                              }}
                              className="px-3 py-1.5 glass rounded-lg text-[11px] font-bold text-gray-300"
                            >
                              {tr.study.syllabus.closeNotes}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const hasContent = notesDraft.trim().length > 0;
                                onUpdate({
                                  ...subject,
                                  chapters: subject.chapters.map(c =>
                                    c.id === chapter.id
                                      ? {
                                          ...c,
                                          notes: hasContent ? notesDraft : undefined,
                                          notesUpdatedAt: hasContent ? new Date().toISOString() : undefined,
                                        }
                                      : c
                                  ),
                                });
                                setIsKeyboardVisible(false);
                                notify(tr.study.syllabus.notesSaved, 'success');
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 neon-bg-cyan text-black rounded-lg text-[11px] font-black"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{tr.study.syllabus.saveNotes}</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full text-[11px] font-semibold text-red-400/80 hover:text-red-400 pt-2.5 border-t border-white/5"
              >
                {tr.study.syllabus.deleteSubject}
              </button>
            ) : (
              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-[11px] text-red-300 font-bold">
                  {formatMsg(tr.study.syllabus.deleteSubjectConfirm, { name: subject.name })}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-1.5 glass rounded-lg text-[11px] font-bold text-gray-300"
                  >
                    {tr.common.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(subject.id)}
                    className="px-3 py-1.5 bg-red-500/20 border border-red-500/40 rounded-lg text-[11px] font-bold text-red-300"
                  >
                    {tr.common.confirm}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
};

const STATUS_BADGE_COLOR: Record<ExtracurricularStatus, 'cyan' | 'purple' | 'orange'> = {
  Planned: 'cyan',
  'In Progress': 'orange',
  Completed: 'purple',
};

export const SyllabusView = ({
  user,
  setUser,
  addXp,
  notify,
  setIsKeyboardVisible,
  activeSection = 'syllabus',
  setActiveSection,
  onStartMissionFocus,
}: {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  addXp: (amount: number, reason: string, countsForStreak?: boolean) => void;
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible: (visible: boolean) => void;
  activeSection?: 'planner' | 'syllabus' | 'routine' | 'extracurricular' | 'quiz';
  setActiveSection?: (section: 'planner' | 'syllabus' | 'routine' | 'extracurricular' | 'quiz') => void;
  onStartMissionFocus?: (mission: ActiveFocusMission) => void;
}) => {
  const { language, tr, formatMsg } = useLanguage();
  const [localSection, setLocalSection] = useState<'planner' | 'syllabus' | 'routine' | 'extracurricular' | 'quiz'>(activeSection);
  const currentSection = setActiveSection ? activeSection : localSection;
  const switchSection = (sec: 'planner' | 'syllabus' | 'routine' | 'extracurricular' | 'quiz') => {
    if (setActiveSection) setActiveSection(sec);
    else setLocalSection(sec);
  };

  const todayKey = getLocalDateKey();

  // Subject modal state
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#bc13fe');

  // Chapter Practice Test modal state
  const [chapterTest, setChapterTest] = useState<{
    subjectId: string;
    subjectName: string;
    chapterId: string;
    chapterName: string;
    questions: QuizQuestion[];
  } | null>(null);
  const [chapterQuizPhase, setChapterQuizPhase] = useState<'empty' | 'playing' | 'summary'>('empty');
  const [chapterQuizIndex, setChapterQuizIndex] = useState(0);
  const [chapterSelectedAnswers, setChapterSelectedAnswers] = useState<Record<string, number>>({});
  const [chapterSubmittedIds, setChapterSubmittedIds] = useState<Record<string, boolean>>({});
  const [chapterSummary, setChapterSummary] = useState<{
    questions: QuizQuestion[];
    selectedAnswers: Record<string, number>;
    result: QuizScoreResult;
    xpAwarded: number;
    xpReasonKey: QuizXpReasonKey;
    durationSeconds: number;
  } | null>(null);
  const [chapterQuizElapsed, setChapterQuizElapsed] = useState(0);
  const chapterQuizStartRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!chapterTest || chapterQuizPhase !== 'playing') return;
    const interval = window.setInterval(() => {
      setChapterQuizElapsed(Math.max(0, Math.floor((Date.now() - chapterQuizStartRef.current) / 1000)));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [chapterTest, chapterQuizPhase]);

  const startChapterTest = (subject: Subject, chapter: Chapter, matchedQuestions: QuizQuestion[]) => {
    setChapterTest({
      subjectId: subject.id,
      subjectName: subject.name,
      chapterId: chapter.id,
      chapterName: chapter.name,
      questions: matchedQuestions,
    });
    setChapterQuizIndex(0);
    setChapterSelectedAnswers({});
    setChapterSubmittedIds({});
    setChapterSummary(null);
    setChapterQuizElapsed(0);
    chapterQuizStartRef.current = Date.now();
    setChapterQuizPhase(matchedQuestions.length === 0 ? 'empty' : 'playing');
  };

  const closeChapterTest = () => {
    setChapterTest(null);
    setChapterSummary(null);
    setChapterQuizIndex(0);
    setChapterSelectedAnswers({});
    setChapterSubmittedIds({});
  };

  const handleFinishChapterTest = () => {
    if (!chapterTest || chapterTest.questions.length === 0) return;
    const durationSeconds = Math.max(1, Math.floor((Date.now() - chapterQuizStartRef.current) / 1000));
    const now = new Date();
    const nowIso = now.toISOString();
    const firstClassLevel = chapterTest.questions[0].classLevel;
    const allSameClass = chapterTest.questions.every(q => q.classLevel === firstClassLevel);

    const quizParams = {
      mode: 'chapter_practice' as const,
      category: chapterTest.questions[0].category,
      classLevel: allSameClass ? firstClassLevel : ('All Classes' as const),
      subtopic: chapterTest.chapterName,
      difficulty: 'Mixed' as const,
      questions: chapterTest.questions,
      selectedAnswers: chapterSelectedAnswers,
      durationSeconds,
      todayKey,
      now,
    };

    const previewOutcome = applyCompletedQuizToUser(user, quizParams);

    setUser(prev => {
      const latestOutcome = applyCompletedQuizToUser(prev, quizParams);
      return {
        ...latestOutcome.nextUser,
        subjects: latestOutcome.nextUser.subjects.map(s =>
          s.id === chapterTest.subjectId
            ? {
                ...s,
                chapters: s.chapters.map(c =>
                  c.id === chapterTest.chapterId
                    ? {
                        ...c,
                        lastTestedAt: nowIso,
                        testScore: latestOutcome.result.score,
                        testTotal: latestOutcome.result.total,
                      }
                    : c
                ),
              }
            : s
        ),
      };
    });

    const localizedReason = formatMsg(tr.quiz[previewOutcome.xpReasonKey], {
      cap: PRACTICE_XP_DAILY_CAP,
    });
    if (previewOutcome.xpAwarded > 0) {
      addXp(previewOutcome.xpAwarded, localizedReason, true);
    } else {
      notify(localizedReason, 'info');
    }

    setChapterSummary({
      questions: chapterTest.questions,
      selectedAnswers: { ...chapterSelectedAnswers },
      result: previewOutcome.result,
      xpAwarded: previewOutcome.xpAwarded,
      xpReasonKey: previewOutcome.xpReasonKey,
      durationSeconds,
    });
    setChapterQuizPhase('summary');
  };

  // Routine & Study Goals state
  const [isAddingRoutine, setIsAddingRoutine] = useState(false);
  const [routineTime, setRoutineTime] = useState('07:00');
  const [routineTitle, setRoutineTitle] = useState('');
  const [routineSubject, setRoutineSubject] = useState('');
  const [routineSubjectId, setRoutineSubjectId] = useState('');
  const [editingGoals, setEditingGoals] = useState(false);
  const [dailyGoalInput, setDailyGoalInput] = useState(String(user.studyGoals?.dailyStudyHours ?? 2));
  const [weeklyGoalInput, setWeeklyGoalInput] = useState(String(user.studyGoals?.weeklyStudyHours ?? 14));

  // Extracurricular & Private Donation form state
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [actTitle, setActTitle] = useState('');
  const [actCategory, setActCategory] = useState<ExtracurricularCategory>('Club');
  const [actDate, setActDate] = useState(() => getLocalDateKey());
  const [actStatus, setActStatus] = useState<ExtracurricularStatus>('Planned');
  const [actHours, setActHours] = useState('');
  const [donationType, setDonationType] = useState(DONATION_TYPES[0]);
  const [donationAmount, setDonationAmount] = useState('');
  const [actNote, setActNote] = useState('');
  const [confirmDeleteActivityId, setConfirmDeleteActivityId] = useState<string | null>(null);
  const [editingWeeklyExtraGoal, setEditingWeeklyExtraGoal] = useState(false);
  const [weeklyExtraGoalInput, setWeeklyExtraGoalInput] = useState(
    String(user.studyGoals?.weeklyExtracurricularHours ?? 4)
  );

  const extracurriculars = user.extracurriculars ?? [];
  const dailyRoutine = user.dailyRoutine ?? [];
  const studyGoals = user.studyGoals ?? {
    dailyStudyHours: 2,
    weeklyStudyHours: 14,
    weeklyExtracurricularHours: 4,
  };
  const suggestedExtraGoal = getSuggestedExtracurricularHours(user.profile?.grade);

  const subjectMinutesMap = useMemo(() => {
    const map: Record<string, number> = {};
    user.history.forEach(s => {
      if (s.subjectId) {
        map[s.subjectId] = (map[s.subjectId] ?? 0) + s.duration;
      }
    });
    const minsMap: Record<string, number> = {};
    for (const [id, secs] of Object.entries(map)) {
      minsMap[id] = Math.round(secs / 60);
    }
    return minsMap;
  }, [user.history]);

  const routineDoneToday = useMemo(
    () => dailyRoutine.filter(r => r.completedDate === todayKey).length,
    [dailyRoutine, todayKey]
  );

  const activityStats = useMemo(() => {
    const weekAgo = subDays(new Date(), 7);
    const total = extracurriculars.length;
    const completed = extracurriculars.filter(a => a.status === 'Completed').length;
    const totalHours = extracurriculars.reduce((sum, a) => sum + (a.hours ?? 0), 0);
    const weeklyExtraHours = extracurriculars.reduce((sum, a) => {
      const d = parseISO(a.date);
      if (!Number.isNaN(d.getTime()) && isAfter(d, weekAgo)) {
        return sum + (a.hours ?? 0);
      }
      return sum;
    }, 0);
    const weeklyStudyHours = user.history.reduce((sum, s) => {
      const d = new Date(s.timestamp);
      if (!Number.isNaN(d.getTime()) && isAfter(d, weekAgo)) {
        return sum + s.duration / 3600;
      }
      return sum;
    }, 0);

    return {
      total,
      completed,
      totalHours: Number(totalHours.toFixed(1)),
      weeklyExtraHours: Number(weeklyExtraHours.toFixed(1)),
      weeklyStudyHours: Number(weeklyStudyHours.toFixed(1)),
    };
  }, [extracurriculars, user.history]);

  // Advisory gentle reminders (never blocks recording)
  const advisoryNotice = useMemo(() => {
    const goal = studyGoals.weeklyExtracurricularHours;
    if (activityStats.weeklyExtraHours > goal) {
      return formatMsg(tr.study.activities.advisoryOverGoal, {
        hours: activityStats.weeklyExtraHours,
        goal,
      });
    }
    if (
      activityStats.weeklyExtraHours > 0 &&
      activityStats.weeklyStudyHours < studyGoals.weeklyStudyHours * 0.5
    ) {
      return formatMsg(tr.study.activities.advisoryLowStudy, {
        study: activityStats.weeklyStudyHours,
        goal: studyGoals.weeklyStudyHours,
      });
    }
    return null;
  }, [activityStats, studyGoals, formatMsg, tr]);

  const addSubject = () => {
    if (!newName.trim()) {
      notify(tr.study.syllabus.enterSubjectError, 'info');
      return;
    }
    const todayKey = getLocalDateKey();
    const charState = getResolvedCharacterState(user);
    const setupCountToday =
      charState.lastDailySetupXpDate === todayKey ? (charState.dailySetupXpCount ?? 0) : 0;
    const canAwardSetupXp = setupCountToday < MAX_DAILY_SETUP_XP_COUNT;

    const newSub: Subject = {
      id: Date.now().toString(),
      name: newName.trim(),
      color: newColor,
      chapters: [],
      masteryXpAwarded: false,
    };
    setUser(prev => {
      const prevChar = getResolvedCharacterState(prev);
      const prevCount =
        prevChar.lastDailySetupXpDate === todayKey ? (prevChar.dailySetupXpCount ?? 0) : 0;
      return {
        ...prev,
        subjects: [...prev.subjects, newSub],
        character: canAwardSetupXp
          ? {
              ...prevChar,
              lastDailySetupXpDate: todayKey,
              dailySetupXpCount: prevCount + 1,
            }
          : prevChar,
      };
    });
    setNewName('');
    setIsAddingSubject(false);
    setIsKeyboardVisible(false);
    if (canAwardSetupXp) {
      addXp(50, tr.study.syllabus.subjectAddedReason);
    }
    notify(tr.study.syllabus.subjectAddedToast, 'success');
  };

  const handleSaveStudyGoals = (e: React.FormEvent) => {
    e.preventDefault();
    const d = Number(dailyGoalInput);
    const w = Number(weeklyGoalInput);
    if (!Number.isFinite(d) || d < 0.5 || d > 16) {
      notify(tr.study.routine.dailyGoalError, 'info');
      return;
    }
    if (!Number.isFinite(w) || w < 1 || w > 112) {
      notify(tr.study.routine.weeklyGoalError, 'info');
      return;
    }
    setUser(prev => ({
      ...prev,
      studyGoals: {
        dailyStudyHours: Number(d.toFixed(1)),
        weeklyStudyHours: Number(w.toFixed(1)),
        weeklyExtracurricularHours: prev.studyGoals?.weeklyExtracurricularHours ?? 4,
      },
    }));
    setEditingGoals(false);
    setIsKeyboardVisible(false);
    notify(tr.study.routine.goalsUpdated, 'success');
  };

  const handleAddRoutineSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!routineTitle.trim()) {
      notify(tr.study.routine.routineTitleError, 'info');
      return;
    }
    const matchedSubject = routineSubjectId
      ? user.subjects.find(s => s.id === routineSubjectId)
      : undefined;
    const slot: RoutineSlot = {
      id: Date.now().toString(),
      time: routineTime || '08:00',
      title: routineTitle.trim(),
      subject: matchedSubject?.name ?? (routineSubject.trim() || undefined),
      subjectId: matchedSubject?.id,
    };
    setUser(prev => ({
      ...prev,
      dailyRoutine: [...(prev.dailyRoutine ?? []), slot].sort((a, b) => a.time.localeCompare(b.time)),
    }));
    setRoutineTitle('');
    setRoutineSubject('');
    setRoutineSubjectId('');
    setIsAddingRoutine(false);
    setIsKeyboardVisible(false);
    notify(tr.study.routine.routineAdded, 'success');
  };

  const toggleRoutineDoneToday = (slotId: string) => {
    const slot = (user.dailyRoutine ?? []).find(r => r.id === slotId);
    const markingDone = Boolean(slot && slot.completedDate !== todayKey);

    setUser(prev => ({
      ...prev,
      dailyRoutine: (prev.dailyRoutine ?? []).map(r =>
        r.id === slotId
          ? { ...r, completedDate: r.completedDate === todayKey ? undefined : todayKey }
          : r
      ),
    }));

    if (markingDone && slot) {
      notify(formatMsg(tr.study.routine.routineCompletedToast, { title: slot.title }), 'success');
    }
  };

  const removeRoutineSlot = (slotId: string) => {
    setUser(prev => ({
      ...prev,
      dailyRoutine: (prev.dailyRoutine ?? []).filter(r => r.id !== slotId),
    }));
  };

  const resetActivityForm = () => {
    setIsAddingActivity(false);
    setEditingActivityId(null);
    setActTitle('');
    setActCategory('Club');
    setActDate(getLocalDateKey());
    setActStatus('Planned');
    setActHours('');
    setDonationType(DONATION_TYPES[0]);
    setDonationAmount('');
    setActNote('');
    setIsKeyboardVisible(false);
  };

  const startEditActivity = (act: ExtracurricularActivity) => {
    setEditingActivityId(act.id);
    setActTitle(act.title);
    setActCategory(act.category);
    setActDate(act.date);
    setActStatus(act.status);
    setActHours(act.hours !== undefined ? String(act.hours) : '');
    setDonationType(act.donationType || DONATION_TYPES[0]);
    setDonationAmount(act.donationAmount !== undefined ? String(act.donationAmount) : '');
    setActNote(act.note || '');
    setIsAddingActivity(true);
  };

  const handleSaveActivity = (e: React.FormEvent) => {
    e.preventDefault();
    const isDonation = actCategory === 'Donation';
    const titleToSave = actTitle.trim() || (isDonation ? donationType : '');
    if (!titleToSave) {
      notify(tr.study.activities.enterTitleError, 'info');
      return;
    }
    if (!actDate) {
      notify(tr.study.activities.selectDateError, 'info');
      return;
    }

    let parsedHours: number | undefined;
    if (!isDonation && actHours.trim() !== '') {
      const h = Number(actHours);
      if (!Number.isFinite(h) || h < 0 || h > 500) {
        notify(tr.study.activities.hoursRangeError, 'info');
        return;
      }
      parsedHours = Number(h.toFixed(1));
    }

    let parsedAmount: number | undefined;
    if (isDonation && donationAmount.trim() !== '') {
      const amt = Number(donationAmount);
      if (!Number.isFinite(amt) || amt < 0) {
        notify(tr.study.activities.amountError, 'info');
        return;
      }
      parsedAmount = amt;
    }

    if (editingActivityId) {
      const existing = extracurriculars.find(a => a.id === editingActivityId);
      const shouldAwardXp = !isDonation && actStatus === 'Completed' && !existing?.xpAwarded;

      setUser(prev => ({
        ...prev,
        extracurriculars: (prev.extracurriculars ?? []).map(a =>
          a.id === editingActivityId
            ? {
                ...a,
                title: titleToSave,
                category: actCategory,
                date: actDate,
                status: isDonation ? 'Completed' : actStatus,
                hours: parsedHours,
                donationType: isDonation ? donationType : undefined,
                donationAmount: isDonation ? parsedAmount : undefined,
                note: actNote.trim() || undefined,
                xpAwarded: a.xpAwarded || shouldAwardXp,
              }
            : a
        ),
      }));

      if (shouldAwardXp) {
        addXp(25, `${tr.study.activities.activityCompletedReason}: ${titleToSave}`);
      } else {
        notify(tr.study.activities.recordUpdated, 'success');
      }
    } else {
      const shouldAwardXp = !isDonation && actStatus === 'Completed';
      const newActivity: ExtracurricularActivity = {
        id: Date.now().toString(),
        title: titleToSave,
        category: actCategory,
        date: actDate,
        status: isDonation ? 'Completed' : actStatus,
        hours: parsedHours,
        donationType: isDonation ? donationType : undefined,
        donationAmount: isDonation ? parsedAmount : undefined,
        note: actNote.trim() || undefined,
        xpAwarded: shouldAwardXp,
        createdAt: new Date().toISOString(),
      };

      setUser(prev => ({
        ...prev,
        extracurriculars: [newActivity, ...(prev.extracurriculars ?? [])],
      }));

      if (shouldAwardXp) {
        addXp(25, `${tr.study.activities.activityCompletedReason}: ${newActivity.title}`);
      } else {
        notify(isDonation ? tr.study.activities.donationSaved : tr.study.activities.activityLogged, 'success');
      }
    }

    resetActivityForm();
  };

  const handleStatusChange = (activity: ExtracurricularActivity, nextStatus: ExtracurricularStatus) => {
    const isDonation = activity.category === 'Donation';
    const shouldAwardXp = !isDonation && nextStatus === 'Completed' && !activity.xpAwarded;
    setUser(prev => ({
      ...prev,
      extracurriculars: (prev.extracurriculars ?? []).map(a =>
        a.id === activity.id
          ? { ...a, status: nextStatus, xpAwarded: a.xpAwarded || shouldAwardXp }
          : a
      ),
    }));

    if (shouldAwardXp) {
      addXp(25, `${tr.study.activities.activityCompletedReason}: ${activity.title}`);
    } else {
      const localizedStatus = tr.study.activities.statuses[nextStatus] ?? nextStatus;
      notify(formatMsg(tr.study.activities.statusUpdated, { status: localizedStatus }), 'info');
    }
  };

  const deleteActivity = (id: string) => {
    setUser(prev => ({
      ...prev,
      extracurriculars: (prev.extracurriculars ?? []).filter(a => a.id !== id),
    }));
    setConfirmDeleteActivityId(null);
    notify(tr.study.activities.recordRemoved, 'info');
  };

  const handleSaveWeeklyExtraGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(weeklyExtraGoalInput);
    if (!Number.isFinite(val) || val < 0.5 || val > 40) {
      notify(tr.study.activities.advisoryGoalError, 'info');
      return;
    }
    setUser(prev => ({
      ...prev,
      studyGoals: {
        dailyStudyHours: prev.studyGoals?.dailyStudyHours ?? 2,
        weeklyStudyHours: prev.studyGoals?.weeklyStudyHours ?? 14,
        weeklyExtracurricularHours: Number(val.toFixed(1)),
      },
    }));
    setEditingWeeklyExtraGoal(false);
    setIsKeyboardVisible(false);
    notify(tr.study.activities.advisoryGoalUpdated, 'success');
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center px-1 gap-2">
        <ViewHeader
          title={
            currentSection === 'planner'
              ? tr.study.headers.planner
              : currentSection === 'syllabus'
              ? tr.study.headers.syllabus
              : currentSection === 'routine'
              ? tr.study.headers.routine
              : currentSection === 'quiz'
              ? tr.study.headers.quiz
              : tr.study.headers.activities
          }
          icon={
            currentSection === 'planner'
              ? CalendarCheck
              : currentSection === 'syllabus'
              ? BookOpen
              : currentSection === 'routine'
              ? ListChecks
              : currentSection === 'quiz'
              ? HelpCircle
              : Award
          }
        />
        {currentSection !== 'quiz' && currentSection !== 'planner' && (
          <button
            onClick={() => {
              if (currentSection === 'syllabus') setIsAddingSubject(true);
              else if (currentSection === 'routine') setIsAddingRoutine(true);
              else {
                resetActivityForm();
                setIsAddingActivity(true);
              }
            }}
            aria-label={tr.study.addItemAria}
            className="p-2.5 glass rounded-full neon-border-cyan shrink-0"
          >
            <Plus className="w-5 h-5 text-cyan-400" />
          </button>
        )}
      </div>

      {/* 5-way Section Switcher (wraps cleanly on narrow mobile screens without horizontal scroll) */}
      <div className="flex flex-wrap glass p-1 rounded-2xl mx-1 gap-1">
        <button
          onClick={() => switchSection('planner')}
          className={cn(
            'flex-1 min-w-[62px] py-2 px-1.5 text-[11px] font-bold rounded-xl transition-all whitespace-nowrap',
            currentSection === 'planner' ? 'bg-cyan-400/20 text-cyan-300' : 'text-gray-400'
          )}
        >
          {tr.study.tabs.planner}
        </button>
        <button
          onClick={() => switchSection('syllabus')}
          className={cn(
            'flex-1 min-w-[62px] py-2 px-1.5 text-[11px] font-bold rounded-xl transition-all whitespace-nowrap',
            currentSection === 'syllabus' ? 'bg-white/10 text-white' : 'text-gray-400'
          )}
        >
          {tr.study.tabs.syllabus}
        </button>
        <button
          onClick={() => switchSection('routine')}
          className={cn(
            'flex-1 min-w-[56px] py-2 px-1.5 text-[11px] font-bold rounded-xl transition-all whitespace-nowrap',
            currentSection === 'routine' ? 'bg-white/10 text-white' : 'text-gray-400'
          )}
        >
          {tr.study.tabs.routine}
        </button>
        <button
          onClick={() => switchSection('extracurricular')}
          className={cn(
            'flex-1 min-w-[64px] py-2 px-1.5 text-[11px] font-bold rounded-xl transition-all whitespace-nowrap',
            currentSection === 'extracurricular' ? 'bg-white/10 text-white' : 'text-gray-400'
          )}
        >
          {tr.study.tabs.activities}
        </button>
        <button
          onClick={() => switchSection('quiz')}
          className={cn(
            'flex-1 min-w-[50px] py-2 px-1.5 text-[11px] font-bold rounded-xl transition-all whitespace-nowrap',
            currentSection === 'quiz' ? 'bg-cyan-400/20 text-cyan-300' : 'text-gray-400'
          )}
        >
          {tr.study.tabs.quiz}
        </button>
      </div>

      {currentSection === 'planner' && (
        <StudyPlannerSection
          user={user}
          setUser={setUser}
          addXp={addXp}
          notify={notify}
          setIsKeyboardVisible={setIsKeyboardVisible}
          onStartMissionFocus={onStartMissionFocus}
        />
      )}

      {currentSection === 'quiz' && (
        <QuizView user={user} setUser={setUser} addXp={addXp} notify={notify} />
      )}

      {currentSection === 'syllabus' && (
        <>
          {isAddingSubject && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
              <GlassCard className="w-full max-w-sm space-y-6 my-auto">
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    addSubject();
                  }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-white font-bold text-sm">{tr.study.syllabus.addNewSubject}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingSubject(false);
                        setIsKeyboardVisible(false);
                      }}
                      className="text-gray-400 hover:text-white p-1"
                    >
                      <Plus className="w-4 h-4 rotate-45" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder={tr.study.syllabus.subjectPlaceholder}
                      autoFocus
                      onFocus={() => setIsKeyboardVisible(true)}
                      onBlur={() => setIsKeyboardVisible(false)}
                      style={{ fontSize: '16px' }}
                      className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white focus:bg-white/10 outline-none transition-all"
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                    />

                    <div className="space-y-2">
                      <span className="text-[11px] text-gray-400 font-bold block pl-1">
                        {tr.study.syllabus.themeColor}
                      </span>
                      <div className="flex gap-3 p-1">
                        {['#bc13fe', '#00f2ff', '#34d399', '#f43f5e', '#fbbf24'].map(c => (
                          <button
                            key={c}
                            type="button"
                            className={cn(
                              'w-8 h-8 rounded-full border-2 transition-transform active:scale-90',
                              newColor === c ? 'border-white scale-110 shadow-lg shadow-white/20' : 'border-transparent opacity-60'
                            )}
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
                        {tr.study.syllabus.addSubjectBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingSubject(false);
                          setIsKeyboardVisible(false);
                        }}
                        className="px-4 glass rounded-xl text-xs text-gray-300"
                      >
                        {tr.common.cancel}
                      </button>
                    </div>
                  </div>
                </form>
              </GlassCard>
            </div>
          )}

          <p className="text-[11px] text-gray-400 px-1">
            {tr.study.syllabus.helperNote}
          </p>

          <div className="space-y-4">
            {user.subjects.length === 0 ? (
              <div className="text-center py-12 glass rounded-2xl border border-white/5 mx-1">
                <BookOpen className="w-10 h-10 text-white/15 mx-auto mb-4" />
                <h3 className="text-sm font-bold text-gray-300">{tr.study.syllabus.emptyTitle}</h3>
                <p className="text-[11px] text-gray-500 mt-1">
                  {tr.study.syllabus.emptySub}
                </p>
                <button
                  onClick={() => setIsAddingSubject(true)}
                  className="mt-6 px-6 py-2.5 glass rounded-xl text-xs font-bold text-cyan-400 border border-cyan-400/20"
                >
                  {tr.study.syllabus.emptyBtn}
                </button>
              </div>
            ) : (
              user.subjects.map(subject => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  loggedMinutes={subjectMinutesMap[subject.id] ?? 0}
                  userGrade={user.profile?.grade}
                  onUpdate={updated => {
                    setUser(prev => ({
                      ...prev,
                      subjects: prev.subjects.map(s => (s.id === updated.id ? updated : s)),
                    }));
                  }}
                  onRemove={id => {
                    setUser(prev => ({ ...prev, subjects: prev.subjects.filter(s => s.id !== id) }));
                    notify(tr.study.syllabus.subjectRemovedToast, 'info');
                  }}
                  onStartChapterTest={startChapterTest}
                  addXp={addXp}
                  notify={notify}
                  setIsKeyboardVisible={setIsKeyboardVisible}
                />
              ))
            )}
          </div>
        </>
      )}

      {currentSection === 'routine' && (
        <div className="space-y-5">
          {/* Study Goals Card */}
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-black text-cyan-400">{tr.study.routine.goalsTitle}</h3>
                <p className="text-[11px] text-gray-400">{tr.study.routine.goalsSub}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDailyGoalInput(String(studyGoals.dailyStudyHours));
                  setWeeklyGoalInput(String(studyGoals.weeklyStudyHours));
                  setEditingGoals(!editingGoals);
                }}
                className="text-[11px] font-bold text-cyan-400 px-3 py-1.5 glass rounded-lg"
              >
                {editingGoals ? tr.common.close : tr.common.edit}
              </button>
            </div>

            {!editingGoals ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="glass rounded-xl p-3">
                  <p className="text-[10px] text-gray-400 font-bold">{tr.study.routine.dailyTarget}</p>
                  <p className="text-lg font-black text-white mt-0.5">
                    {studyGoals.dailyStudyHours}{tr.common.hoursShort} / {tr.study.routine.perDay}
                  </p>
                </div>
                <div className="glass rounded-xl p-3">
                  <p className="text-[10px] text-gray-400 font-bold">{tr.study.routine.weeklyTarget}</p>
                  <p className="text-lg font-black text-emerald-400 mt-0.5">
                    {studyGoals.weeklyStudyHours}{tr.common.hoursShort} / {tr.study.routine.perWeek}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveStudyGoals} className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 block mb-1">{tr.study.routine.dailyHoursLabel}</label>
                    <input
                      type="number"
                      min={0.5}
                      max={16}
                      step="0.5"
                      value={dailyGoalInput}
                      onChange={e => setDailyGoalInput(e.target.value)}
                      onFocus={() => setIsKeyboardVisible(true)}
                      onBlur={() => setIsKeyboardVisible(false)}
                      style={{ fontSize: '16px' }}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 block mb-1">{tr.study.routine.weeklyHoursLabel}</label>
                    <input
                      type="number"
                      min={1}
                      max={112}
                      step="1"
                      value={weeklyGoalInput}
                      onChange={e => setWeeklyGoalInput(e.target.value)}
                      onFocus={() => setIsKeyboardVisible(true)}
                      onBlur={() => setIsKeyboardVisible(false)}
                      style={{ fontSize: '16px' }}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full neon-bg-cyan text-black font-bold py-2.5 rounded-xl text-xs"
                >
                  {tr.study.routine.saveGoals}
                </button>
              </form>
            )}
          </GlassCard>

          <AnimatePresence>
            {isAddingRoutine && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <GlassCard className="border-cyan-400/25">
                  <form onSubmit={handleAddRoutineSlot} className="space-y-3.5">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-black text-cyan-400">{tr.study.routine.newBlock}</h4>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingRoutine(false);
                          setIsKeyboardVisible(false);
                        }}
                        className="text-gray-400 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 block mb-1">{tr.study.routine.timeLabel}</label>
                        <input
                          type="time"
                          value={routineTime}
                          onChange={e => setRoutineTime(e.target.value)}
                          style={{ fontSize: '16px' }}
                          className="w-full bg-slate-950 text-white border border-white/15 rounded-xl px-2.5 py-2.5 outline-none [color-scheme:dark]"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-bold text-gray-400 block mb-1">{tr.study.routine.activityLabel}</label>
                        <input
                          type="text"
                          placeholder={tr.study.routine.activityPlaceholder}
                          value={routineTitle}
                          onChange={e => setRoutineTitle(e.target.value)}
                          onFocus={() => setIsKeyboardVisible(true)}
                          onBlur={() => setIsKeyboardVisible(false)}
                          style={{ fontSize: '16px' }}
                          className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>
                    {user.subjects.length > 0 && (
                      <select
                        value={routineSubjectId}
                        onChange={e => setRoutineSubjectId(e.target.value)}
                        style={{ fontSize: '16px' }}
                        className="w-full bg-slate-950 text-white border border-white/15 rounded-xl px-3 py-2.5 outline-none focus:border-cyan-400"
                      >
                        <option value="">{tr.study.routine.subjectOptionalPlaceholder}</option>
                        {user.subjects.map(sub => (
                          <option key={sub.id} value={sub.id}>
                            {sub.name}
                          </option>
                        ))}
                      </select>
                    )}
                    {!routineSubjectId && (
                      <input
                        type="text"
                        placeholder={tr.study.routine.subjectOptionalPlaceholder}
                        value={routineSubject}
                        onChange={e => setRoutineSubject(e.target.value)}
                        onFocus={() => setIsKeyboardVisible(true)}
                        onBlur={() => setIsKeyboardVisible(false)}
                        style={{ fontSize: '16px' }}
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                      />
                    )}
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 neon-bg-cyan text-black font-bold py-2.5 rounded-xl text-xs">
                        {tr.study.routine.addSlot}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingRoutine(false);
                          setIsKeyboardVisible(false);
                        }}
                        className="px-4 glass rounded-xl text-xs text-gray-300"
                      >
                        {tr.common.cancel}
                      </button>
                    </div>
                  </form>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

          {dailyRoutine.length > 0 && (
            <GlassCard className="p-3.5 border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-gray-300">
                  {formatMsg(tr.study.routine.routineProgressLabel, {
                    done: routineDoneToday,
                    total: dailyRoutine.length,
                  })}
                </span>
                <span className="text-cyan-400 font-mono">
                  {Math.round((routineDoneToday / dailyRoutine.length) * 100)}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all"
                  style={{ width: `${Math.round((routineDoneToday / dailyRoutine.length) * 100)}%` }}
                />
              </div>
            </GlassCard>
          )}

          {dailyRoutine.length === 0 && !isAddingRoutine ? (
            <div className="text-center py-10 glass rounded-2xl border border-white/5 mx-1">
              <ListChecks className="w-9 h-9 text-white/15 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-gray-300">{tr.study.routine.emptyTitle}</h3>
              <p className="text-[11px] text-gray-500 mt-1 px-4">{tr.study.routine.emptySub}</p>
              <button
                onClick={() => setIsAddingRoutine(true)}
                className="mt-5 px-5 py-2.5 glass rounded-xl text-xs font-bold text-cyan-400 border border-cyan-400/20"
              >
                {tr.study.routine.emptyBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {dailyRoutine.map(slot => {
                const doneToday = slot.completedDate === todayKey;
                return (
                  <GlassCard key={slot.id} className="p-3.5 border-white/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleRoutineDoneToday(slot.id)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    >
                      <span
                        className={cn(
                          'w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all',
                          doneToday ? 'bg-cyan-400 border-cyan-400' : 'border-white/25'
                        )}
                      >
                        {doneToday && <CheckCircle2 className="w-3.5 h-3.5 text-black" />}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-cyan-400">{slot.time}</span>
                          <span className={cn('text-sm font-bold text-white truncate', doneToday && 'line-through text-gray-400')}>
                            {slot.title}
                          </span>
                        </div>
                        {slot.subject && <p className="text-[11px] text-gray-400 truncate">{slot.subject}</p>}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeRoutineSlot(slot.id)}
                      aria-label={`${tr.study.routine.deleteRoutineAria} ${slot.title}`}
                      className="p-2 text-gray-500 hover:text-red-400 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {currentSection === 'extracurricular' && (
        <div className="space-y-5">
          {/* Advisory Weekly Extracurricular Goal */}
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-xs font-black text-purple-300">
                  {tr.study.activities.advisoryTitle}
                </h4>
                <p className="text-[11px] text-gray-400">
                  {tr.study.activities.thisWeek} <span className="text-white font-bold">{activityStats.weeklyExtraHours}{tr.common.hoursShort}</span> /{' '}
                  {studyGoals.weeklyExtracurricularHours}{tr.common.hoursShort} {tr.study.activities.suggested}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWeeklyExtraGoalInput(String(studyGoals.weeklyExtracurricularHours));
                  setEditingWeeklyExtraGoal(!editingWeeklyExtraGoal);
                }}
                className="text-[11px] font-bold text-purple-300 px-3 py-1.5 glass rounded-lg shrink-0"
              >
                {editingWeeklyExtraGoal ? tr.common.close : tr.common.edit}
              </button>
            </div>

            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-400 to-cyan-400 rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.round((activityStats.weeklyExtraHours / Math.max(0.5, studyGoals.weeklyExtracurricularHours)) * 100))}%`,
                }}
              />
            </div>

            {editingWeeklyExtraGoal && (
              <form onSubmit={handleSaveWeeklyExtraGoal} className="space-y-2.5 pt-1">
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    min={0.5}
                    max={40}
                    step="0.5"
                    value={weeklyExtraGoalInput}
                    onChange={e => setWeeklyExtraGoalInput(e.target.value)}
                    onFocus={() => setIsKeyboardVisible(true)}
                    onBlur={() => setIsKeyboardVisible(false)}
                    style={{ fontSize: '16px' }}
                    className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-400"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 neon-bg-purple text-white font-bold rounded-xl text-xs"
                  >
                    {tr.common.save}
                  </button>
                </div>
                {user.profile?.grade && (
                  <button
                    type="button"
                    onClick={() => setWeeklyExtraGoalInput(String(suggestedExtraGoal))}
                    className="text-[11px] text-cyan-400 underline text-left"
                  >
                    {formatMsg(tr.study.activities.useSuggestedFor, {
                      grade: tr.analytics.grades[user.profile.grade] ?? user.profile.grade,
                      hours: suggestedExtraGoal,
                    })}
                  </button>
                )}
              </form>
            )}

            {advisoryNotice && (
              <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-100 leading-relaxed">{advisoryNotice}</p>
              </div>
            )}
          </GlassCard>

          {/* Extracurricular summary */}
          <div className="grid grid-cols-3 gap-2.5 px-1">
            <GlassCard className="p-3.5 text-center border-white/5">
              <p className="text-[10px] font-bold text-gray-400">{tr.study.activities.recordsLabel}</p>
              <p className="text-xl font-black text-white mt-1">{activityStats.total}</p>
            </GlassCard>
            <GlassCard className="p-3.5 text-center border-white/5">
              <p className="text-[10px] font-bold text-gray-400">{tr.study.activities.completedLabel}</p>
              <p className="text-xl font-black text-cyan-400 mt-1">{activityStats.completed}</p>
            </GlassCard>
            <GlassCard className="p-3.5 text-center border-white/5">
              <p className="text-[10px] font-bold text-gray-400">{tr.study.activities.hoursLabel}</p>
              <p className="text-xl font-black text-purple-400 mt-1">{activityStats.totalHours}</p>
            </GlassCard>
          </div>

          <AnimatePresence>
            {isAddingActivity && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <GlassCard className="border-cyan-400/25">
                  <form onSubmit={handleSaveActivity} className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-black text-cyan-400">
                        {editingActivityId ? tr.study.activities.updateRecord : tr.study.activities.logRecord}
                      </h3>
                      <button
                        type="button"
                        onClick={resetActivityForm}
                        className="text-gray-400 hover:text-white p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                          {tr.study.activities.categoryLabel}
                        </label>
                        <select
                          value={actCategory}
                          onChange={e => setActCategory(e.target.value as ExtracurricularCategory)}
                          style={{ fontSize: '16px' }}
                          className="w-full bg-slate-950 text-white border border-white/15 rounded-xl px-3 py-3 outline-none focus:border-cyan-400"
                        >
                          {EXTRACURRICULAR_CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>
                              {tr.study.activities.categories[cat] ?? cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                          {tr.study.activities.dateLabel}
                        </label>
                        <input
                          type="date"
                          value={actDate}
                          onChange={e => setActDate(e.target.value)}
                          style={{ fontSize: '16px' }}
                          className="w-full bg-slate-950 text-white border border-white/15 rounded-xl px-3 py-3 outline-none focus:border-cyan-400 [color-scheme:dark]"
                        />
                      </div>
                    </div>

                    {actCategory === 'Donation' ? (
                      <>
                        <div className="flex items-start gap-2 bg-white/5 border border-white/10 rounded-xl p-3">
                          <HeartHandshake className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <p className="text-[11px] text-gray-300 leading-relaxed">
                            {tr.study.activities.donationNotice}
                          </p>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                            {tr.study.activities.donationTypeLabel}
                          </label>
                          <select
                            value={donationType}
                            onChange={e => setDonationType(e.target.value)}
                            style={{ fontSize: '16px' }}
                            className="w-full bg-slate-950 text-white border border-white/15 rounded-xl px-3 py-3 outline-none focus:border-cyan-400"
                          >
                            {DONATION_TYPES.map(dt => (
                              <option key={dt} value={dt}>
                                {tr.study.activities.donationTypes[dt] ?? dt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                              {tr.study.activities.titleOptionalLabel}
                            </label>
                            <input
                              type="text"
                              placeholder={tr.study.activities.titleOptionalPlaceholder}
                              value={actTitle}
                              onChange={e => setActTitle(e.target.value)}
                              onFocus={() => setIsKeyboardVisible(true)}
                              onBlur={() => setIsKeyboardVisible(false)}
                              style={{ fontSize: '16px' }}
                              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-3 text-white outline-none focus:border-cyan-400"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                              {tr.study.activities.amountOptionalLabel}
                            </label>
                            <input
                              type="number"
                              min={0}
                              step="any"
                              placeholder={tr.study.activities.amountOptionalPlaceholder}
                              value={donationAmount}
                              onChange={e => setDonationAmount(e.target.value)}
                              onFocus={() => setIsKeyboardVisible(true)}
                              onBlur={() => setIsKeyboardVisible(false)}
                              style={{ fontSize: '16px' }}
                              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-3 text-white outline-none focus:border-cyan-400"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                            {tr.study.activities.noteOptionalLabel}
                          </label>
                          <input
                            type="text"
                            placeholder={tr.study.activities.noteOptionalPlaceholder}
                            value={actNote}
                            onChange={e => setActNote(e.target.value)}
                            onFocus={() => setIsKeyboardVisible(true)}
                            onBlur={() => setIsKeyboardVisible(false)}
                            style={{ fontSize: '16px' }}
                            className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-3 text-white outline-none focus:border-cyan-400"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                            {tr.study.activities.activityNameLabel}
                          </label>
                          <input
                            type="text"
                            placeholder={tr.study.activities.activityNamePlaceholder}
                            value={actTitle}
                            onChange={e => setActTitle(e.target.value)}
                            onFocus={() => setIsKeyboardVisible(true)}
                            onBlur={() => setIsKeyboardVisible(false)}
                            style={{ fontSize: '16px' }}
                            className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                              {tr.study.activities.statusLabel}
                            </label>
                            <select
                              value={actStatus}
                              onChange={e => setActStatus(e.target.value as ExtracurricularStatus)}
                              style={{ fontSize: '16px' }}
                              className="w-full bg-slate-950 text-white border border-white/15 rounded-xl px-3 py-3 outline-none focus:border-cyan-400"
                            >
                              {EXTRACURRICULAR_STATUSES.map(st => (
                                <option key={st} value={st}>
                                  {tr.study.activities.statuses[st] ?? st}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-gray-400 mb-1.5 block">
                              {tr.study.activities.hoursOptionalLabel}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={500}
                              step="0.5"
                              placeholder={tr.study.activities.hoursOptionalPlaceholder}
                              value={actHours}
                              onChange={e => setActHours(e.target.value)}
                              onFocus={() => setIsKeyboardVisible(true)}
                              onBlur={() => setIsKeyboardVisible(false)}
                              style={{ fontSize: '16px' }}
                              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-3 text-white outline-none focus:border-cyan-400"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div className="flex gap-2 pt-1">
                      <button
                        type="submit"
                        className="flex-1 neon-bg-cyan text-black font-black text-xs py-3 rounded-xl"
                      >
                        {editingActivityId ? tr.study.activities.saveChanges : tr.study.activities.saveRecord}
                      </button>
                      <button
                        type="button"
                        onClick={resetActivityForm}
                        className="px-4 glass rounded-xl text-xs font-bold text-gray-300"
                      >
                        {tr.common.cancel}
                      </button>
                    </div>
                  </form>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

          {extracurriculars.length === 0 && !isAddingActivity ? (
            <div className="text-center py-12 glass rounded-2xl border border-white/5 mx-1">
              <Award className="w-10 h-10 text-white/15 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-gray-300">{tr.study.activities.emptyTitle}</h3>
              <p className="text-[11px] text-gray-500 mt-1 px-4">
                {tr.study.activities.emptySub}
              </p>
              <button
                onClick={() => setIsAddingActivity(true)}
                className="mt-6 px-6 py-2.5 glass rounded-xl text-xs font-bold text-cyan-400 border border-cyan-400/20"
              >
                {tr.study.activities.emptyBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {extracurriculars.map(act => {
                const isDonation = act.category === 'Donation';
                const displayDonationType = act.donationType
                  ? tr.study.activities.donationTypes[act.donationType] ?? act.donationType
                  : '';
                const displayActTitle =
                  isDonation && act.donationType && act.title === act.donationType
                    ? displayDonationType
                    : act.title;
                return (
                  <GlassCard key={act.id} className="p-4 border-white/10 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <NeonBadge color={isDonation ? 'cyan' : STATUS_BADGE_COLOR[act.status]}>
                            {isDonation ? tr.study.activities.privateLogBadge : (tr.study.activities.statuses[act.status] ?? act.status)}
                          </NeonBadge>
                          <span className="text-[10px] font-bold text-gray-400">
                            {tr.study.activities.categories[act.category] ?? act.category}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white break-words">{displayActTitle}</h4>
                        {isDonation && act.donationType && act.title !== act.donationType && (
                          <p className="text-[11px] text-gray-400 mt-0.5">{displayDonationType}</p>
                        )}
                        {act.note && <p className="text-xs text-gray-300 mt-1 break-words">{act.note}</p>}
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-400 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-cyan-400" /> {act.date}
                          </span>
                          {act.hours !== undefined && act.hours > 0 && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-purple-400" /> {act.hours}{tr.common.hoursShort}
                            </span>
                          )}
                          {isDonation && act.donationAmount !== undefined && (
                            <span className="text-emerald-300 font-semibold">
                              {tr.study.activities.amountNotePrefix} {act.donationAmount}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditActivity(act)}
                          aria-label={`${tr.study.activities.editAria} ${displayActTitle}`}
                          className="p-2 text-gray-400 hover:text-cyan-400 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteActivityId(act.id)}
                          aria-label={`${tr.study.activities.deleteAria} ${displayActTitle}`}
                          className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {!isDonation && (
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                        <span className="text-[10px] font-bold text-gray-500">{tr.common.status}</span>
                        <div className="flex gap-1.5 flex-wrap">
                          {EXTRACURRICULAR_STATUSES.map(st => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleStatusChange(act, st)}
                              className={cn(
                                'px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all',
                                act.status === st
                                  ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/40'
                                  : 'bg-white/5 text-gray-400 hover:text-white'
                              )}
                            >
                              {tr.study.activities.statuses[st] ?? st}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {confirmDeleteActivityId === act.id && (
                      <div className="pt-2 border-t border-red-500/20 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-red-300 font-bold">{tr.study.activities.removeConfirm}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteActivityId(null)}
                            className="px-3 py-1 glass rounded-lg text-[11px] font-bold text-gray-300"
                          >
                            {tr.common.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteActivity(act.id)}
                            className="px-3 py-1 bg-red-500/20 border border-red-500/40 rounded-lg text-[11px] font-bold text-red-300"
                          >
                            {tr.common.confirm}
                          </button>
                        </div>
                      </div>
                    )}
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Chapter Practice Test Modal */}
      {chapterTest && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
          <GlassCard className="w-full max-w-md space-y-4 my-auto max-h-[88vh] overflow-y-auto border-cyan-400/25">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-cyan-400 flex items-center gap-1.5">
                  <Brain className="w-3.5 h-3.5 shrink-0" />
                  <span>{tr.study.syllabus.testChapterTitle}</span>
                </p>
                <h3 className="text-sm font-black text-white mt-0.5 break-words">
                  {chapterTest.subjectName} · {chapterTest.chapterName}
                </h3>
                {chapterTest.questions.length > 0 && (
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    {formatMsg(tr.study.syllabus.questionsMatchedCount, { count: chapterTest.questions.length })}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeChapterTest}
                aria-label={tr.common.close}
                className="p-1.5 text-gray-400 hover:text-white glass rounded-lg shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Empty State — no matching verified questions */}
            {chapterQuizPhase === 'empty' && (
              <div className="py-6 text-center space-y-4">
                <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-amber-300 mx-auto border border-amber-400/25">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div className="space-y-1.5 px-2">
                  <h4 className="text-sm font-black text-white">{tr.study.syllabus.noChapterQuestionsTitle}</h4>
                  <p className="text-xs text-gray-300 leading-relaxed">{tr.study.syllabus.noChapterQuestionsDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={closeChapterTest}
                  className="w-full py-3 glass border border-white/15 rounded-xl text-xs font-bold text-white hover:bg-white/10"
                >
                  {tr.common.close}
                </button>
              </div>
            )}

            {/* Playing Phase */}
            {chapterQuizPhase === 'playing' && chapterTest.questions[chapterQuizIndex] && (() => {
              const rawQ = chapterTest.questions[chapterQuizIndex];
              const localizedQ = getLocalizedQuizQuestion(rawQ, language);
              const selectedOpt = chapterSelectedAnswers[rawQ.id];
              const isSubmitted = Boolean(chapterSubmittedIds[rawQ.id]);
              const isCorrect = isSubmitted && selectedOpt === localizedQ.correctIndex;
              const optionLetters = language === 'bn' ? (['ক', 'খ', 'গ', 'ঘ'] as const) : (['A', 'B', 'C', 'D'] as const);
              const submittedCount = Object.keys(chapterSubmittedIds).length;
              const progressPct = Math.round((submittedCount / chapterTest.questions.length) * 100);
              const diffLabel = tr.quiz.difficulties[localizedQ.difficulty] ?? localizedQ.difficulty;

              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono tabular-nums">
                    <span>
                      {formatMsg(tr.quiz.questionProgress, {
                        current: chapterQuizIndex + 1,
                        total: chapterTest.questions.length,
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1 text-cyan-300">
                      <Clock className="w-3 h-3" /> {formatChapterTestElapsed(chapterQuizElapsed)}
                    </span>
                  </div>

                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] text-gray-400 flex flex-wrap items-center gap-1.5">
                      <span>{localizedQ.classLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{diffLabel}</span>
                      {localizedQ.topic && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-cyan-400">{localizedQ.topic}</span>
                        </>
                      )}
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                      {localizedQ.prompt}
                    </h4>
                  </div>

                  <div className="space-y-2">
                    {localizedQ.options.map((option, idx) => {
                      const isSelected = selectedOpt === idx;
                      const isOptionCorrect = idx === localizedQ.correctIndex;
                      let optionStyle = 'bg-white/[0.04] border-white/15 text-gray-200 hover:bg-white/[0.08]';
                      if (!isSubmitted && isSelected) {
                        optionStyle = 'bg-cyan-400/15 border-cyan-400 text-white';
                      } else if (isSubmitted) {
                        if (isOptionCorrect) {
                          optionStyle = 'bg-emerald-500/15 border-emerald-400 text-emerald-100';
                        } else if (isSelected && !isOptionCorrect) {
                          optionStyle = 'bg-red-500/15 border-red-400 text-red-100';
                        } else {
                          optionStyle = 'bg-white/[0.02] border-white/10 text-gray-400 opacity-70';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() =>
                            setChapterSelectedAnswers(prev => ({
                              ...prev,
                              [rawQ.id]: idx,
                            }))
                          }
                          className={cn(
                            'w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 min-h-[44px]',
                            optionStyle
                          )}
                        >
                          <span className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                            {optionLetters[idx]}
                          </span>
                          <span className="flex-1 text-xs sm:text-sm leading-snug">{option}</span>
                          {isSubmitted && isOptionCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                          )}
                          {isSubmitted && isSelected && !isOptionCorrect && (
                            <XCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isSubmitted && (
                    <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span className="text-emerald-300">{tr.quiz.correctAnswerTitle}</span>
                            </>
                          ) : (
                            <>
                              <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
                              <span className="text-amber-200">
                                {formatMsg(tr.quiz.correctOptionWas, {
                                  letter: optionLetters[localizedQ.correctIndex],
                                })}
                              </span>
                            </>
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-cyan-300 flex items-center gap-1">
                          {localizedQ.factType === 'verified_fact' ? (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" /> {tr.quiz.verifiedFact}
                            </>
                          ) : (
                            <>
                              <HelpCircle className="w-3.5 h-3.5" /> {tr.quiz.generalGuidance}
                            </>
                          )}
                        </span>
                      </div>

                      <p className="text-xs text-gray-200 leading-relaxed">{localizedQ.explanation}</p>
                      {localizedQ.tip && (
                        <p className="text-[11px] text-cyan-300 bg-cyan-400/10 border border-cyan-400/20 rounded-xl px-2.5 py-1.5">
                          <strong>{tr.quiz.learningTipLabel}</strong> {localizedQ.tip}
                        </p>
                      )}
                      <p className="text-[11px] text-gray-400">
                        <strong className="text-gray-300">{tr.quiz.sourceLabel}</strong> {localizedQ.source}
                      </p>
                    </div>
                  )}

                  {!isSubmitted ? (
                    <button
                      type="button"
                      disabled={selectedOpt === undefined}
                      onClick={() => {
                        if (selectedOpt === undefined) {
                          notify(tr.quiz.selectOptionError, 'info');
                          return;
                        }
                        setChapterSubmittedIds(prev => ({
                          ...prev,
                          [rawQ.id]: true,
                        }));
                      }}
                      className="w-full py-3 px-4 neon-bg-cyan text-black font-black text-xs rounded-xl min-h-[44px] disabled:opacity-40"
                    >
                      {tr.quiz.submitAnswer}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (chapterQuizIndex < chapterTest.questions.length - 1) {
                          setChapterQuizIndex(i => i + 1);
                        } else {
                          handleFinishChapterTest();
                        }
                      }}
                      className="w-full py-3 px-4 bg-white text-black font-black text-xs rounded-xl min-h-[44px]"
                    >
                      {chapterQuizIndex < chapterTest.questions.length - 1
                        ? tr.quiz.nextQuestion
                        : tr.quiz.viewSummary}
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Summary & Review Phase */}
            {chapterQuizPhase === 'summary' && chapterSummary && (() => {
              const summaryReason = formatMsg(tr.quiz[chapterSummary.xpReasonKey], {
                cap: PRACTICE_XP_DAILY_CAP,
              });

              return (
                <div className="space-y-4">
                  <div className="glass rounded-2xl p-4 border-cyan-400/20 text-center space-y-2.5">
                    <div className="w-11 h-11 glass rounded-2xl flex items-center justify-center text-cyan-400 mx-auto">
                      <Target className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-cyan-300">{tr.study.syllabus.chapterPassed}</p>
                    <h4 className="text-xl font-black text-white tabular-nums">
                      {formatMsg(tr.study.syllabus.chapterTestScore, {
                        score: chapterSummary.result.score,
                        total: chapterSummary.result.total,
                        accuracy: chapterSummary.result.accuracy,
                      })}
                    </h4>
                    <p className="text-[11px] text-gray-400 font-mono">
                      {formatMsg(tr.quiz.timeTakenLabel, {
                        time: formatChapterTestElapsed(chapterSummary.durationSeconds),
                      })}
                    </p>
                    <div className="glass rounded-xl p-2.5 text-xs border-white/10">
                      {chapterSummary.xpAwarded > 0 ? (
                        <span className="font-bold text-emerald-300">
                          {formatMsg(tr.quiz.xpEarnedLine, {
                            xp: chapterSummary.xpAwarded,
                            reason: summaryReason,
                          })}
                        </span>
                      ) : (
                        <span className="text-gray-300">{summaryReason}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setChapterQuizIndex(0);
                        setChapterSelectedAnswers({});
                        setChapterSubmittedIds({});
                        setChapterSummary(null);
                        setChapterQuizElapsed(0);
                        chapterQuizStartRef.current = Date.now();
                        setChapterQuizPhase('playing');
                      }}
                      className="flex-1 py-2.5 px-3 glass border border-cyan-400/35 text-cyan-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{tr.quiz.tryAnotherSet}</span>
                    </button>
                    <button
                      type="button"
                      onClick={closeChapterTest}
                      className="flex-1 py-2.5 px-3 neon-bg-cyan text-black font-black text-xs rounded-xl"
                    >
                      {tr.common.close}
                    </button>
                  </div>

                  {/* Per-question answer & explanation review */}
                  <div className="space-y-2.5 pt-2 border-t border-white/10">
                    <h5 className="text-xs font-black text-gray-300">{tr.quiz.answerReviewTitle}</h5>
                    {chapterSummary.questions.map((rawQ, idx) => {
                      const q = getLocalizedQuizQuestion(rawQ, language);
                      const chosen = chapterSummary.selectedAnswers[rawQ.id];
                      const ok = chosen === q.correctIndex;
                      const qDiff = tr.quiz.difficulties[q.difficulty] ?? q.difficulty;

                      return (
                        <div key={q.id} className="glass rounded-xl p-3 border border-white/10 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-mono text-gray-400">
                              #{idx + 1} · {qDiff} ·{' '}
                              {q.factType === 'verified_fact' ? tr.quiz.verifiedFact : tr.quiz.generalGuidance}
                            </span>
                            <span className={cn('text-[11px] font-bold flex items-center gap-1 shrink-0', ok ? 'text-emerald-400' : 'text-amber-300')}>
                              {ok ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> {tr.quiz.correctBadge}
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3.5 h-3.5" /> {tr.quiz.reviewBadge}
                                </>
                              )}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-white leading-snug">{q.prompt}</p>
                          <p className="text-[11px] text-emerald-300">
                            {tr.quiz.answerLabel} <strong>{q.options[q.correctIndex]}</strong>
                            {!ok && chosen !== undefined && (
                              <span className="text-gray-400"> ({tr.quiz.yourPickLabel} {q.options[chosen]})</span>
                            )}
                          </p>
                          <p className="text-[11px] text-gray-300 leading-relaxed">{q.explanation}</p>
                          <p className="text-[10px] text-gray-400">{tr.quiz.sourceLabel} {q.source}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </GlassCard>
        </div>
      )}
    </div>
  );
};
