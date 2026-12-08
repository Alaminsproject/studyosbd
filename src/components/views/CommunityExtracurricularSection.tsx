import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Filter,
  Globe,
  Lock,
  Mail,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard } from '@/components/ui/GlassComponents';
import {
  CommunityExtracurricularOpportunity,
  EXTRACURRICULAR_CATEGORIES,
  EXTRACURRICULAR_FORMATS,
  EXTRACURRICULAR_OPPORTUNITY_TYPES,
  ExtracurricularCategory,
  ExtracurricularFormat,
  ExtracurricularOpportunityType,
  StudentExtracurricularRecord,
} from '@/types/community';
import {
  ADMIN_MAILTO_EMAIL,
  buildCommunityMailtoData,
  buildExtracurricularMailtoData,
  deleteStudentExtracurricularRecord,
  MAX_EVIDENCE_FILE_BYTES,
  retryQueuedExtracurricularRecord,
  sanitizeHttpUrl,
  saveStudentExtracurricularRecord,
  validateEvidenceFilePayload,
} from '@/lib/communityBackend';

type ExtracurricularSubView = 'discover' | 'my_activities' | 'showcase';

const mobileInputStyle: React.CSSProperties = {
  fontSize: '16px',
};

export const CommunityExtracurricularSection = ({
  opportunities,
  myRecords,
  sharedRecords,
  firebaseReady,
  isOnline,
  currentUid,
  submitterName,
  submitterEmail,
  onRefresh,
  notify,
  setIsKeyboardVisible,
}: {
  opportunities: CommunityExtracurricularOpportunity[];
  myRecords: StudentExtracurricularRecord[];
  sharedRecords: StudentExtracurricularRecord[];
  firebaseReady: boolean;
  isOnline: boolean;
  currentUid?: string | null;
  submitterName?: string;
  submitterEmail?: string;
  onRefresh: () => Promise<void> | void;
  notify: (msg: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible?: (visible: boolean) => void;
}) => {
  const { tr, language } = useLanguage();
  const ec = tr.community.extracurricular;

  const [subView, setSubView] = useState<ExtracurricularSubView>('discover');

  // Discovery filters (type, category, date, location, format)
  const [typeFilter, setTypeFilter] = useState<ExtracurricularOpportunityType | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ExtracurricularCategory | 'All'>('All');
  const [formatFilter, setFormatFilter] = useState<ExtracurricularFormat | 'All'>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  // Personal Activity & Achievement form state
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [oppType, setOppType] = useState<ExtracurricularOpportunityType>('competition');
  const [category, setCategory] = useState<ExtracurricularCategory>('science_fair');
  const [organizer, setOrganizer] = useState('');
  const [activityDate, setActivityDate] = useState('');
  const [format, setFormat] = useState<ExtracurricularFormat>('in_person');
  const [location, setLocation] = useState('Chatkhil, Noakhali');
  const [roleOrPosition, setRoleOrPosition] = useState('');
  const [awardOrAchievement, setAwardOrAchievement] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [evidenceFileName, setEvidenceFileName] = useState<string | undefined>(undefined);
  const [evidenceMimeType, setEvidenceMimeType] = useState<string | undefined>(undefined);
  const [evidenceDataUrl, setEvidenceDataUrl] = useState<string | undefined>(undefined);
  // Private by default: shareConsent MUST start false
  const [shareConsent, setShareConsent] = useState(false);
  const [publicDisplayName, setPublicDisplayName] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [lastSavedMailto, setLastSavedMailto] = useState<{
    message: string;
    href: string;
    gmailWebHref: string;
    subject: string;
    body: string;
  } | null>(null);
  const [previewAttachment, setPreviewAttachment] = useState<{
    fileName: string;
    mimeType: string;
    dataUrl: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasActiveFilters =
    typeFilter !== 'All' ||
    categoryFilter !== 'All' ||
    formatFilter !== 'All' ||
    dateFilter.trim().length > 0 ||
    locationFilter.trim().length > 0;

  const resetFilters = () => {
    setTypeFilter('All');
    setCategoryFilter('All');
    setFormatFilter('All');
    setDateFilter('');
    setLocationFilter('');
  };

  const filteredOpportunities = useMemo(() => {
    const dateQ = dateFilter.trim().toLowerCase();
    const locQ = locationFilter.trim().toLowerCase();

    return opportunities.filter(item => {
      if (typeFilter !== 'All' && item.opportunityType !== typeFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (formatFilter !== 'All' && item.format !== formatFilter) return false;
      if (dateQ) {
        const hayDate = `${item.eventDate ?? ''} ${item.deadline ?? ''}`.toLowerCase();
        if (!hayDate.includes(dateQ)) return false;
      }
      if (locQ) {
        const hayLoc = `${item.location ?? ''} ${ec.formats[item.format]} ${item.format}`.toLowerCase();
        if (!hayLoc.includes(locQ)) return false;
      }
      return true;
    });
  }, [opportunities, typeFilter, categoryFilter, formatFilter, dateFilter, locationFilter, ec.formats]);

  const resetActivityForm = () => {
    setEditingId(undefined);
    setEditingCreatedAt(undefined);
    setTitle('');
    setOppType('competition');
    setCategory('science_fair');
    setOrganizer('');
    setActivityDate('');
    setFormat('in_person');
    setLocation('Chatkhil, Noakhali');
    setRoleOrPosition('');
    setAwardOrAchievement('');
    setDescription('');
    setEvidenceUrl('');
    setEvidenceFileName(undefined);
    setEvidenceMimeType(undefined);
    setEvidenceDataUrl(undefined);
    setShareConsent(false);
    setPublicDisplayName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      notify(ec.myActivities.errFileType, 'info');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_EVIDENCE_FILE_BYTES) {
      notify(ec.myActivities.errFileSize, 'info');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const check = validateEvidenceFilePayload({
        fileName: file.name,
        mimeType: file.type,
        dataUrl: result,
      });
      if (!check.valid) {
        if (check.errorCode === 'file_too_large') notify(ec.myActivities.errFileSize, 'info');
        else if (check.errorCode === 'invalid_type') notify(ec.myActivities.errFileType, 'info');
        else notify(ec.myActivities.errFileData, 'info');
        return;
      }
      setEvidenceFileName(check.fileName);
      setEvidenceMimeType(check.mimeType);
      setEvidenceDataUrl(check.dataUrl);
    };
    reader.onerror = () => {
      notify(ec.myActivities.errFileData, 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveStudentExtracurricularRecord(
        {
          id: editingId,
          createdAt: editingCreatedAt,
          title,
          opportunityType: oppType,
          category,
          organizer,
          activityDate,
          format,
          location,
          roleOrPosition,
          awardOrAchievement,
          description,
          evidenceUrl,
          evidenceFileName,
          evidenceMimeType,
          evidenceDataUrl,
          shareConsent,
          publicDisplayName,
          submitterName,
          submitterEmail,
        },
        currentUid,
        isOnline
      );

      if (!res.ok) {
        if (res.errorCode === 'missing_title') notify(ec.myActivities.errTitle, 'info');
        else if (res.errorCode === 'missing_desc') notify(ec.myActivities.errDesc, 'info');
        else if (res.errorCode === 'invalid_url') notify(ec.myActivities.errUrl, 'info');
        else if (res.errorCode === 'invalid_type') notify(ec.myActivities.errFileType, 'info');
        else if (res.errorCode === 'file_too_large') notify(ec.myActivities.errFileSize, 'info');
        else notify(ec.myActivities.errFileData, 'info');
        return;
      }

      const wasConsented = shareConsent;
      const savedMailto = res.record
        ? buildExtracurricularMailtoData(res.record, { submitterName, submitterEmail })
        : null;
      resetActivityForm();
      setIsKeyboardVisible?.(false);
      await onRefresh();
      let statusMsg = ec.myActivities.savedPrivateToast;
      if (!wasConsented) {
        notify(ec.myActivities.savedPrivateToast, 'success');
      } else if (res.emailNotificationState === 'sent') {
        statusMsg =
          language === 'bn'
            ? `${ec.myActivities.savedConsentPendingToast} (studyosbd@gmail.com-এ পাঠানো হয়েছে)`
            : `${ec.myActivities.savedConsentPendingToast} (Emailed to studyosbd@gmail.com)`;
        notify(statusMsg, 'success');
      } else if (res.emailNotificationState === 'failed') {
        statusMsg =
          language === 'bn'
            ? 'সংরক্ষিত হয়েছে। নিচের Mail বাটন দিয়ে studyosbd@gmail.com-এ পাঠাতে পারবেন।'
            : 'Saved. You can send via the Mail button below to studyosbd@gmail.com.';
        notify(statusMsg, 'info');
      } else {
        statusMsg = ec.myActivities.savedConsentPendingToast;
        notify(statusMsg, 'success');
      }
      if (savedMailto) {
        setLastSavedMailto({
          message: statusMsg,
          ...savedMailto,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEditRecord = (rec: StudentExtracurricularRecord) => {
    setEditingId(rec.id);
    setEditingCreatedAt(rec.createdAt);
    setTitle(rec.title);
    setOppType(rec.opportunityType);
    setCategory(rec.category);
    setOrganizer(rec.organizer ?? '');
    setActivityDate(rec.activityDate ?? '');
    setFormat(rec.format);
    setLocation(rec.location ?? '');
    setRoleOrPosition(rec.roleOrPosition ?? '');
    setAwardOrAchievement(rec.awardOrAchievement ?? '');
    setDescription(rec.description);
    setEvidenceUrl(rec.evidenceUrl ?? '');
    setEvidenceFileName(rec.evidenceFileName);
    setEvidenceMimeType(rec.evidenceMimeType);
    setEvidenceDataUrl(rec.evidenceDataUrl);
    setShareConsent(Boolean(rec.shareConsent));
    setPublicDisplayName(rec.publicDisplayName ?? '');
    setSubView('my_activities');
  };

  const handleDeleteRecord = async (recordId: string) => {
    await deleteStudentExtracurricularRecord(recordId, currentUid, isOnline);
    setConfirmDeleteId(null);
    if (editingId === recordId) resetActivityForm();
    await onRefresh();
    notify(ec.myActivities.deletedToast, 'info');
  };

  const handleRetryRecordSync = async (recordId: string) => {
    const res = await retryQueuedExtracurricularRecord(recordId, {
      submitterName,
      submitterEmail,
    });
    await onRefresh();
    if (res.ok) notify(ec.myActivities.savedConsentPendingToast, 'success');
    else notify(res.emailNotificationError || tr.community.form.savedRetryFailedToast, 'info');
  };

  return (
    <div className="space-y-4">
      {/* Header + 3 Independent Sub-views */}
      <GlassCard className="p-4 border-white/10 space-y-3">
        <div>
          <h3 className="text-xs font-black text-white flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{ec.headerTitle}</span>
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{ec.headerSub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setSubView('discover');
              setIsKeyboardVisible?.(false);
            }}
            className={cn(
              'py-2.5 px-3 rounded-xl text-xs font-black border min-h-[42px] flex items-center justify-center gap-1.5',
              subView === 'discover'
                ? 'neon-bg-cyan text-black border-cyan-300'
                : 'glass border-white/10 text-gray-300 hover:text-white'
            )}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>{ec.subViews.discover}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSubView('my_activities');
              setIsKeyboardVisible?.(false);
            }}
            className={cn(
              'py-2.5 px-3 rounded-xl text-xs font-black border min-h-[42px] flex items-center justify-center gap-1.5',
              subView === 'my_activities'
                ? 'neon-bg-cyan text-black border-cyan-300'
                : 'glass border-white/10 text-gray-300 hover:text-white'
            )}
          >
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span>
              {ec.subViews.myActivities}
              {myRecords.length > 0 ? ` (${myRecords.length})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSubView('showcase');
              setIsKeyboardVisible?.(false);
            }}
            className={cn(
              'py-2.5 px-3 rounded-xl text-xs font-black border min-h-[42px] flex items-center justify-center gap-1.5',
              subView === 'showcase'
                ? 'neon-bg-cyan text-black border-cyan-300'
                : 'glass border-white/10 text-gray-300 hover:text-white'
            )}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {ec.subViews.sharedShowcase}
              {sharedRecords.length > 0 ? ` (${sharedRecords.length})` : ''}
            </span>
          </button>
        </div>
      </GlassCard>

      {/* SUB-VIEW 1: EXPLORE COMPETITIONS, CLUBS, EVENTS & WORKSHOPS, LEADERSHIP */}
      {subView === 'discover' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3">
            {/* 4 Extracurricular Pillars Quick Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...EXTRACURRICULAR_OPPORTUNITY_TYPES] as const).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border whitespace-nowrap shrink-0 min-h-[34px]',
                    typeFilter === t
                      ? 'bg-cyan-400/20 border-cyan-400/40 text-cyan-200'
                      : 'glass border-white/10 text-gray-400 hover:text-white'
                  )}
                >
                  {ec.types[t]}
                </button>
              ))}
            </div>

            {/* Category, Format, Date & Location Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> {ec.filters.categoryLabel}
                </label>
                <select
                  aria-label={ec.filters.categoryLabel}
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value as ExtracurricularCategory | 'All')}
                  style={mobileInputStyle}
                  className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400"
                >
                  <option value="All" className="bg-slate-900 text-white">
                    {ec.categories.All}
                  </option>
                  {EXTRACURRICULAR_CATEGORIES.map(cat => (
                    <option key={cat} value={cat} className="bg-slate-900 text-white">
                      {ec.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                  <Globe className="w-3 h-3" /> {ec.filters.formatLabel}
                </label>
                <select
                  aria-label={ec.filters.formatLabel}
                  value={formatFilter}
                  onChange={e => setFormatFilter(e.target.value as ExtracurricularFormat | 'All')}
                  style={mobileInputStyle}
                  className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400"
                >
                  <option value="All" className="bg-slate-900 text-white">
                    {ec.formats.All}
                  </option>
                  {EXTRACURRICULAR_FORMATS.map(fmt => (
                    <option key={fmt} value={fmt} className="bg-slate-900 text-white">
                      {ec.formats[fmt]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={dateFilter}
                  onChange={e => setDateFilter(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  placeholder={ec.filters.datePlaceholder}
                  style={mobileInputStyle}
                  className="w-full bg-white/5 border border-white/15 rounded-xl pl-8 pr-3 py-2 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={locationFilter}
                  onChange={e => setLocationFilter(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  placeholder={ec.filters.locationPlaceholder}
                  style={mobileInputStyle}
                  className="w-full bg-white/5 border border-white/15 rounded-xl pl-8 pr-3 py-2 text-white outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 glass border border-white/15 rounded-lg text-[10px] font-bold text-cyan-300"
                >
                  <RotateCcw className="w-3 h-3" /> {ec.filters.resetBtn}
                </button>
              </div>
            )}
          </GlassCard>

          {opportunities.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400">{ec.board.noOpportunities}</GlassCard>
          ) : filteredOpportunities.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400 space-y-2">
              <p>{ec.board.noFiltered}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-1.5 glass border border-cyan-400/30 rounded-lg text-[11px] font-bold text-cyan-300"
              >
                {ec.filters.resetBtn}
              </button>
            </GlassCard>
          ) : (
            filteredOpportunities.map(item => {
              const safeUrl = sanitizeHttpUrl(item.registrationUrl);
              const displayTitle = language === 'bn' && item.titleBn ? item.titleBn : item.title;
              const displaySummary = language === 'bn' && item.summaryBn ? item.summaryBn : item.summary;

              return (
                <GlassCard key={item.id} className="p-4 border-white/10 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-md bg-cyan-400/15 text-cyan-300 border border-cyan-400/25">
                          {ec.types[item.opportunityType]}
                        </span>
                        <span className="text-gray-300">{ec.categories[item.category]}</span>
                        <span className="px-1.5 py-0.5 rounded bg-white/10 text-gray-200">
                          {ec.formats[item.format]}
                        </span>
                      </div>
                      <h4 className="text-xs font-black text-white break-words pt-0.5">{displayTitle}</h4>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-emerald-300 shrink-0">
                      {tr.community.statuses[item.status]}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed break-words">{displaySummary}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-gray-400 pt-1 border-t border-white/10">
                    <span>
                      {ec.board.organizerLabel} <strong className="text-gray-200">{item.organizer}</strong>
                    </span>
                    {item.eventDate && (
                      <span>
                        {ec.board.eventDateLabel} <strong className="text-gray-200">{item.eventDate}</strong>
                      </span>
                    )}
                    {item.deadline && (
                      <span>
                        {ec.board.deadlineLabel} <strong className="text-amber-300">{item.deadline}</strong>
                      </span>
                    )}
                    {item.location && (
                      <span>
                        {ec.board.locationLabel} <strong className="text-gray-200">{item.location}</strong>
                      </span>
                    )}
                    {item.eligibility && (
                      <span className="sm:col-span-2">
                        {ec.board.eligibilityLabel} <strong className="text-gray-200">{item.eligibility}</strong>
                      </span>
                    )}
                    {item.registrationDetails && (
                      <span className="sm:col-span-2">
                        {ec.board.regDetailsLabel}{' '}
                        <strong className="text-gray-200">{item.registrationDetails}</strong>
                      </span>
                    )}
                  </div>

                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 glass border border-cyan-400/30 rounded-xl text-xs font-bold text-cyan-300 min-h-[38px]"
                    >
                      <span>{ec.board.regOpenBtn}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {/* SUB-VIEW 2: MY ACTIVITIES & ACHIEVEMENTS (PRIVATE BY DEFAULT + OPTIONAL EVIDENCE) */}
      {subView === 'my_activities' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3.5">
            <div>
              <h4 className="text-xs font-black text-white">{ec.myActivities.title}</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">{ec.myActivities.sub}</p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-start gap-2">
              <Lock className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <p className="text-[11px] text-emerald-200 leading-relaxed">{ec.myActivities.privacyBanner}</p>
            </div>

            <form onSubmit={handleSaveActivity} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  <span>{editingId ? ec.myActivities.formEditTitle : ec.myActivities.formAddTitle}</span>
                </p>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetActivityForm}
                    className="px-2.5 py-1 glass rounded-lg text-[10px] font-bold text-gray-300"
                  >
                    {ec.myActivities.cancelEditBtn}
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.titleLabel}</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  placeholder={ec.myActivities.titlePlaceholder}
                  style={mobileInputStyle}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.typeLabel}</label>
                  <select
                    aria-label={ec.myActivities.typeLabel}
                    value={oppType}
                    onChange={e => setOppType(e.target.value as ExtracurricularOpportunityType)}
                    style={mobileInputStyle}
                    className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
                  >
                    {EXTRACURRICULAR_OPPORTUNITY_TYPES.map(t => (
                      <option key={t} value={t} className="bg-slate-900 text-white">
                        {ec.types[t]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.categoryLabel}</label>
                  <select
                    aria-label={ec.myActivities.categoryLabel}
                    value={category}
                    onChange={e => setCategory(e.target.value as ExtracurricularCategory)}
                    style={mobileInputStyle}
                    className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
                  >
                    {EXTRACURRICULAR_CATEGORIES.map(c => (
                      <option key={c} value={c} className="bg-slate-900 text-white">
                        {ec.categories[c]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.formatLabel}</label>
                  <select
                    aria-label={ec.myActivities.formatLabel}
                    value={format}
                    onChange={e => setFormat(e.target.value as ExtracurricularFormat)}
                    style={mobileInputStyle}
                    className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
                  >
                    {EXTRACURRICULAR_FORMATS.map(fmt => (
                      <option key={fmt} value={fmt} className="bg-slate-900 text-white">
                        {ec.formats[fmt]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.organizerLabel}</label>
                  <input
                    type="text"
                    value={organizer}
                    onChange={e => setOrganizer(e.target.value)}
                    onFocus={() => setIsKeyboardVisible?.(true)}
                    onBlur={() => setIsKeyboardVisible?.(false)}
                    placeholder={ec.myActivities.organizerPlaceholder}
                    style={mobileInputStyle}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.dateLabel}</label>
                  <input
                    type="text"
                    value={activityDate}
                    onChange={e => setActivityDate(e.target.value)}
                    onFocus={() => setIsKeyboardVisible?.(true)}
                    onBlur={() => setIsKeyboardVisible?.(false)}
                    placeholder="YYYY-MM-DD"
                    style={mobileInputStyle}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.locationLabel}</label>
                  <input
                    type="text"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    onFocus={() => setIsKeyboardVisible?.(true)}
                    onBlur={() => setIsKeyboardVisible?.(false)}
                    placeholder={ec.myActivities.locationPlaceholder}
                    style={mobileInputStyle}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.roleLabel}</label>
                  <input
                    type="text"
                    value={roleOrPosition}
                    onChange={e => setRoleOrPosition(e.target.value)}
                    onFocus={() => setIsKeyboardVisible?.(true)}
                    onBlur={() => setIsKeyboardVisible?.(false)}
                    placeholder={ec.myActivities.rolePlaceholder}
                    style={mobileInputStyle}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.awardLabel}</label>
                <input
                  type="text"
                  value={awardOrAchievement}
                  onChange={e => setAwardOrAchievement(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  placeholder={ec.myActivities.awardPlaceholder}
                  style={mobileInputStyle}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">{ec.myActivities.descLabel}</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  placeholder={ec.myActivities.descPlaceholder}
                  style={mobileInputStyle}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              {/* Optional Certificate / Evidence Link & File Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">
                    {ec.myActivities.evidenceUrlLabel}
                  </label>
                  <input
                    type="url"
                    value={evidenceUrl}
                    onChange={e => setEvidenceUrl(e.target.value)}
                    onFocus={() => setIsKeyboardVisible?.(true)}
                    onBlur={() => setIsKeyboardVisible?.(false)}
                    placeholder={ec.myActivities.evidenceUrlPlaceholder}
                    style={mobileInputStyle}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">
                    {ec.myActivities.evidenceFileLabel}
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full px-3 py-2.5 glass border border-white/15 rounded-xl text-xs font-bold text-cyan-300 cursor-pointer hover:bg-white/10 min-h-[44px]">
                    <Upload className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{evidenceFileName || ec.myActivities.evidenceFileHint}</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  {evidenceDataUrl && (
                    <div className="flex items-center justify-between gap-2 text-[10px] text-emerald-300 pt-1">
                      <span className="truncate">
                        {ec.myActivities.selectedFileLabel} {evidenceFileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEvidenceFileName(undefined);
                          setEvidenceMimeType(undefined);
                          setEvidenceDataUrl(undefined);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-red-300 font-bold shrink-0"
                      >
                        {ec.myActivities.removeFileBtn}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Explicit Share Consent Opt-in (Off by default) */}
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <label className="flex items-start gap-2.5 text-xs text-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareConsent}
                    onChange={e => setShareConsent(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-cyan-400 shrink-0"
                  />
                  <span>
                    <strong className="block text-white">{ec.myActivities.shareConsentLabel}</strong>
                    <span className="text-[11px] text-gray-400 block mt-0.5">{ec.myActivities.shareConsentHint}</span>
                  </span>
                </label>

                {shareConsent && (
                  <div className="space-y-1 pt-1">
                    <label className="text-[11px] font-bold text-gray-300 block">
                      {ec.myActivities.publicNameLabel}
                    </label>
                    <input
                      type="text"
                      value={publicDisplayName}
                      onChange={e => setPublicDisplayName(e.target.value)}
                      onFocus={() => setIsKeyboardVisible?.(true)}
                      onBlur={() => setIsKeyboardVisible?.(false)}
                      placeholder={ec.myActivities.publicNamePlaceholder}
                      style={mobileInputStyle}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 neon-bg-cyan text-black font-black text-xs rounded-xl min-h-[46px] disabled:opacity-50"
              >
                {editingId ? ec.myActivities.updateBtn : ec.myActivities.saveBtn}
              </button>

              {title.trim().length >= 2 && description.trim().length >= 5 && (
                <a
                  href={
                    buildCommunityMailtoData({
                      submissionId: editingId || 'draft_preview',
                      type: 'extracurricular_share',
                      title,
                      description,
                      classLevelOrCategory: `${oppType} / ${category}`,
                      districtOrArea: location,
                      contactName: publicDisplayName || submitterName || 'Student',
                      email: submitterEmail,
                      preferredContactMethod: submitterEmail ? 'email' : 'other',
                      organizer,
                      activityDate,
                      format,
                      roleOrPosition,
                      awardOrAchievement,
                      evidenceUrl,
                    }).href
                  }
                  className="w-full py-2.5 px-3 glass border border-emerald-400/35 text-emerald-300 font-bold text-[11px] rounded-xl flex items-center justify-center gap-1.5 min-h-[42px]"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {language === 'bn'
                      ? `সরাসরি Mail অ্যাপ দিয়ে ${ADMIN_MAILTO_EMAIL}-এ পাঠান`
                      : `Send directly via Email App (${ADMIN_MAILTO_EMAIL})`}
                  </span>
                </a>
              )}
            </form>

            {lastSavedMailto && (
              <div className="p-3.5 rounded-xl border bg-emerald-500/15 border-emerald-400/35 text-emerald-100 text-[11px] space-y-2.5">
                <p className="leading-relaxed break-words font-semibold">{lastSavedMailto.message}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={lastSavedMailto.gmailWebHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 neon-bg-cyan text-black rounded-xl text-[11px] font-black shadow-sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>{language === 'bn' ? 'Gmail Web-এ খুলুন' : 'Open Gmail Web'}</span>
                  </a>
                  <a
                    href={lastSavedMailto.href}
                    className="inline-flex items-center gap-1.5 px-3 py-2 glass border border-emerald-400/35 text-emerald-200 rounded-xl text-[11px] font-bold"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>{language === 'bn' ? 'Mail অ্যাপ খুলুন' : 'Open Mail App'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const text = `To: ${ADMIN_MAILTO_EMAIL}\nSubject: ${lastSavedMailto.subject}\n\n${lastSavedMailto.body}`;
                      navigator.clipboard?.writeText(text).then(
                        () =>
                          notify(
                            language === 'bn' ? 'ফরম্যাট করা টেক্সট কপি হয়েছে।' : 'Formatted email text copied.',
                            'success'
                          ),
                        () =>
                          notify(
                            language === 'bn' ? 'কপি করা যায়নি।' : 'Unable to copy text.',
                            'info'
                          )
                      );
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl glass border border-white/20 text-[10px] font-bold text-white"
                  >
                    <Copy className="w-3 h-3 shrink-0" />
                    <span>{language === 'bn' ? 'টেক্সট কপি' : 'Copy Email'}</span>
                  </button>
                </div>
              </div>
            )}
          </GlassCard>

          {/* Student's Saved Records List */}
          {myRecords.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400">{ec.myActivities.emptyList}</GlassCard>
          ) : (
            myRecords.map(rec => {
              const safeUrl = sanitizeHttpUrl(rec.evidenceUrl);
              const shareBadgeClass =
                rec.shareStatus === 'approved'
                  ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                  : rec.shareStatus === 'pending_review'
                  ? 'bg-amber-500/15 border-amber-400/30 text-amber-300'
                  : rec.shareStatus === 'rejected'
                  ? 'bg-red-500/15 border-red-400/30 text-red-300'
                  : 'bg-white/10 border-white/15 text-gray-300';

              return (
                <GlassCard key={rec.id} className="p-4 border-white/10 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-cyan-300 block">
                        {ec.types[rec.opportunityType]} • {ec.categories[rec.category]} • {ec.formats[rec.format]}
                      </span>
                      <h5 className="text-xs font-black text-white break-words">{rec.title}</h5>
                    </div>
                    <span className={cn('px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0', shareBadgeClass)}>
                      {ec.myActivities.shareStatuses[rec.shareStatus]}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed break-words">{rec.description}</p>

                  <div className="flex flex-wrap gap-3 text-[11px] text-gray-400">
                    {rec.organizer && <span>{rec.organizer}</span>}
                    {rec.activityDate && <span>• {rec.activityDate}</span>}
                    {rec.location && <span>• {rec.location}</span>}
                    {rec.roleOrPosition && <span>• {rec.roleOrPosition}</span>}
                    {rec.awardOrAchievement && (
                      <span className="text-amber-300 font-bold">★ {rec.awardOrAchievement}</span>
                    )}
                  </div>

                  {(safeUrl || rec.evidenceDataUrl) && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 glass border border-cyan-400/30 rounded-lg text-[10px] font-bold text-cyan-300"
                        >
                          <ExternalLink className="w-3 h-3" /> {ec.board.regOpenBtn}
                        </a>
                      )}
                      {rec.evidenceDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewAttachment({
                              fileName: rec.evidenceFileName || 'certificate',
                              mimeType: rec.evidenceMimeType || 'application/octet-stream',
                              dataUrl: rec.evidenceDataUrl!,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 glass border border-emerald-400/30 rounded-lg text-[10px] font-bold text-emerald-300"
                        >
                          <FileText className="w-3 h-3" /> {ec.myActivities.viewAttachmentBtn} (
                          {rec.evidenceFileName || 'file'})
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildExtracurricularMailtoData(rec, { submitterName, submitterEmail }).gmailWebHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 neon-bg-cyan text-black rounded-lg text-[10px] font-black"
                      >
                        <ExternalLink className="w-3 h-3" /> {language === 'bn' ? 'Gmail Web' : 'Gmail Web'}
                      </a>
                      <a
                        href={buildExtracurricularMailtoData(rec, { submitterName, submitterEmail }).href}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 glass border border-emerald-400/35 rounded-lg text-[10px] font-bold text-emerald-300"
                      >
                        <Mail className="w-3 h-3" /> {language === 'bn' ? 'Mail অ্যাপ' : 'Mail App'}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleEditRecord(rec)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 glass rounded-lg text-[10px] font-bold text-cyan-300"
                      >
                        <Edit3 className="w-3 h-3" /> {ec.myActivities.editBtn}
                      </button>

                      {confirmDeleteId === rec.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-red-500/20 border border-red-400/40 rounded-lg text-[10px] font-bold text-red-200"
                        >
                          <Trash2 className="w-3 h-3" /> {ec.myActivities.confirmDeleteBtn}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rec.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 glass rounded-lg text-[10px] font-bold text-red-300"
                        >
                          <Trash2 className="w-3 h-3" /> {ec.myActivities.deleteBtn}
                        </button>
                      )}
                    </div>

                    {firebaseReady && (rec.syncState === 'queued_offline' || rec.syncState === 'failed_retry') && (
                      <button
                        type="button"
                        onClick={() => handleRetryRecordSync(rec.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 glass border border-amber-400/30 rounded-lg text-[10px] font-bold text-amber-300"
                      >
                        <RefreshCw className="w-3 h-3" /> {tr.community.publicBoard.retrySyncBtn}
                      </button>
                    )}
                  </div>
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {/* SUB-VIEW 3: STUDENT SHOWCASE (EXPLICIT CONSENT + ADMIN APPROVED ONLY) */}
      {subView === 'showcase' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-1">
            <h4 className="text-xs font-black text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-300" />
              <span>{ec.myActivities.showcaseTitle}</span>
            </h4>
            <p className="text-[11px] text-gray-400">{ec.myActivities.showcaseSub}</p>
          </GlassCard>

          {sharedRecords.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400">{ec.myActivities.showcaseEmpty}</GlassCard>
          ) : (
            sharedRecords.map(rec => {
              const safeUrl = sanitizeHttpUrl(rec.evidenceUrl);
              return (
                <GlassCard key={rec.id} className="p-4 border-white/10 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-cyan-300 block">
                        {ec.types[rec.opportunityType]} • {ec.categories[rec.category]}
                      </span>
                      <h5 className="text-xs font-black text-white break-words">{rec.title}</h5>
                      <p className="text-[10px] text-emerald-300 font-semibold mt-0.5">
                        {rec.publicDisplayName || ec.myActivities.anonymousStudent}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> {ec.myActivities.shareStatuses.approved}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed break-words">{rec.description}</p>

                  <div className="flex flex-wrap gap-3 text-[11px] text-gray-400">
                    {rec.organizer && <span>{rec.organizer}</span>}
                    {rec.activityDate && <span>• {rec.activityDate}</span>}
                    {rec.roleOrPosition && <span>• {rec.roleOrPosition}</span>}
                    {rec.awardOrAchievement && (
                      <span className="text-amber-300 font-bold">★ {rec.awardOrAchievement}</span>
                    )}
                  </div>

                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 glass border border-cyan-400/30 rounded-lg text-[10px] font-bold text-cyan-300"
                    >
                      <ExternalLink className="w-3 h-3" /> {ec.board.regOpenBtn}
                    </a>
                  )}
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {/* Safe In-App Attachment Modal (no window.open / no raw HTML) */}
      {previewAttachment && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewAttachment(null)}
        >
          <div
            className="w-full max-w-md glass border border-white/20 rounded-2xl p-4 space-y-3 bg-slate-950"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black text-white truncate">{previewAttachment.fileName}</p>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                className="px-2.5 py-1 glass rounded-lg text-xs font-bold text-gray-300"
              >
                ✕
              </button>
            </div>
            {previewAttachment.mimeType.startsWith('image/') ? (
              <img
                src={previewAttachment.dataUrl}
                alt={previewAttachment.fileName}
                className="w-full max-h-[60vh] object-contain rounded-xl bg-black/40"
              />
            ) : (
              <div className="p-4 rounded-xl bg-white/5 text-center space-y-2">
                <FileText className="w-8 h-8 text-cyan-300 mx-auto" />
                <p className="text-xs text-gray-300">{previewAttachment.fileName}</p>
              </div>
            )}
            <a
              href={previewAttachment.dataUrl}
              download={previewAttachment.fileName}
              className="w-full py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
