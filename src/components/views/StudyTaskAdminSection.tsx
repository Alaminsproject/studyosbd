import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  ListChecks,
  Plus,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { STUDENT_GRADES } from '@/constants';
import { GlassCard } from '@/components/ui/GlassComponents';
import {
  AdminStudyTask,
  RecommendedWeekDay,
  StudyTaskPriority,
} from '@/types';
import {
  deleteStudyTaskAdmin,
  togglePublishStudyTaskAdmin,
  upsertStudyTaskAdmin,
} from '@/lib/studyTasksBackend';

const mobileInputStyle: React.CSSProperties = {
  fontSize: '16px',
};

const WEEKDAY_OPTIONS: RecommendedWeekDay[] = [
  'any',
  'sat',
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
];

export const StudyTaskAdminSection = ({
  isFirebaseReady,
  canOperate,
  currentUid,
  studyTasks,
  onRefresh,
  notify,
  setIsKeyboardVisible,
}: {
  isFirebaseReady: boolean;
  canOperate: boolean;
  currentUid?: string | null;
  studyTasks: AdminStudyTask[];
  onRefresh: () => Promise<void> | void;
  notify: (msg: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible?: (visible: boolean) => void;
}) => {
  const { tr } = useLanguage();

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | undefined>(undefined);
  const [editingCreatedByUid, setEditingCreatedByUid] = useState<string | undefined>(undefined);

  const [classLevel, setClassLevel] = useState<string>(STUDENT_GRADES[3] ?? 'SSC (Class 9-10)');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [instructions, setInstructions] = useState('');
  const [recommendedDay, setRecommendedDay] = useState<RecommendedWeekDay>('any');
  const [recommendedDate, setRecommendedDate] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('30');
  const [priority, setPriority] = useState<'' | StudyTaskPriority>('');
  const [stepsText, setStepsText] = useState('');
  const [published, setPublished] = useState(true);

  const [classFilter, setClassFilter] = useState<string>('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Strict runtime guard — never render admin controls unless authorized
  if (!canOperate) return null;

  const resetForm = () => {
    setEditingId(undefined);
    setEditingCreatedAt(undefined);
    setEditingCreatedByUid(undefined);
    setSubject('');
    setTopic('');
    setTitle('');
    setTargetAmount('');
    setInstructions('');
    setRecommendedDay('any');
    setRecommendedDate('');
    setEstimatedMinutes('30');
    setPriority('');
    setStepsText('');
    setPublished(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      subject.trim().length < 2 ||
      topic.trim().length < 2 ||
      title.trim().length < 2 ||
      instructions.trim().length < 2
    ) {
      notify(tr.planner.admin.errRequiredFields, 'info');
      return;
    }

    const parsedSteps = stepsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    setBusyId('save');
    try {
      await upsertStudyTaskAdmin(
        {
          id: editingId,
          createdAt: editingCreatedAt,
          createdByUid: editingCreatedByUid,
          classLevel,
          subject: subject.trim(),
          topic: topic.trim(),
          title: title.trim(),
          targetAmount: targetAmount.trim() || undefined,
          instructions: instructions.trim(),
          recommendedDay,
          recommendedDate: recommendedDate.trim() || undefined,
          estimatedMinutes: Number(estimatedMinutes) || 30,
          priority: priority || undefined,
          steps: parsedSteps.length > 0 ? parsedSteps : undefined,
          published,
        },
        currentUid
      );
      resetForm();
      setIsKeyboardVisible?.(false);
      await onRefresh();
      notify(tr.planner.admin.savedToast, 'success');
    } catch (err) {
      const msg = err instanceof Error && err.message === 'INVALID_STUDY_TASK_FIELDS'
        ? tr.planner.admin.errRequiredFields
        : tr.planner.admin.errPermission;
      notify(msg, 'info');
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePublish = async (task: AdminStudyTask) => {
    setBusyId(task.id);
    try {
      const updated = await togglePublishStudyTaskAdmin(task);
      await onRefresh();
      notify(
        updated.published ? tr.planner.admin.publishedToast : tr.planner.admin.unpublishedToast,
        'success'
      );
    } catch {
      notify(tr.planner.admin.errPermission, 'info');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (taskId: string) => {
    setBusyId(taskId);
    try {
      await deleteStudyTaskAdmin(taskId);
      if (editingId === taskId) resetForm();
      setPendingDeleteId(null);
      await onRefresh();
      notify(tr.planner.admin.deletedToast, 'info');
    } catch {
      notify(tr.planner.admin.errPermission, 'info');
    } finally {
      setBusyId(null);
    }
  };

  const handleStartEdit = (task: AdminStudyTask) => {
    setEditingId(task.id);
    setEditingCreatedAt(task.createdAt);
    setEditingCreatedByUid(task.createdByUid);
    setClassLevel(task.classLevel);
    setSubject(task.subject);
    setTopic(task.topic);
    setTitle(task.title);
    setTargetAmount(task.targetAmount ?? '');
    setInstructions(task.instructions);
    setRecommendedDay(task.recommendedDay);
    setRecommendedDate(task.recommendedDate ?? '');
    setEstimatedMinutes(String(task.estimatedMinutes));
    setPriority(task.priority ?? '');
    setStepsText((task.steps ?? []).join('\n'));
    setPublished(task.published);
  };

  const filteredTasks =
    classFilter === 'All' ? studyTasks : studyTasks.filter(t => t.classLevel === classFilter);

  return (
    <div className="space-y-4">
      <GlassCard className="p-4 border-white/10 space-y-3">
        <div>
          <h4 className="text-xs font-black text-white flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-cyan-400" />
            <span>{editingId ? tr.planner.admin.editTitle : tr.planner.admin.formTitle}</span>
          </h4>
          <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{tr.planner.admin.subtitle}</p>
        </div>

        {!isFirebaseReady && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200 leading-relaxed">
            {tr.planner.admin.localSandboxNotice}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.planner.admin.classLabel}
              </label>
              <select
                value={classLevel}
                onChange={e => setClassLevel(e.target.value)}
                style={mobileInputStyle}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
              >
                {STUDENT_GRADES.map(grade => (
                  <option key={grade} value={grade} className="bg-slate-900 text-white">
                    {tr.analytics.grades[grade] ?? grade}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.planner.admin.subjectLabel}
              </label>
              <input
                type="text"
                placeholder={tr.planner.admin.subjectPlaceholder}
                value={subject}
                onChange={e => setSubject(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.planner.admin.topicLabel}
              </label>
              <input
                type="text"
                placeholder={tr.planner.admin.topicPlaceholder}
                value={topic}
                onChange={e => setTopic(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.planner.admin.titleLabel}
              </label>
              <input
                type="text"
                placeholder={tr.planner.admin.titlePlaceholder}
                value={title}
                onChange={e => setTitle(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 block">
              {tr.planner.admin.targetAmountLabel}
            </label>
            <input
              type="text"
              placeholder={tr.planner.admin.targetAmountPlaceholder}
              value={targetAmount}
              onChange={e => setTargetAmount(e.target.value)}
              onFocus={() => setIsKeyboardVisible?.(true)}
              onBlur={() => setIsKeyboardVisible?.(false)}
              style={mobileInputStyle}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 block">
              {tr.planner.admin.instructionsLabel}
            </label>
            <textarea
              rows={2}
              placeholder={tr.planner.admin.instructionsPlaceholder}
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              onFocus={() => setIsKeyboardVisible?.(true)}
              onBlur={() => setIsKeyboardVisible?.(false)}
              style={mobileInputStyle}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.planner.admin.recommendedDayLabel}
              </label>
              <select
                value={recommendedDay}
                onChange={e => setRecommendedDay(e.target.value as RecommendedWeekDay)}
                style={mobileInputStyle}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
              >
                {WEEKDAY_OPTIONS.map(d => (
                  <option key={d} value={d} className="bg-slate-900 text-white">
                    {tr.planner.weekdays[d]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.planner.admin.recommendedDateLabel}
              </label>
              <input
                type="date"
                value={recommendedDate}
                onChange={e => setRecommendedDate(e.target.value)}
                style={mobileInputStyle}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400 [color-scheme:dark]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.planner.admin.estimatedMinutesLabel}
              </label>
              <input
                type="number"
                min={5}
                max={360}
                value={estimatedMinutes}
                onChange={e => setEstimatedMinutes(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.planner.admin.priorityLabel}
              </label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as '' | StudyTaskPriority)}
                style={mobileInputStyle}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
              >
                <option value="" className="bg-slate-900 text-gray-300">
                  {tr.planner.admin.priorityOptionalNone}
                </option>
                {(['high', 'medium', 'low'] as const).map(p => (
                  <option key={p} value={p} className="bg-slate-900 text-white">
                    {tr.planner.priorities[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 block">
              {tr.planner.admin.stepsLabel}
            </label>
            <textarea
              rows={3}
              placeholder={tr.planner.admin.stepsPlaceholder}
              value={stepsText}
              onChange={e => setStepsText(e.target.value)}
              onFocus={() => setIsKeyboardVisible?.(true)}
              onBlur={() => setIsKeyboardVisible?.(false)}
              style={mobileInputStyle}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
            />
            <p className="text-[10px] text-gray-400">{tr.planner.admin.stepsHint}</p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-gray-200 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={published}
              onChange={e => setPublished(e.target.checked)}
              className="w-4 h-4 accent-cyan-400"
            />
            <span>{tr.planner.admin.publishToggleLabel}</span>
          </label>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={busyId === 'save'}
              className="flex-1 py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl disabled:opacity-40 min-h-[44px]"
            >
              {editingId ? tr.planner.admin.updateTaskBtn : tr.planner.admin.saveTaskBtn}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3.5 py-2.5 glass rounded-xl text-xs font-bold text-gray-300 min-h-[44px]"
              >
                {tr.planner.admin.resetFormBtn}
              </button>
            )}
          </div>
        </form>
      </GlassCard>

      {/* Class Filter */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setClassFilter('All')}
          className={cn(
            'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border min-h-[34px]',
            classFilter === 'All'
              ? 'bg-cyan-400/20 border-cyan-400/40 text-cyan-200'
              : 'glass border-white/10 text-gray-400'
          )}
        >
          {tr.planner.admin.filterAllClasses} ({studyTasks.length})
        </button>
        {STUDENT_GRADES.map(grade => {
          const count = studyTasks.filter(t => t.classLevel === grade).length;
          if (count === 0) return null;
          return (
            <button
              key={grade}
              type="button"
              onClick={() => setClassFilter(grade)}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border min-h-[34px]',
                classFilter === grade
                  ? 'bg-cyan-400/20 border-cyan-400/40 text-cyan-200'
                  : 'glass border-white/10 text-gray-400'
              )}
            >
              {tr.analytics.grades[grade] ?? grade} ({count})
            </button>
          );
        })}
      </div>

      {/* Existing Study Tasks */}
      {filteredTasks.length === 0 ? (
        <GlassCard className="p-6 text-center text-xs text-gray-400">
          {tr.planner.admin.emptyList}
        </GlassCard>
      ) : (
        filteredTasks.map(task => (
          <GlassCard key={task.id} className="p-3.5 border-white/10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-bold text-cyan-300">
                    {tr.analytics.grades[task.classLevel] ?? task.classLevel} • {task.subject}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border',
                      task.published
                        ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                    )}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {task.published ? tr.planner.admin.publishedBadge : tr.planner.admin.draftBadge}
                  </span>
                  {task.priority && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/10 text-gray-200">
                      {tr.planner.priorities[task.priority]}
                    </span>
                  )}
                </div>
                <p className="text-xs font-black text-white break-words">{task.title}</p>
                <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                  <BookOpen className="w-3 h-3 shrink-0" />
                  <span className="truncate">{task.topic}</span>
                </p>
              </div>
            </div>

            {task.targetAmount && (
              <p className="text-[11px] text-cyan-200/90">
                <strong className="text-gray-300">{tr.planner.cardLabels.howMuchToStudy}:</strong> {task.targetAmount}
              </p>
            )}
            <p className="text-xs text-gray-300 leading-relaxed">{task.instructions}</p>

            {task.steps && task.steps.length > 0 && (
              <div className="bg-white/5 rounded-xl p-2.5 space-y-1">
                <p className="text-[10px] font-bold text-gray-300 flex items-center gap-1">
                  <ListChecks className="w-3 h-3 text-cyan-400" />
                  <span>{tr.planner.cardLabels.stepsTitle}</span>
                </p>
                <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-gray-300">
                  {task.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-400">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {task.recommendedDate || tr.planner.weekdays[task.recommendedDay]}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {task.estimatedMinutes} {tr.planner.cardLabels.minutesUnit}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={busyId === task.id}
                onClick={() => handleTogglePublish(task)}
                className={cn(
                  'px-3 py-1.5 glass rounded-lg text-[11px] font-bold inline-flex items-center gap-1 border min-h-[36px]',
                  task.published
                    ? 'border-amber-400/30 text-amber-200'
                    : 'border-emerald-400/35 text-emerald-300'
                )}
              >
                {task.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{task.published ? tr.planner.admin.unpublishBtn : tr.planner.admin.publishBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => handleStartEdit(task)}
                className="px-3 py-1.5 glass rounded-lg text-[11px] font-bold text-cyan-300 border border-white/10 inline-flex items-center gap-1 min-h-[36px]"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{tr.planner.admin.editBtn}</span>
              </button>

              {pendingDeleteId === task.id ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busyId === task.id}
                    onClick={() => handleDelete(task.id)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-red-500/25 border border-red-400/40 text-red-200 min-h-[36px]"
                  >
                    {tr.common.confirm}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(null)}
                    className="px-2.5 py-1.5 glass rounded-lg text-[11px] font-bold text-gray-300 min-h-[36px]"
                  >
                    {tr.common.cancel}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPendingDeleteId(task.id)}
                  className="px-3 py-1.5 glass rounded-lg text-[11px] font-bold text-red-300 border border-white/10 inline-flex items-center gap-1 min-h-[36px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{tr.planner.admin.deleteBtn}</span>
                </button>
              )}
            </div>
          </GlassCard>
        ))
      )}
    </div>
  );
};
