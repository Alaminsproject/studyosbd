import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  GitMerge,
  HeartHandshake,
  History,
  Inbox,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard } from '@/components/ui/GlassComponents';
import { StudyTaskAdminSection } from '@/components/views/StudyTaskAdminSection';
import { AdminStudyTask } from '@/types';
import {
  COMMUNITY_STATUSES,
  CommunityExtracurricularOpportunity,
  CommunityHistoricalRecord,
  CommunityOpportunity,
  CommunityStatus,
  CommunitySubmission,
  CommunityVolunteerActivity,
  EXTRACURRICULAR_CATEGORIES,
  EXTRACURRICULAR_FORMATS,
  EXTRACURRICULAR_OPPORTUNITY_TYPES,
  ExtracurricularCategory,
  ExtracurricularFormat,
  ExtracurricularOpportunityType,
  HISTORICAL_RECORD_CATEGORIES,
  HistoricalRecordCategory,
  HistoricalVerificationStatus,
  OPPORTUNITY_CATEGORIES,
  OpportunityCategory,
  PrivateContactDetails,
  StudentExtracurricularRecord,
} from '@/types/community';
import {
  deleteExtracurricularOpportunityAdmin,
  fetchSubmissionPrivateContact,
  matchBookDonorAndRequester,
  publishAnonymizedBookListing,
  sanitizeHttpUrl,
  updateCommunitySubmissionAdmin,
  updateStudentActivityShareStatusAdmin,
  upsertExtracurricularOpportunityAdmin,
  upsertHistoricalRecordAdmin,
  upsertOpportunityAdmin,
  upsertVolunteerActivityAdmin,
} from '@/lib/communityBackend';

type AdminSubTab = 'inbox' | 'study_tasks' | 'matching' | 'opportunities' | 'extracurricular' | 'volunteer' | 'history';

const mobileInputStyle: React.CSSProperties = {
  fontSize: '16px',
};

export const CommunityAdminPanel = ({
  isFirebaseReady,
  isSignedIn,
  isAdminUser,
  currentUid,
  previewModeEnabled,
  onTogglePreviewMode,
  submissions,
  opportunities,
  volunteerActivities,
  historicalRecords,
  extracurricularOpportunities = [],
  sharedExtracurricularRecords = [],
  studyTasks = [],
  adminErrors = [],
  onRefresh,
  notify,
  setIsKeyboardVisible,
}: {
  isFirebaseReady: boolean;
  isSignedIn: boolean;
  isAdminUser: boolean;
  currentUid?: string | null;
  previewModeEnabled: boolean;
  onTogglePreviewMode: (enabled: boolean) => void;
  submissions: CommunitySubmission[];
  opportunities: CommunityOpportunity[];
  volunteerActivities: CommunityVolunteerActivity[];
  historicalRecords: CommunityHistoricalRecord[];
  extracurricularOpportunities?: CommunityExtracurricularOpportunity[];
  sharedExtracurricularRecords?: StudentExtracurricularRecord[];
  studyTasks?: AdminStudyTask[];
  adminErrors?: string[];
  onRefresh: () => Promise<void> | void;
  notify: (msg: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible?: (visible: boolean) => void;
}) => {
  const { tr } = useLanguage();
  const [adminTab, setAdminTab] = useState<AdminSubTab>('inbox');
  const [statusFilter, setStatusFilter] = useState<CommunityStatus | 'All'>('All');
  const [refreshing, setRefreshing] = useState(false);

  // Inbox item inline edit state
  const [revealedContacts, setRevealedContacts] = useState<Record<string, PrivateContactDetails | null>>({});
  const [statusDrafts, setStatusDrafts] = useState<Record<string, CommunityStatus>>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Book matching state
  const [selectedDonorId, setSelectedDonorId] = useState('');
  const [selectedReqId, setSelectedReqId] = useState('');
  const [matchNote, setMatchNote] = useState('');

  // Opportunity form state
  const [editingOppId, setEditingOppId] = useState<string | undefined>(undefined);
  const [editingOppCreatedAt, setEditingOppCreatedAt] = useState<string | undefined>(undefined);
  const [oppTitle, setOppTitle] = useState('');
  const [oppOrg, setOppOrg] = useState('');
  const [oppCat, setOppCat] = useState<OpportunityCategory>('scholarship');
  const [oppDeadline, setOppDeadline] = useState('');
  const [oppEligibility, setOppEligibility] = useState('');
  const [oppUrl, setOppUrl] = useState('');
  const [oppSummary, setOppSummary] = useState('');
  const [oppStatus, setOppStatus] = useState<'Approved' | 'In Progress' | 'Fulfilled' | 'Cancelled'>('Approved');
  const [oppPublished, setOppPublished] = useState(true);

  // Volunteer form state
  const [editingVolId, setEditingVolId] = useState<string | undefined>(undefined);
  const [editingVolCreatedAt, setEditingVolCreatedAt] = useState<string | undefined>(undefined);
  const [volTitle, setVolTitle] = useState('');
  const [volArea, setVolArea] = useState('');
  const [volSchedule, setVolSchedule] = useState('');
  const [volNeeded, setVolNeeded] = useState('');
  const [volDesc, setVolDesc] = useState('');
  const [volStatus, setVolStatus] = useState<CommunityStatus>('Approved');
  const [volPublished, setVolPublished] = useState(true);

  // Historical contribution form state (unknown fields kept blank -> shown as Unknown)
  const [editingHistId, setEditingHistId] = useState<string | undefined>(undefined);
  const [editingHistCreatedAt, setEditingHistCreatedAt] = useState<string | undefined>(undefined);
  const [histTitle, setHistTitle] = useState('');
  const [histCat, setHistCat] = useState<HistoricalRecordCategory>('book_donation');
  const [histDesc, setHistDesc] = useState('');
  const [histDate, setHistDate] = useState('');
  const [histQty, setHistQty] = useState('');
  const [histBeneficiaries, setHistBeneficiaries] = useState('');
  const [histLocation, setHistLocation] = useState('');
  const [histEvidence, setHistEvidence] = useState('');
  const [histVerification, setHistVerification] = useState<HistoricalVerificationStatus>('unverified');
  const [histStatus, setHistStatus] = useState<CommunityStatus>('Fulfilled');
  const [histPublished, setHistPublished] = useState(true);

  // Extracurricular opportunity form state
  const [editingExtraId, setEditingExtraId] = useState<string | undefined>(undefined);
  const [editingExtraCreatedAt, setEditingExtraCreatedAt] = useState<string | undefined>(undefined);
  const [extraTitle, setExtraTitle] = useState('');
  const [extraTitleBn, setExtraTitleBn] = useState('');
  const [extraType, setExtraType] = useState<ExtracurricularOpportunityType>('competition');
  const [extraCat, setExtraCat] = useState<ExtracurricularCategory>('science_fair');
  const [extraOrganizer, setExtraOrganizer] = useState('');
  const [extraDate, setExtraDate] = useState('');
  const [extraDeadline, setExtraDeadline] = useState('');
  const [extraEligibility, setExtraEligibility] = useState('');
  const [extraFormat, setExtraFormat] = useState<ExtracurricularFormat>('in_person');
  const [extraLocation, setExtraLocation] = useState('');
  const [extraRegDetails, setExtraRegDetails] = useState('');
  const [extraRegUrl, setExtraRegUrl] = useState('');
  const [extraSummary, setExtraSummary] = useState('');
  const [extraSummaryBn, setExtraSummaryBn] = useState('');
  const [extraStatus, setExtraStatus] = useState<'Approved' | 'In Progress' | 'Fulfilled' | 'Cancelled'>('Approved');
  const [extraPublished, setExtraPublished] = useState(true);

  const canOperate = isFirebaseReady ? isSignedIn && isAdminUser : previewModeEnabled;

  // Guard: Firebase not configured -> show clear honest notice + optional local preview sandbox toggle
  if (!isFirebaseReady && !previewModeEnabled) {
    return (
      <GlassCard className="p-4 border-amber-400/25 bg-amber-950/15 space-y-3">
        <div className="flex items-start gap-2.5">
          <Lock className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="text-xs font-black text-white">{tr.community.admin.title}</h3>
            <p className="text-xs text-gray-300 leading-relaxed">{tr.community.admin.notConfiguredNotice}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onTogglePreviewMode(true)}
          className="w-full py-2.5 px-4 glass border border-amber-400/35 rounded-xl text-xs font-black text-amber-200 hover:bg-amber-400/10 min-h-[44px]"
        >
          {tr.community.admin.enablePreviewBtn}
        </button>
      </GlassCard>
    );
  }

  // Guard: Firebase configured, but user not signed in or not in community_admins
  if (isFirebaseReady && (!isSignedIn || !isAdminUser)) {
    return (
      <GlassCard className="p-4 border-red-400/25 bg-red-950/15 space-y-2.5">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs font-black text-white">{tr.community.admin.title}</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              {!isSignedIn ? tr.community.admin.authRequiredNotice : tr.community.admin.notAdminNotice}
            </p>
          </div>
        </div>
      </GlassCard>
    );
  }

  if (!canOperate) return null;

  const filteredSubmissions =
    statusFilter === 'All' ? submissions : submissions.filter(s => s.status === statusFilter);

  const bookDonations = submissions.filter(
    s => s.type === 'book_donation' && s.status !== 'Rejected' && s.status !== 'Cancelled'
  );
  const bookRequests = submissions.filter(
    s => s.type === 'book_request' && s.status !== 'Rejected' && s.status !== 'Cancelled'
  );

  const handleToggleRevealContact = async (sub: CommunitySubmission) => {
    if (Object.prototype.hasOwnProperty.call(revealedContacts, sub.id)) {
      const copy = { ...revealedContacts };
      delete copy[sub.id];
      setRevealedContacts(copy);
      return;
    }
    try {
      const contact = await fetchSubmissionPrivateContact(sub.id);
      setRevealedContacts(prev => ({ ...prev, [sub.id]: contact }));
    } catch {
      notify(tr.community.admin.notAdminNotice, 'info');
    }
  };

  const handleSaveSubmissionStatus = async (sub: CommunitySubmission) => {
    const nextStatus = statusDrafts[sub.id] ?? sub.status;
    const nextNote = noteDrafts[sub.id] ?? sub.adminNote ?? '';
    setBusyId(sub.id);
    try {
      await updateCommunitySubmissionAdmin(sub.id, {
        status: nextStatus,
        adminNote: nextNote,
      });
      await onRefresh();
      notify(tr.community.admin.statusUpdatedToast, 'success');
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishAnonBook = async (sub: CommunitySubmission) => {
    setBusyId(sub.id);
    try {
      await publishAnonymizedBookListing(sub);
      await onRefresh();
      notify(tr.community.admin.publishedAnonToast, 'success');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDonorId || !selectedReqId) return;
    setBusyId('match');
    try {
      await matchBookDonorAndRequester(selectedDonorId, selectedReqId, matchNote);
      setSelectedDonorId('');
      setSelectedReqId('');
      setMatchNote('');
      setIsKeyboardVisible?.(false);
      await onRefresh();
      notify(tr.community.admin.matchSuccessToast, 'success');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oppTitle.trim() || !oppOrg.trim() || !oppSummary.trim()) return;
    setBusyId('opp');
    try {
      await upsertOpportunityAdmin({
        id: editingOppId,
        createdAt: editingOppCreatedAt,
        title: oppTitle,
        organization: oppOrg,
        category: oppCat,
        deadline: oppDeadline,
        eligibility: oppEligibility,
        applyUrl: oppUrl,
        summary: oppSummary,
        status: oppStatus,
        published: oppPublished,
      });
      setEditingOppId(undefined);
      setEditingOppCreatedAt(undefined);
      setOppTitle('');
      setOppOrg('');
      setOppDeadline('');
      setOppEligibility('');
      setOppUrl('');
      setOppSummary('');
      setOppStatus('Approved');
      setOppPublished(true);
      setIsKeyboardVisible?.(false);
      await onRefresh();
      notify(tr.community.admin.oppSavedToast, 'success');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!volTitle.trim() || !volDesc.trim()) return;
    setBusyId('vol');
    try {
      await upsertVolunteerActivityAdmin({
        id: editingVolId,
        createdAt: editingVolCreatedAt,
        title: volTitle,
        area: volArea,
        scheduleText: volSchedule,
        neededVolunteersText: volNeeded,
        description: volDesc,
        status: volStatus,
        published: volPublished,
      });
      setEditingVolId(undefined);
      setEditingVolCreatedAt(undefined);
      setVolTitle('');
      setVolArea('');
      setVolSchedule('');
      setVolNeeded('');
      setVolDesc('');
      setVolStatus('Approved');
      setVolPublished(true);
      setIsKeyboardVisible?.(false);
      await onRefresh();
      notify(tr.community.admin.volSavedToast, 'success');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveHistorical = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!histTitle.trim() || !histDesc.trim()) return;
    setBusyId('hist');
    try {
      await upsertHistoricalRecordAdmin(
        {
          id: editingHistId,
          createdAt: editingHistCreatedAt,
          title: histTitle,
          category: histCat,
          description: histDesc,
          activityDate: histDate,
          quantityText: histQty,
          beneficiariesText: histBeneficiaries,
          locationText: histLocation,
          evidenceNote: histEvidence,
          verificationStatus: histVerification,
          status: histStatus,
          published: histPublished,
        },
        currentUid
      );
      setEditingHistId(undefined);
      setEditingHistCreatedAt(undefined);
      setHistTitle('');
      setHistDesc('');
      setHistDate('');
      setHistQty('');
      setHistBeneficiaries('');
      setHistLocation('');
      setHistEvidence('');
      setHistVerification('unverified');
      setHistStatus('Fulfilled');
      setHistPublished(true);
      setIsKeyboardVisible?.(false);
      await onRefresh();
      notify(tr.community.admin.histSavedToast, 'success');
    } finally {
      setBusyId(null);
    }
  };

  const resetExtraForm = () => {
    setEditingExtraId(undefined);
    setEditingExtraCreatedAt(undefined);
    setExtraTitle('');
    setExtraTitleBn('');
    setExtraType('competition');
    setExtraCat('science_fair');
    setExtraOrganizer('');
    setExtraDate('');
    setExtraDeadline('');
    setExtraEligibility('');
    setExtraFormat('in_person');
    setExtraLocation('');
    setExtraRegDetails('');
    setExtraRegUrl('');
    setExtraSummary('');
    setExtraSummaryBn('');
    setExtraStatus('Approved');
    setExtraPublished(true);
  };

  const handleSaveExtracurricular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraTitle.trim() || !extraOrganizer.trim() || !extraSummary.trim()) return;
    setBusyId('extra');
    try {
      await upsertExtracurricularOpportunityAdmin({
        id: editingExtraId,
        createdAt: editingExtraCreatedAt,
        title: extraTitle,
        titleBn: extraTitleBn,
        opportunityType: extraType,
        category: extraCat,
        organizer: extraOrganizer,
        eventDate: extraDate,
        deadline: extraDeadline,
        eligibility: extraEligibility,
        format: extraFormat,
        location: extraLocation,
        registrationDetails: extraRegDetails,
        registrationUrl: extraRegUrl,
        summary: extraSummary,
        summaryBn: extraSummaryBn,
        status: extraStatus,
        published: extraPublished,
      });
      resetExtraForm();
      setIsKeyboardVisible?.(false);
      await onRefresh();
      notify(tr.community.extracurricular.admin.oppSavedToast, 'success');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteExtracurricular = async (itemId: string) => {
    setBusyId(itemId);
    try {
      await deleteExtracurricularOpportunityAdmin(itemId);
      if (editingExtraId === itemId) resetExtraForm();
      await onRefresh();
      notify(tr.community.extracurricular.admin.oppDeletedToast, 'info');
    } finally {
      setBusyId(null);
    }
  };

  const handleModerateSharedActivity = async (recordId: string, decision: 'approved' | 'rejected') => {
    setBusyId(recordId);
    try {
      await updateStudentActivityShareStatusAdmin(recordId, decision);
      await onRefresh();
      notify(
        decision === 'approved'
          ? tr.community.extracurricular.admin.approvedToast
          : tr.community.extracurricular.admin.rejectedToast,
        decision === 'approved' ? 'success' : 'info'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Honest Admin Context Header */}
      <GlassCard className="p-4 border-cyan-400/25 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-black text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{tr.community.admin.title}</span>
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">{tr.community.admin.subtitle}</p>
          </div>
          <button
            type="button"
            disabled={refreshing}
            onClick={async () => {
              if (refreshing) return;
              setRefreshing(true);
              try {
                await onRefresh();
              } finally {
                setRefreshing(false);
              }
            }}
            className="p-2 glass rounded-xl text-cyan-300 border border-white/10 shrink-0 min-h-[38px] min-w-[38px] flex items-center justify-center disabled:opacity-50"
            aria-label="Refresh"
          >
            <RefreshCw className={cn('w-3.5 h-3.5', refreshing && 'animate-spin')} />
          </button>
        </div>

        {adminErrors.length > 0 && (
          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-400/30 text-[11px] text-red-200 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-red-300 shrink-0" />
              <span>Some admin queries failed (loaded sections remain visible):</span>
            </p>
            <ul className="list-disc pl-4 space-y-0.5 break-words text-[10px] text-red-200/90">
              {adminErrors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {!isFirebaseReady && previewModeEnabled && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200">
            <span>{tr.community.admin.previewBanner}</span>
            <button
              type="button"
              onClick={() => onTogglePreviewMode(false)}
              className="px-2.5 py-1.5 glass rounded-lg font-bold text-[10px] shrink-0"
            >
              {tr.community.admin.disablePreviewBtn}
            </button>
          </div>
        )}
      </GlassCard>

      {/* Admin Sub-tabs */}
      <div className="grid grid-cols-2 gap-1.5">
        {(
          [
            { id: 'inbox', label: `${tr.community.admin.subTabs.inbox} (${submissions.length})`, icon: Inbox },
            { id: 'study_tasks', label: `${tr.planner.admin.tabLabel} (${studyTasks.length})`, icon: BookOpen },
            { id: 'matching', label: tr.community.admin.subTabs.matching, icon: GitMerge },
            { id: 'opportunities', label: tr.community.admin.subTabs.opportunities, icon: Sparkles },
            { id: 'extracurricular', label: tr.community.admin.subTabs.extracurricular, icon: Trophy },
            { id: 'volunteer', label: tr.community.admin.subTabs.volunteer, icon: HeartHandshake },
            { id: 'history', label: tr.community.admin.subTabs.history, icon: History },
          ] as const
        ).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAdminTab(tab.id)}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-bold border min-h-[40px] text-left transition-colors',
              adminTab === tab.id
                ? 'neon-bg-cyan text-black border-cyan-300'
                : 'glass border-white/10 text-gray-300'
            )}
          >
            <tab.icon className="w-3.5 h-3.5 shrink-0" />
            <span className="leading-tight truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ADMIN TAB 1: INBOX */}
      {adminTab === 'inbox' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border min-h-[34px]',
                statusFilter === 'All' ? 'bg-cyan-400/20 border-cyan-400/40 text-cyan-200' : 'glass border-white/10 text-gray-400'
              )}
            >
              {tr.community.admin.filterAll}
            </button>
            {COMMUNITY_STATUSES.map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border min-h-[34px]',
                  statusFilter === st ? 'bg-cyan-400/20 border-cyan-400/40 text-cyan-200' : 'glass border-white/10 text-gray-400'
                )}
              >
                {tr.community.statuses[st]}
              </button>
            ))}
          </div>

          {filteredSubmissions.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400">
              {tr.community.admin.noSubmissions}
            </GlassCard>
          ) : (
            filteredSubmissions.map(sub => {
              const contactLoaded = Object.prototype.hasOwnProperty.call(revealedContacts, sub.id);
              const contactData = revealedContacts[sub.id];
              const draftStatus = statusDrafts[sub.id] ?? sub.status;
              const draftNote = noteDrafts[sub.id] ?? sub.adminNote ?? '';

              return (
                <GlassCard key={sub.id} className="p-4 border-white/10 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-black text-cyan-300 block">
                        {tr.community.subtypes[sub.type]}
                      </span>
                      <h4 className="text-xs font-black text-white break-words">{sub.title}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {[sub.classLevelOrCategory, sub.subjectOrItem, sub.quantityLabel, sub.districtOrArea]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    </div>
                    <span className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white/10 text-cyan-200 shrink-0">
                      {tr.community.statuses[sub.status]}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed break-words">{sub.description}</p>

                  {sub.matchedSummary && (
                    <p className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-2.5 py-1.5">
                      {sub.matchedSummary}
                    </p>
                  )}

                  {/* Private contact toggle */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRevealContact(sub)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 glass rounded-xl text-[11px] font-bold text-amber-300 border border-amber-400/25 min-h-[36px]"
                    >
                      {contactLoaded ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>
                        {contactLoaded ? tr.community.admin.hideContactBtn : tr.community.admin.viewContactBtn}
                      </span>
                    </button>

                    {contactLoaded && (
                      <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-400/25 text-[11px] space-y-1">
                        {contactData ? (
                          <>
                            <p className="font-bold text-white">{contactData.contactName}</p>
                            <p className="text-gray-300">
                              {tr.community.contactMethods[contactData.preferredContactMethod]}
                              {contactData.phone ? ` • ${contactData.phone}` : ''}
                              {contactData.email ? ` • ${contactData.email}` : ''}
                            </p>
                            {contactData.address && <p className="text-gray-400">{contactData.address}</p>}
                          </>
                        ) : (
                          <p className="text-gray-400">{tr.community.publicBoard.unknownValue}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Status + Note controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-white/10">
                    <select
                      value={draftStatus}
                      onChange={e =>
                        setStatusDrafts(prev => ({ ...prev, [sub.id]: e.target.value as CommunityStatus }))
                      }
                      style={mobileInputStyle}
                      className="bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400"
                    >
                      {COMMUNITY_STATUSES.map(st => (
                        <option key={st} value={st} className="bg-slate-900 text-white">
                          {tr.community.statuses[st]}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={draftNote}
                      onChange={e => setNoteDrafts(prev => ({ ...prev, [sub.id]: e.target.value }))}
                      onFocus={() => setIsKeyboardVisible?.(true)}
                      onBlur={() => setIsKeyboardVisible?.(false)}
                      placeholder={tr.community.admin.adminNotePlaceholder}
                      style={mobileInputStyle}
                      className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === sub.id}
                      onClick={() => handleSaveSubmissionStatus(sub)}
                      className="px-3.5 py-2 neon-bg-cyan text-black rounded-xl text-xs font-black min-h-[40px]"
                    >
                      {tr.community.admin.saveStatusBtn}
                    </button>
                    {(sub.type === 'book_donation' || sub.type === 'book_request') && (
                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => handlePublishAnonBook(sub)}
                        className="px-3.5 py-2 glass border border-emerald-400/35 text-emerald-300 rounded-xl text-xs font-bold min-h-[40px]"
                      >
                        {tr.community.admin.publishAnonBookBtn}
                      </button>
                    )}
                  </div>
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {/* ADMIN TAB 2: BOOK DONOR <-> REQUESTER MATCHING */}
      {adminTab === 'matching' && (
        <GlassCard className="p-4 border-white/10 space-y-3.5">
          <div>
            <h4 className="text-xs font-black text-white">{tr.community.admin.matchTitle}</h4>
            <p className="text-[11px] text-gray-400 mt-0.5">{tr.community.admin.matchSub}</p>
          </div>

          {bookDonations.length === 0 || bookRequests.length === 0 ? (
            <p className="text-xs text-gray-400 py-3">{tr.community.admin.matchEmptyHint}</p>
          ) : (
            <form onSubmit={handleConfirmMatch} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">
                  {tr.community.admin.selectDonorLabel}
                </label>
                <select
                  value={selectedDonorId}
                  onChange={e => setSelectedDonorId(e.target.value)}
                  style={mobileInputStyle}
                  className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs"
                >
                  <option value="" className="bg-slate-900 text-gray-400">--</option>
                  {bookDonations.map(d => (
                    <option key={d.id} value={d.id} className="bg-slate-900 text-white">
                      {d.title} ({tr.community.statuses[d.status]})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">
                  {tr.community.admin.selectRequesterLabel}
                </label>
                <select
                  value={selectedReqId}
                  onChange={e => setSelectedReqId(e.target.value)}
                  style={mobileInputStyle}
                  className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs"
                >
                  <option value="" className="bg-slate-900 text-gray-400">--</option>
                  {bookRequests.map(r => (
                    <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                      {r.title} ({tr.community.statuses[r.status]})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">
                  {tr.community.admin.matchNoteLabel}
                </label>
                <input
                  type="text"
                  value={matchNote}
                  onChange={e => setMatchNote(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  placeholder={tr.community.admin.matchNotePlaceholder}
                  style={mobileInputStyle}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                disabled={!selectedDonorId || !selectedReqId || busyId === 'match'}
                className="w-full py-3 neon-bg-cyan text-black font-black text-xs rounded-xl disabled:opacity-40 min-h-[44px]"
              >
                {tr.community.admin.matchActionBtn}
              </button>
            </form>
          )}
        </GlassCard>
      )}

      {/* ADMIN TAB 3: OPPORTUNITIES MANAGEMENT */}
      {adminTab === 'opportunities' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3">
            <h4 className="text-xs font-black text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-cyan-400" /> {tr.community.admin.oppFormTitle}
            </h4>
            <form onSubmit={handleSaveOpportunity} className="space-y-2.5">
              <input
                type="text"
                placeholder={tr.community.admin.oppTitleLabel}
                value={oppTitle}
                onChange={e => setOppTitle(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={tr.community.admin.oppOrgLabel}
                  value={oppOrg}
                  onChange={e => setOppOrg(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <select
                  value={oppCat}
                  onChange={e => setOppCat(e.target.value as OpportunityCategory)}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs"
                >
                  {OPPORTUNITY_CATEGORIES.map(c => (
                    <option key={c} value={c} className="bg-slate-900 text-white">
                      {tr.community.opportunityCategories[c]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={tr.community.admin.oppDeadlineLabel}
                  value={oppDeadline}
                  onChange={e => setOppDeadline(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.admin.oppEligibilityLabel}
                  value={oppEligibility}
                  onChange={e => setOppEligibility(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>
              <input
                type="url"
                placeholder={tr.community.admin.oppUrlLabel}
                value={oppUrl}
                onChange={e => setOppUrl(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
              <textarea
                rows={3}
                placeholder={tr.community.admin.oppSummaryLabel}
                value={oppSummary}
                onChange={e => setOppSummary(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={oppPublished}
                    onChange={e => setOppPublished(e.target.checked)}
                    className="w-4 h-4 accent-cyan-400"
                  />
                  <span>{tr.community.admin.oppPublishLabel}</span>
                </label>
                <select
                  value={oppStatus}
                  onChange={e => setOppStatus(e.target.value as 'Approved' | 'In Progress' | 'Fulfilled' | 'Cancelled')}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-2.5 py-2 text-white text-xs"
                >
                  {(['Approved', 'In Progress', 'Fulfilled', 'Cancelled'] as const).map(st => (
                    <option key={st} value={st} className="bg-slate-900 text-white">
                      {tr.community.statuses[st]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={!oppTitle.trim() || !oppOrg.trim() || !oppSummary.trim() || busyId === 'opp'}
                  className="flex-1 py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl disabled:opacity-40 min-h-[44px]"
                >
                  {tr.community.admin.oppSaveBtn}
                </button>
                {editingOppId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingOppId(undefined);
                      setOppTitle('');
                      setOppOrg('');
                      setOppSummary('');
                    }}
                    className="px-3 py-2.5 glass rounded-xl text-xs font-bold text-gray-300"
                  >
                    {tr.community.admin.resetFormBtn}
                  </button>
                )}
              </div>
            </form>
          </GlassCard>

          {opportunities.map(opp => (
            <GlassCard key={opp.id} className="p-3.5 border-white/10 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-cyan-300">
                  {tr.community.opportunityCategories[opp.category]} • {tr.community.statuses[opp.status]}
                </span>
                <p className="text-xs font-black text-white">{opp.title}</p>
                <p className="text-[11px] text-gray-400">{opp.organization}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingOppId(opp.id);
                  setEditingOppCreatedAt(opp.createdAt);
                  setOppTitle(opp.title);
                  setOppOrg(opp.organization);
                  setOppCat(opp.category);
                  setOppDeadline(opp.deadline ?? '');
                  setOppEligibility(opp.eligibility ?? '');
                  setOppUrl(opp.applyUrl ?? '');
                  setOppSummary(opp.summary);
                  setOppStatus(opp.status);
                  setOppPublished(opp.published);
                }}
                className="px-2.5 py-1.5 glass rounded-lg text-[11px] font-bold text-cyan-300 inline-flex items-center gap-1 shrink-0"
              >
                <Edit3 className="w-3 h-3" /> {tr.community.admin.editBtn}
              </button>
            </GlassCard>
          ))}
        </div>
      )}

      {/* ADMIN TAB 3B: EXTRACURRICULAR MANAGEMENT & SHOWCASE MODERATION */}
      {adminTab === 'extracurricular' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3">
            <h4 className="text-xs font-black text-white flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-cyan-400" />
              <span>
                {editingExtraId
                  ? tr.community.extracurricular.admin.oppEditTitle
                  : tr.community.extracurricular.admin.oppFormTitle}
              </span>
            </h4>
            <form onSubmit={handleSaveExtracurricular} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={tr.community.extracurricular.admin.titleLabel}
                  value={extraTitle}
                  onChange={e => setExtraTitle(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.extracurricular.admin.titleBnLabel}
                  value={extraTitleBn}
                  onChange={e => setExtraTitleBn(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={extraType}
                  onChange={e => setExtraType(e.target.value as ExtracurricularOpportunityType)}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs"
                >
                  {EXTRACURRICULAR_OPPORTUNITY_TYPES.map(t => (
                    <option key={t} value={t} className="bg-slate-900 text-white">
                      {tr.community.extracurricular.types[t]}
                    </option>
                  ))}
                </select>
                <select
                  value={extraCat}
                  onChange={e => setExtraCat(e.target.value as ExtracurricularCategory)}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs"
                >
                  {EXTRACURRICULAR_CATEGORIES.map(c => (
                    <option key={c} value={c} className="bg-slate-900 text-white">
                      {tr.community.extracurricular.categories[c]}
                    </option>
                  ))}
                </select>
                <select
                  value={extraFormat}
                  onChange={e => setExtraFormat(e.target.value as ExtracurricularFormat)}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs"
                >
                  {EXTRACURRICULAR_FORMATS.map(fmt => (
                    <option key={fmt} value={fmt} className="bg-slate-900 text-white">
                      {tr.community.extracurricular.formats[fmt]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={tr.community.extracurricular.admin.organizerLabel}
                  value={extraOrganizer}
                  onChange={e => setExtraOrganizer(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.extracurricular.admin.locationLabel}
                  value={extraLocation}
                  onChange={e => setExtraLocation(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.extracurricular.admin.eventDateLabel}
                  value={extraDate}
                  onChange={e => setExtraDate(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.extracurricular.admin.deadlineLabel}
                  value={extraDeadline}
                  onChange={e => setExtraDeadline(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.extracurricular.admin.eligibilityLabel}
                  value={extraEligibility}
                  onChange={e => setExtraEligibility(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="url"
                  placeholder={tr.community.extracurricular.admin.regUrlLabel}
                  value={extraRegUrl}
                  onChange={e => setExtraRegUrl(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <input
                type="text"
                placeholder={tr.community.extracurricular.admin.regDetailsLabel}
                value={extraRegDetails}
                onChange={e => setExtraRegDetails(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />

              <textarea
                rows={3}
                placeholder={tr.community.extracurricular.admin.summaryLabel}
                value={extraSummary}
                onChange={e => setExtraSummary(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />

              <textarea
                rows={2}
                placeholder={tr.community.extracurricular.admin.summaryBnLabel}
                value={extraSummaryBn}
                onChange={e => setExtraSummaryBn(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />

              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extraPublished}
                    onChange={e => setExtraPublished(e.target.checked)}
                    className="w-4 h-4 accent-cyan-400"
                  />
                  <span>{tr.community.admin.oppPublishLabel}</span>
                </label>
                <select
                  value={extraStatus}
                  onChange={e => setExtraStatus(e.target.value as 'Approved' | 'In Progress' | 'Fulfilled' | 'Cancelled')}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-2.5 py-2 text-white text-xs"
                >
                  {(['Approved', 'In Progress', 'Fulfilled', 'Cancelled'] as const).map(st => (
                    <option key={st} value={st} className="bg-slate-900 text-white">
                      {tr.community.statuses[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={!extraTitle.trim() || !extraOrganizer.trim() || !extraSummary.trim() || busyId === 'extra'}
                  className="flex-1 py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl disabled:opacity-40 min-h-[44px]"
                >
                  {tr.community.extracurricular.admin.saveBtn}
                </button>
                {editingExtraId && (
                  <button
                    type="button"
                    onClick={resetExtraForm}
                    className="px-3 py-2.5 glass rounded-xl text-xs font-bold text-gray-300"
                  >
                    {tr.community.admin.resetFormBtn}
                  </button>
                )}
              </div>
            </form>
          </GlassCard>

          {/* Published / Draft Extracurricular Opportunities List */}
          <div className="space-y-2.5">
            <h5 className="text-xs font-black text-gray-300 px-1">{tr.community.extracurricular.admin.manageTitle}</h5>
            {extracurricularOpportunities.length === 0 ? (
              <GlassCard className="p-4 text-center text-xs text-gray-400">
                {tr.community.extracurricular.admin.noOpps}
              </GlassCard>
            ) : (
              extracurricularOpportunities.map(item => (
                <GlassCard key={item.id} className="p-3.5 border-white/10 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-cyan-300 block">
                      {tr.community.extracurricular.types[item.opportunityType]} •{' '}
                      {tr.community.extracurricular.categories[item.category]} • {tr.community.statuses[item.status]}
                    </span>
                    <p className="text-xs font-black text-white break-words">{item.title}</p>
                    <p className="text-[11px] text-gray-400">
                      {item.organizer}
                      {item.location ? ` • ${item.location}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExtraId(item.id);
                        setEditingExtraCreatedAt(item.createdAt);
                        setExtraTitle(item.title);
                        setExtraTitleBn(item.titleBn ?? '');
                        setExtraType(item.opportunityType);
                        setExtraCat(item.category);
                        setExtraOrganizer(item.organizer);
                        setExtraDate(item.eventDate ?? '');
                        setExtraDeadline(item.deadline ?? '');
                        setExtraEligibility(item.eligibility ?? '');
                        setExtraFormat(item.format);
                        setExtraLocation(item.location ?? '');
                        setExtraRegDetails(item.registrationDetails ?? '');
                        setExtraRegUrl(item.registrationUrl ?? '');
                        setExtraSummary(item.summary);
                        setExtraSummaryBn(item.summaryBn ?? '');
                        setExtraStatus(item.status);
                        setExtraPublished(item.published);
                      }}
                      className="px-2.5 py-1.5 glass rounded-lg text-[11px] font-bold text-cyan-300 inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> {tr.community.admin.editBtn}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDeleteExtracurricular(item.id)}
                      className="px-2.5 py-1.5 glass rounded-lg text-[11px] font-bold text-red-300 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> {tr.community.extracurricular.admin.deleteBtn}
                    </button>
                  </div>
                </GlassCard>
              ))
            )}
          </div>

          {/* Moderation Queue for Consented Student Achievements */}
          <GlassCard className="p-4 border-emerald-400/20 space-y-3">
            <div>
              <h5 className="text-xs font-black text-white">{tr.community.extracurricular.admin.moderationTitle}</h5>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {tr.community.extracurricular.admin.moderationSub}
              </p>
            </div>

            {sharedExtracurricularRecords.length === 0 ? (
              <p className="text-xs text-gray-400">{tr.community.extracurricular.admin.noSharedSubmissions}</p>
            ) : (
              <div className="space-y-2.5">
                {sharedExtracurricularRecords.map(rec => {
                  const safeUrl = sanitizeHttpUrl(rec.evidenceUrl);
                  return (
                    <div key={rec.id} className="glass rounded-xl p-3 border-white/10 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-cyan-300 block">
                            {tr.community.extracurricular.types[rec.opportunityType]} •{' '}
                            {tr.community.extracurricular.categories[rec.category]}
                          </span>
                          <p className="text-xs font-black text-white break-words">{rec.title}</p>
                          <p className="text-[10px] text-emerald-300">
                            {rec.publicDisplayName || tr.community.extracurricular.myActivities.anonymousStudent}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-amber-300 shrink-0">
                          {tr.community.extracurricular.myActivities.shareStatuses[rec.shareStatus]}
                        </span>
                      </div>

                      <p className="text-xs text-gray-300 leading-relaxed">{rec.description}</p>

                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-300 underline"
                        >
                          <ExternalLink className="w-3 h-3" /> {safeUrl}
                        </a>
                      )}

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          disabled={busyId === rec.id}
                          onClick={() => handleModerateSharedActivity(rec.id, 'approved')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-500/20 border border-emerald-400/35 text-emerald-200"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> {tr.community.extracurricular.admin.approveBtn}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === rec.id}
                          onClick={() => handleModerateSharedActivity(rec.id, 'rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-red-500/15 border border-red-400/30 text-red-200"
                        >
                          <XCircle className="w-3.5 h-3.5" /> {tr.community.extracurricular.admin.rejectBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* ADMIN TAB 4: VOLUNTEER ACTIVITIES MANAGEMENT */}
      {adminTab === 'volunteer' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3">
            <h4 className="text-xs font-black text-white">{tr.community.admin.volFormTitle}</h4>
            <form onSubmit={handleSaveVolunteer} className="space-y-2.5">
              <input
                type="text"
                placeholder={tr.community.admin.volTitleLabel}
                value={volTitle}
                onChange={e => setVolTitle(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder={tr.community.admin.volAreaLabel}
                  value={volArea}
                  onChange={e => setVolArea(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.admin.volScheduleLabel}
                  value={volSchedule}
                  onChange={e => setVolSchedule(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.admin.volNeededLabel}
                  value={volNeeded}
                  onChange={e => setVolNeeded(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>
              <textarea
                rows={3}
                placeholder={tr.community.admin.volDescLabel}
                value={volDesc}
                onChange={e => setVolDesc(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={volPublished}
                    onChange={e => setVolPublished(e.target.checked)}
                    className="w-4 h-4 accent-cyan-400"
                  />
                  <span>{tr.community.admin.oppPublishLabel}</span>
                </label>
                <select
                  value={volStatus}
                  onChange={e => setVolStatus(e.target.value as CommunityStatus)}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-2.5 py-2 text-white text-xs"
                >
                  {COMMUNITY_STATUSES.map(st => (
                    <option key={st} value={st} className="bg-slate-900 text-white">
                      {tr.community.statuses[st]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={!volTitle.trim() || !volDesc.trim() || busyId === 'vol'}
                  className="flex-1 py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl disabled:opacity-40 min-h-[44px]"
                >
                  {tr.community.admin.volSaveBtn}
                </button>
                {editingVolId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVolId(undefined);
                      setEditingVolCreatedAt(undefined);
                      setVolTitle('');
                      setVolArea('');
                      setVolSchedule('');
                      setVolNeeded('');
                      setVolDesc('');
                      setVolStatus('Approved');
                      setVolPublished(true);
                    }}
                    className="px-3 py-2.5 glass rounded-xl text-xs font-bold text-gray-300"
                  >
                    {tr.community.admin.resetFormBtn}
                  </button>
                )}
              </div>
            </form>
          </GlassCard>

          {volunteerActivities.map(act => (
            <GlassCard key={act.id} className="p-3.5 border-white/10 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-black text-white">{act.title}</p>
                <p className="text-[11px] text-gray-400">{tr.community.statuses[act.status]}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingVolId(act.id);
                  setEditingVolCreatedAt(act.createdAt);
                  setVolTitle(act.title);
                  setVolArea(act.area ?? '');
                  setVolSchedule(act.scheduleText ?? '');
                  setVolNeeded(act.neededVolunteersText ?? '');
                  setVolDesc(act.description);
                  setVolStatus(act.status);
                  setVolPublished(act.published);
                }}
                className="px-2.5 py-1.5 glass rounded-lg text-[11px] font-bold text-cyan-300 inline-flex items-center gap-1 shrink-0"
              >
                <Edit3 className="w-3 h-3" /> {tr.community.admin.editBtn}
              </button>
            </GlassCard>
          ))}
        </div>
      )}

      {/* ADMIN TAB 5: HISTORICAL CONTRIBUTION RECORDS (HONEST / UNVERIFIED UNTIL REVIEWED) */}
      {adminTab === 'history' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div>
              <h4 className="text-xs font-black text-white">{tr.community.admin.histFormTitle}</h4>
              <p className="text-[11px] text-amber-300 mt-1 leading-relaxed">{tr.community.admin.histUnknownHint}</p>
            </div>
            <form onSubmit={handleSaveHistorical} className="space-y-2.5">
              <input
                type="text"
                placeholder={tr.community.admin.histTitleLabel}
                value={histTitle}
                onChange={e => setHistTitle(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={histCat}
                  onChange={e => setHistCat(e.target.value as HistoricalRecordCategory)}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs"
                >
                  {HISTORICAL_RECORD_CATEGORIES.map(c => (
                    <option key={c} value={c} className="bg-slate-900 text-white">
                      {tr.community.historicalCategories[c]}
                    </option>
                  ))}
                </select>
                <select
                  value={histVerification}
                  onChange={e => setHistVerification(e.target.value as HistoricalVerificationStatus)}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs"
                >
                  <option value="unverified" className="bg-slate-900 text-white">
                    {tr.community.publicBoard.unverifiedBadge}
                  </option>
                  <option value="reviewed_verified" className="bg-slate-900 text-white">
                    {tr.community.publicBoard.verifiedBadge}
                  </option>
                </select>
              </div>
              <textarea
                rows={3}
                placeholder={tr.community.admin.histDescLabel}
                value={histDesc}
                onChange={e => setHistDesc(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={tr.community.admin.histDateLabel}
                  value={histDate}
                  onChange={e => setHistDate(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.admin.histQuantityLabel}
                  value={histQty}
                  onChange={e => setHistQty(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.admin.histBeneficiariesLabel}
                  value={histBeneficiaries}
                  onChange={e => setHistBeneficiaries(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder={tr.community.admin.histLocationLabel}
                  value={histLocation}
                  onChange={e => setHistLocation(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  style={mobileInputStyle}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>
              <input
                type="text"
                placeholder={tr.community.admin.histEvidenceLabel}
                value={histEvidence}
                onChange={e => setHistEvidence(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white outline-none focus:border-cyan-400"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={histPublished}
                    onChange={e => setHistPublished(e.target.checked)}
                    className="w-4 h-4 accent-cyan-400"
                  />
                  <span>{tr.community.admin.oppPublishLabel}</span>
                </label>
                <select
                  value={histStatus}
                  onChange={e => setHistStatus(e.target.value as CommunityStatus)}
                  style={mobileInputStyle}
                  className="bg-slate-900 border border-white/15 rounded-xl px-2.5 py-2 text-white text-xs"
                >
                  {COMMUNITY_STATUSES.map(st => (
                    <option key={st} value={st} className="bg-slate-900 text-white">
                      {tr.community.statuses[st]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={!histTitle.trim() || !histDesc.trim() || busyId === 'hist'}
                  className="flex-1 py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl disabled:opacity-40 min-h-[44px]"
                >
                  {tr.community.admin.histSaveBtn}
                </button>
                {editingHistId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHistId(undefined);
                      setEditingHistCreatedAt(undefined);
                      setHistTitle('');
                      setHistDesc('');
                      setHistDate('');
                      setHistQty('');
                      setHistBeneficiaries('');
                      setHistLocation('');
                      setHistEvidence('');
                      setHistVerification('unverified');
                      setHistStatus('Fulfilled');
                      setHistPublished(true);
                    }}
                    className="px-3 py-2.5 glass rounded-xl text-xs font-bold text-gray-300"
                  >
                    {tr.community.admin.resetFormBtn}
                  </button>
                )}
              </div>
            </form>
          </GlassCard>

          {historicalRecords.map(rec => (
            <GlassCard key={rec.id} className="p-3.5 border-white/10 flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border',
                    rec.verificationStatus === 'reviewed_verified'
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                      : 'bg-amber-500/15 border-amber-400/30 text-amber-300'
                  )}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {rec.verificationStatus === 'reviewed_verified'
                    ? tr.community.publicBoard.verifiedBadge
                    : tr.community.publicBoard.unverifiedBadge}
                </span>
                <p className="text-xs font-black text-white">{rec.title}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingHistId(rec.id);
                  setEditingHistCreatedAt(rec.createdAt);
                  setHistTitle(rec.title);
                  setHistCat(rec.category);
                  setHistDesc(rec.description);
                  setHistDate(rec.activityDate ?? '');
                  setHistQty(rec.quantityText ?? '');
                  setHistBeneficiaries(rec.beneficiariesText ?? '');
                  setHistLocation(rec.locationText ?? '');
                  setHistEvidence(rec.evidenceNote ?? '');
                  setHistVerification(rec.verificationStatus);
                  setHistStatus(rec.status);
                  setHistPublished(rec.published);
                }}
                className="px-2.5 py-1.5 glass rounded-lg text-[11px] font-bold text-cyan-300 inline-flex items-center gap-1 shrink-0"
              >
                <Edit3 className="w-3 h-3" /> {tr.community.admin.editBtn}
              </button>
            </GlassCard>
          ))}
        </div>
      )}
      {/* ADMIN TAB: STUDY TASK MANAGEMENT */}
      {adminTab === 'study_tasks' && (
        <StudyTaskAdminSection
          isFirebaseReady={isFirebaseReady}
          canOperate={canOperate}
          currentUid={currentUid}
          studyTasks={studyTasks}
          onRefresh={onRefresh}
          notify={notify}
          setIsKeyboardVisible={setIsKeyboardVisible}
        />
      )}
    </div>
  );
};
