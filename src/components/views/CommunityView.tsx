import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gift,
  HeartHandshake,
  History,
  Inbox,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  Send,
  ShieldCheck,
  Trophy,
  Users,
  WifiOff,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';
import { CommunityAdminPanel } from '@/components/views/CommunityAdminPanel';
import { CommunityExtracurricularSection } from '@/components/views/CommunityExtracurricularSection';
import { isFirebaseConfigured } from '@/lib/firebase';
import {
  createCommunitySubmission,
  extractSubmissionError,
  fetchAdminInboxData,
  fetchPublicCommunityFeed,
  fetchStudentProfile,
  loadLocalCommunityStore,
  retryQueuedSubmission,
  saveStudentProfile,
  sanitizeHttpUrl,
  signInWithGoogleOptional,
  signOutOptional,
  subscribeAuthState,
  validateNewSubmissionPayload,
  verifyIsFirebaseAdmin,
} from '@/lib/communityBackend';
import {
  CommunityExtracurricularOpportunity,
  CommunityHistoricalRecord,
  CommunityOpportunity,
  CommunityPublicListing,
  CommunitySubmission,
  CommunitySubmissionType,
  CommunityVolunteerActivity,
  OPPORTUNITY_CATEGORIES,
  OpportunityCategory,
  PreferredContactMethod,
  StudentExtracurricularRecord,
} from '@/types/community';
import { AdminStudyTask, StudentProfileDoc } from '@/types';
import { fetchAllStudyTasksAdmin } from '@/lib/studyTasksBackend';

type CommunitySectionTab =
  | 'books'
  | 'assistance'
  | 'opportunities'
  | 'extracurricular'
  | 'volunteer'
  | 'history'
  | 'outbox'
  | 'admin';

const mobileInputStyle: React.CSSProperties = {
  fontSize: '16px',
};

export const CommunityView = ({
  notify,
  setIsKeyboardVisible,
}: {
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible?: (visible: boolean) => void;
}) => {
  const { tr, formatMsg, language } = useLanguage();
  const firebaseReady = isFirebaseConfigured();

  const [section, setSection] = useState<CommunitySectionTab>('books');
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [previewAdminSandbox, setPreviewAdminSandbox] = useState(false);

  // Public boards & device outbox
  const [publicListings, setPublicListings] = useState<CommunityPublicListing[]>([]);
  const [opportunities, setOpportunities] = useState<CommunityOpportunity[]>([]);
  const [volunteerActivities, setVolunteerActivities] = useState<CommunityVolunteerActivity[]>([]);
  const [historicalRecords, setHistoricalRecords] = useState<CommunityHistoricalRecord[]>([]);
  const [extracurricularOpportunities, setExtracurricularOpportunities] = useState<
    CommunityExtracurricularOpportunity[]
  >([]);
  const [sharedExtracurricularRecords, setSharedExtracurricularRecords] = useState<
    StudentExtracurricularRecord[]
  >([]);
  const [myExtracurricularRecords, setMyExtracurricularRecords] = useState<StudentExtracurricularRecord[]>([]);
  const [mySubmissions, setMySubmissions] = useState<CommunitySubmission[]>([]);

  // Admin datasets (populated only for verified Firebase admin or explicit local preview sandbox)
  const [adminSubmissions, setAdminSubmissions] = useState<CommunitySubmission[]>([]);
  const [adminOpportunities, setAdminOpportunities] = useState<CommunityOpportunity[]>([]);
  const [adminVolunteers, setAdminVolunteers] = useState<CommunityVolunteerActivity[]>([]);
  const [adminHistory, setAdminHistory] = useState<CommunityHistoricalRecord[]>([]);
  const [adminExtracurricular, setAdminExtracurricular] = useState<CommunityExtracurricularOpportunity[]>([]);
  const [adminSharedActivities, setAdminSharedActivities] = useState<StudentExtracurricularRecord[]>([]);
  const [adminStudyTasks, setAdminStudyTasks] = useState<AdminStudyTask[]>([]);
  const [adminInboxErrors, setAdminInboxErrors] = useState<string[]>([]);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  // Student profile states
  const [studentProfile, setStudentProfile] = useState<StudentProfileDoc | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileDisplayName, setProfileDisplayName] = useState('');
  const [profileGrade, setProfileGrade] = useState('SSC (Class 9-10)');
  const [profileInstitution, setProfileInstitution] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('🎓');

  // Active form subtype per section
  const [bookFormType, setBookFormType] = useState<'book_donation' | 'book_request'>('book_donation');
  const [aidFormType, setAidFormType] = useState<'educational_assistance' | 'other_donation'>('educational_assistance');
  const [oppCategoryFilter, setOppCategoryFilter] = useState<OpportunityCategory | 'All'>('All');

  // Shared private submission form fields
  const [title, setTitle] = useState('');
  const [classOrCat, setClassOrCat] = useState('');
  const [subjectOrItem, setSubjectOrItem] = useState('');
  const [quantityLabel, setQuantityLabel] = useState('');
  const [districtOrArea, setDistrictOrArea] = useState('Chatkhil, Noakhali');
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('');
  const [preferredMethod, setPreferredMethod] = useState<PreferredContactMethod>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [formOpenedAtMs, setFormOpenedAtMs] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      setIsKeyboardVisible?.(false);
    };
  }, [setIsKeyboardVisible]);

  useEffect(() => {
    const unsub = subscribeAuthState(async user => {
      setAuthUser(user);
      if (user) {
        const [adminRes, profileRes] = await Promise.allSettled([
          verifyIsFirebaseAdmin(user.uid),
          fetchStudentProfile(user.uid),
        ]);
        const adminFlag = adminRes.status === 'fulfilled' ? adminRes.value : false;
        const profile = profileRes.status === 'fulfilled' ? profileRes.value : null;
        setIsAdminUser(adminFlag);
        setStudentProfile(profile);
        if (profileRes.status === 'fulfilled' && !profile) {
          setProfileDisplayName(user.displayName || '');
          setProfileGrade('SSC (Class 9-10)');
          setProfileInstitution('');
          setProfileAvatar('🎓');
          setShowProfileModal(true);
        }
      } else {
        setIsAdminUser(false);
        setStudentProfile(null);
        setAdminInboxErrors([]);
      }
    });
    return unsub;
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) return;
    if (profileDisplayName.trim().length < 2) {
      notify(tr.community.profileModal.displayNameLabel + ' (min 2 characters)', 'info');
      return;
    }
    const nowIso = new Date().toISOString();
    const docData: StudentProfileDoc = {
      uid: authUser.uid,
      displayName: profileDisplayName.trim().slice(0, 100),
      grade: profileGrade.trim().slice(0, 80),
      institution: profileInstitution.trim().slice(0, 120) || undefined,
      avatar: profileAvatar.trim().slice(0, 60) || '🎓',
      createdAt: studentProfile?.createdAt || nowIso,
      updatedAt: nowIso,
    };
    try {
      await saveStudentProfile(docData);
      setStudentProfile(docData);
      setShowProfileModal(false);
      notify(tr.community.profileModal.savedToast, 'success');
    } catch {
      notify('Failed to save profile', 'info');
    }
  };

  const refreshAll = useCallback(async () => {
    const local = loadLocalCommunityStore();
    setMySubmissions(local.mySubmissions);
    setMyExtracurricularRecords(local.myExtracurricularRecords ?? []);

    try {
      const feed = await fetchPublicCommunityFeed();
      setPublicListings(feed.listings);
      setOpportunities(feed.opportunities);
      setVolunteerActivities(feed.volunteerActivities);
      setHistoricalRecords(feed.historicalRecords);
      setExtracurricularOpportunities(feed.extracurricularOpportunities);
      setSharedExtracurricularRecords(feed.sharedExtracurricularRecords);
    } catch {
      // Individual public feed queries degrade independently via Promise.allSettled
    }

    if ((firebaseReady && authUser && isAdminUser) || (!firebaseReady && previewAdminSandbox)) {
      const [adminRes, tasksRes] = await Promise.allSettled([
        fetchAdminInboxData(),
        fetchAllStudyTasksAdmin(),
      ]);

      const nextErrors: string[] = [];

      if (adminRes.status === 'fulfilled') {
        const adminData = adminRes.value;
        setAdminSubmissions(adminData.submissions);
        setAdminOpportunities(adminData.opportunities);
        setAdminVolunteers(adminData.volunteerActivities);
        setAdminHistory(adminData.historicalRecords);
        setAdminExtracurricular(adminData.extracurricularOpportunities);
        setAdminSharedActivities(adminData.sharedExtracurricularRecords);
        for (const qErr of adminData.queryErrors) {
          const detail = [qErr.errorCode, qErr.errorMessage].filter(Boolean).join(': ');
          nextErrors.push(`${qErr.collection}: ${detail || 'Query failed'}`);
        }
      } else {
        const details = extractSubmissionError(adminRes.reason);
        const detail = [details.errorCode, details.errorMessage].filter(Boolean).join(': ');
        nextErrors.push(`Admin inbox: ${detail || 'Failed to load'}`);
      }

      if (tasksRes.status === 'fulfilled') {
        setAdminStudyTasks(tasksRes.value);
      } else {
        const details = extractSubmissionError(tasksRes.reason);
        const detail = [details.errorCode, details.errorMessage].filter(Boolean).join(': ');
        nextErrors.push(`study_tasks: ${detail || 'Failed to load'}`);
      }

      setAdminInboxErrors(nextErrors);
    } else {
      setAdminInboxErrors([]);
    }
  }, [firebaseReady, authUser, isAdminUser, previewAdminSandbox]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const activeFormType: CommunitySubmissionType =
    section === 'books'
      ? bookFormType
      : section === 'assistance'
      ? aidFormType
      : 'volunteer_join';

  const resetFormFields = () => {
    setTitle('');
    setClassOrCat('');
    setSubjectOrItem('');
    setQuantityLabel('');
    setDistrictOrArea('Chatkhil, Noakhali');
    setDescription('');
    setContactName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setHoneypot('');
    setFormOpenedAtMs(Date.now());
  };

  const formatSyncErrorMessage = (errorCode?: string, errorMessage?: string): string => {
    const code = (errorCode || '').toLowerCase();
    const detail = [errorCode, errorMessage].filter(Boolean).join(': ');
    if (code === 'permission-denied' || code === 'unauthenticated') {
      const base =
        language === 'bn'
          ? 'ডিভাইসে সংরক্ষিত হয়েছে, কিন্তু Firebase অনুমতি না থাকায় সার্ভারে জমা হয়নি।'
          : 'Saved on device, but Firebase rejected permission to submit.';
      return detail ? `${base} (${detail})` : base;
    }
    if (code === 'failed-precondition') {
      const base =
        language === 'bn'
          ? 'ডিভাইসে সংরক্ষিত হয়েছে, কিন্তু Firebase কনফিগারেশন বা ইনডেক্স অসম্পূর্ণ।'
          : 'Saved on device, but Firebase configuration or index is incomplete.';
      return detail ? `${base} (${detail})` : base;
    }
    if (code === 'firebase_not_configured' || errorMessage === 'FIREBASE_NOT_CONFIGURED') {
      return tr.community.form.savedLocalOnlyToast;
    }
    if (code === 'deadline-exceeded' || code === 'unavailable' || code === 'offline') {
      return detail
        ? `${tr.community.form.savedRetryFailedToast} (${detail})`
        : tr.community.form.savedRetryFailedToast;
    }
    const base =
      language === 'bn'
        ? 'ডিভাইসে সংরক্ষিত হয়েছে, কিন্তু Firebase-এ সংরক্ষণ ব্যর্থ হয়েছে।'
        : 'Saved on device, but saving to Firebase failed.';
    return detail ? `${base} (${detail})` : base;
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const payload = {
      type: activeFormType,
      title,
      description,
      classLevelOrCategory: classOrCat,
      subjectOrItem,
      quantityLabel,
      districtOrArea,
      contactName,
      phone,
      email,
      address,
      preferredContactMethod: preferredMethod,
      honeypot,
      formOpenedAtMs,
    };

    const validation = validateNewSubmissionPayload(payload);
    if (!validation.valid) {
      if (validation.errorCode === 'missing_title') notify(tr.community.form.errMissingTitle, 'info');
      else if (validation.errorCode === 'missing_desc') notify(tr.community.form.errMissingDesc, 'info');
      else if (validation.errorCode === 'missing_contact') notify(tr.community.form.errMissingContact, 'info');
      else notify(tr.community.form.errMissingChannel, 'info');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createCommunitySubmission(payload, authUser?.uid ?? null, isOnline);
      if (!result.ok) {
        if (result.guardReason === 'too_fast') notify(tr.community.form.spamTooFast, 'info');
        else if (result.guardReason === 'cooldown') {
          notify(formatMsg(tr.community.form.spamCooldown, { seconds: result.waitSeconds ?? 30 }), 'info');
        } else if (result.guardReason === 'hourly_limit') {
          notify(tr.community.form.spamHourlyLimit, 'info');
        } else {
          notify(tr.community.form.spamBlocked, 'info');
        }
        return;
      }

      resetFormFields();
      setIsKeyboardVisible?.(false);
      await refreshAll();

      if (result.syncState === 'synced') notify(tr.community.form.savedSyncedToast, 'success');
      else if (result.syncState === 'queued_offline') notify(tr.community.form.savedOfflineToast, 'info');
      else if (result.syncState === 'failed_retry') {
        notify(formatSyncErrorMessage(result.errorCode, result.errorMessage), 'info');
      } else notify(tr.community.form.savedLocalOnlyToast, 'info');
    } catch (err) {
      const details = extractSubmissionError(err);
      notify(formatSyncErrorMessage(details.errorCode, details.errorMessage), 'info');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryOutbox = async (submissionId: string) => {
    if (retryingId) return;
    setRetryingId(submissionId);
    try {
      const res = await retryQueuedSubmission(submissionId);
      await refreshAll();
      if (res.ok) {
        notify(tr.community.form.savedSyncedToast, 'success');
      } else if (res.syncState === 'queued_offline') {
        notify(tr.community.form.savedOfflineToast, 'info');
      } else {
        notify(formatSyncErrorMessage(res.errorCode, res.errorMessage), 'info');
      }
    } catch (err) {
      const details = extractSubmissionError(err);
      notify(formatSyncErrorMessage(details.errorCode, details.errorMessage), 'info');
    } finally {
      setRetryingId(null);
    }
  };

  const titlePlaceholder =
    activeFormType === 'book_donation'
      ? tr.community.form.titlePlaceholderBookOffer
      : activeFormType === 'book_request'
      ? tr.community.form.titlePlaceholderBookReq
      : activeFormType === 'educational_assistance'
      ? tr.community.form.titlePlaceholderAid
      : activeFormType === 'other_donation'
      ? tr.community.form.titlePlaceholderOther
      : tr.community.form.titlePlaceholderVol;

  const renderSubmissionForm = () => (
    <GlassCard className="p-4 border-white/10 space-y-3.5">
      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-start gap-2">
        <Lock className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
        <p className="text-[11px] text-emerald-200 leading-relaxed">{tr.community.form.privacyBanner}</p>
      </div>

      <form onSubmit={handleSubmitForm} className="space-y-3">
        {/* Anti-spam honeypot field hidden from human users */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={honeypot}
          onChange={e => setHoneypot(e.target.value)}
          className="hidden"
        />

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-gray-300 block">{tr.community.form.titleLabel}</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onFocus={() => setIsKeyboardVisible?.(true)}
            onBlur={() => setIsKeyboardVisible?.(false)}
            placeholder={titlePlaceholder}
            style={mobileInputStyle}
            className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 block">
              {tr.community.form.classOrCategoryLabel}
            </label>
            <input
              type="text"
              value={classOrCat}
              onChange={e => setClassOrCat(e.target.value)}
              onFocus={() => setIsKeyboardVisible?.(true)}
              onBlur={() => setIsKeyboardVisible?.(false)}
              placeholder={tr.community.form.classOrCategoryPlaceholder}
              style={mobileInputStyle}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 block">
              {tr.community.form.subjectOrItemLabel}
            </label>
            <input
              type="text"
              value={subjectOrItem}
              onChange={e => setSubjectOrItem(e.target.value)}
              onFocus={() => setIsKeyboardVisible?.(true)}
              onBlur={() => setIsKeyboardVisible?.(false)}
              placeholder={tr.community.form.subjectOrItemPlaceholder}
              style={mobileInputStyle}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 block">{tr.community.form.quantityLabel}</label>
            <input
              type="text"
              value={quantityLabel}
              onChange={e => setQuantityLabel(e.target.value)}
              onFocus={() => setIsKeyboardVisible?.(true)}
              onBlur={() => setIsKeyboardVisible?.(false)}
              placeholder={tr.community.form.quantityPlaceholder}
              style={mobileInputStyle}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 block">{tr.community.form.areaLabel}</label>
            <input
              type="text"
              value={districtOrArea}
              onChange={e => setDistrictOrArea(e.target.value)}
              onFocus={() => setIsKeyboardVisible?.(true)}
              onBlur={() => setIsKeyboardVisible?.(false)}
              placeholder={tr.community.form.areaPlaceholder}
              style={mobileInputStyle}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-gray-300 block">{tr.community.form.descriptionLabel}</label>
          <textarea
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            onFocus={() => setIsKeyboardVisible?.(true)}
            onBlur={() => setIsKeyboardVisible?.(false)}
            placeholder={tr.community.form.descriptionPlaceholder}
            style={mobileInputStyle}
            className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <div className="pt-2 border-t border-white/10 space-y-2.5">
          <p className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> {tr.community.form.privateContactHeading}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">{tr.community.form.contactNameLabel}</label>
              <input
                type="text"
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                placeholder={tr.community.form.contactNamePlaceholder}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.community.form.preferredMethodLabel}
              </label>
              <select
                value={preferredMethod}
                onChange={e => setPreferredMethod(e.target.value as PreferredContactMethod)}
                style={mobileInputStyle}
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
              >
                {(['phone', 'whatsapp', 'email', 'other'] as const).map(m => (
                  <option key={m} value={m} className="bg-slate-900 text-white">
                    {tr.community.contactMethods[m]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">{tr.community.form.phoneLabel}</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                placeholder={tr.community.form.phonePlaceholder}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">{tr.community.form.emailLabel}</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                placeholder={tr.community.form.emailPlaceholder}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-300 block">{tr.community.form.addressLabel}</label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              onFocus={() => setIsKeyboardVisible?.(true)}
              onBlur={() => setIsKeyboardVisible?.(false)}
              placeholder={tr.community.form.addressPlaceholder}
              style={mobileInputStyle}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 neon-bg-cyan text-black font-black text-xs rounded-xl flex items-center justify-center gap-2 min-h-[46px] disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? tr.community.form.submittingBtn : tr.community.form.submitBtn}</span>
        </button>
      </form>
    </GlassCard>
  );

  const filteredOpportunities =
    oppCategoryFilter === 'All'
      ? opportunities
      : opportunities.filter(o => o.category === oppCategoryFilter);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 pb-28 px-1"
    >
      <div className="pt-2">
        <ViewHeader title={tr.community.headerTitle} icon={HeartHandshake} />
        <p className="text-[11px] text-gray-400 mt-0.5 px-1">{tr.community.headerSubtitle}</p>
      </div>

      {/* Honest Backend / Guest Access Status Banner */}
      <GlassCard className="p-3.5 border-white/10 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border',
              !isOnline
                ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                : firebaseReady
                ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                : 'bg-slate-800 border-white/15 text-gray-300'
            )}
          >
            {!isOnline ? (
              <WifiOff className="w-3 h-3" />
            ) : (
              <ShieldCheck className="w-3 h-3" />
            )}
            <span>
              {!isOnline
                ? tr.community.backendOfflineBadge
                : firebaseReady
                ? tr.community.backendLiveBadge
                : tr.community.backendLocalBadge}
            </span>
          </span>

          {firebaseReady && (
            <div className="flex items-center gap-2">
              {authUser ? (
                <>
                  {isAdminUser && (
                    <span className="px-2 py-0.5 rounded-md bg-cyan-400/15 border border-cyan-400/30 text-[10px] font-bold text-cyan-300">
                      {tr.community.adminVerifiedBadge}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => signOutOptional()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 glass rounded-lg text-[10px] font-bold text-gray-300 hover:text-white min-h-[34px]"
                  >
                    <LogOut className="w-3 h-3" /> {tr.community.signOutBtn}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => signInWithGoogleOptional().catch(() => notify(tr.community.admin.authRequiredNotice, 'info'))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 glass border border-cyan-400/35 rounded-lg text-[10px] font-bold text-cyan-300 min-h-[34px]"
                >
                  <LogIn className="w-3 h-3" /> {tr.community.signInOptionalBtn}
                </button>
              )}
            </div>
          )}
        </div>
        <p className="text-[11px] text-gray-300 leading-relaxed">{tr.community.guestInfoNotice}</p>
        {authUser && studentProfile && (
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xl">{studentProfile.avatar || '🎓'}</span>
              <div>
                <p className="text-xs font-black text-white">{studentProfile.displayName}</p>
                <p className="text-[10px] text-gray-400">{studentProfile.grade}{studentProfile.institution ? ` • ${studentProfile.institution}` : ''}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setProfileDisplayName(studentProfile.displayName);
                setProfileGrade(studentProfile.grade);
                setProfileInstitution(studentProfile.institution || '');
                setProfileAvatar(studentProfile.avatar || '🎓');
                setShowProfileModal(true);
              }}
              className="px-2.5 py-1 glass rounded-lg text-[10px] font-bold text-cyan-300 border border-cyan-400/30"
            >
              {tr.community.profileModal.editProfileBtn}
            </button>
          </div>
        )}
      </GlassCard>

      {/* Main Community Sub-Navigation */}
      <div className="grid grid-cols-2 gap-1.5">
        {(
          [
            { id: 'books', label: tr.community.tabs.books, icon: BookOpen },
            { id: 'assistance', label: tr.community.tabs.assistance, icon: Gift },
            { id: 'opportunities', label: tr.community.tabs.opportunities, icon: Briefcase },
            { id: 'extracurricular', label: tr.community.tabs.extracurricular, icon: Trophy },
            { id: 'volunteer', label: tr.community.tabs.volunteer, icon: Users },
            { id: 'history', label: tr.community.tabs.history, icon: History },
            { id: 'outbox', label: `${tr.community.tabs.outbox}${mySubmissions.length ? ` (${mySubmissions.length})` : ''}`, icon: Clock },
            { id: 'admin', label: tr.community.tabs.admin, icon: Inbox },
          ] as const
        ).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSection(tab.id);
              setFormOpenedAtMs(Date.now());
              setIsKeyboardVisible?.(false);
            }}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-bold border min-h-[40px] text-left transition-colors',
              section === tab.id
                ? 'neon-bg-cyan text-black border-cyan-300'
                : 'glass border-white/10 text-gray-300 hover:text-white'
            )}
          >
            <tab.icon className="w-3.5 h-3.5 shrink-0" />
            <span className="leading-tight truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* SECTION: BOOKS (DONATE & REQUEST) */}
      {section === 'books' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setBookFormType('book_donation');
                setFormOpenedAtMs(Date.now());
              }}
              className={cn(
                'py-2.5 px-3 rounded-xl text-xs font-black border min-h-[44px]',
                bookFormType === 'book_donation'
                  ? 'neon-bg-cyan text-black border-cyan-300'
                  : 'glass border-white/10 text-gray-300'
              )}
            >
              {tr.community.form.offerBooksTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setBookFormType('book_request');
                setFormOpenedAtMs(Date.now());
              }}
              className={cn(
                'py-2.5 px-3 rounded-xl text-xs font-black border min-h-[44px]',
                bookFormType === 'book_request'
                  ? 'neon-bg-cyan text-black border-cyan-300'
                  : 'glass border-white/10 text-gray-300'
              )}
            >
              {tr.community.form.requestBooksTab}
            </button>
          </div>

          {renderSubmissionForm()}

          {/* Anonymized Approved Public Listings (ZERO PII) */}
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div>
              <h3 className="text-xs font-black text-white">{tr.community.publicBoard.bookListingsTitle}</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">{tr.community.publicBoard.bookListingsSub}</p>
            </div>
            {publicListings.length === 0 ? (
              <p className="text-xs text-gray-400 py-2">{tr.community.publicBoard.noBookListings}</p>
            ) : (
              <div className="space-y-2.5">
                {publicListings.map(item => (
                  <div key={item.id} className="glass rounded-xl p-3 border-white/10 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-cyan-300">
                        {tr.community.subtypes[item.type]}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-emerald-300">
                        {tr.community.statuses[item.status]}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-white">{item.title}</p>
                    <p className="text-[11px] text-gray-400">
                      {[item.classLevelOrCategory, item.subjectOrItem, item.quantityLabel, item.districtOrArea]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* SECTION: EDUCATIONAL ASSISTANCE & OTHER DONATIONS */}
      {section === 'assistance' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAidFormType('educational_assistance');
                setFormOpenedAtMs(Date.now());
              }}
              className={cn(
                'py-2.5 px-3 rounded-xl text-xs font-black border min-h-[44px]',
                aidFormType === 'educational_assistance'
                  ? 'neon-bg-cyan text-black border-cyan-300'
                  : 'glass border-white/10 text-gray-300'
              )}
            >
              {tr.community.form.eduAidTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setAidFormType('other_donation');
                setFormOpenedAtMs(Date.now());
              }}
              className={cn(
                'py-2.5 px-3 rounded-xl text-xs font-black border min-h-[44px]',
                aidFormType === 'other_donation'
                  ? 'neon-bg-cyan text-black border-cyan-300'
                  : 'glass border-white/10 text-gray-300'
              )}
            >
              {tr.community.form.otherDonationTab}
            </button>
          </div>

          {renderSubmissionForm()}
        </div>
      )}

      {/* SECTION: OPPORTUNITIES */}
      {section === 'opportunities' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div>
              <h3 className="text-xs font-black text-white">{tr.community.publicBoard.opportunitiesTitle}</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">{tr.community.publicBoard.opportunitiesSub}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...OPPORTUNITY_CATEGORIES] as const).map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setOppCategoryFilter(cat)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border min-h-[34px]',
                    oppCategoryFilter === cat
                      ? 'bg-cyan-400/20 border-cyan-400/40 text-cyan-200'
                      : 'glass border-white/10 text-gray-400'
                  )}
                >
                  {tr.community.opportunityCategories[cat]}
                </button>
              ))}
            </div>
          </GlassCard>

          {filteredOpportunities.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400">
              {tr.community.publicBoard.noOpportunities}
            </GlassCard>
          ) : (
            filteredOpportunities.map(opp => {
              const safeUrl = sanitizeHttpUrl(opp.applyUrl);
              return (
                <GlassCard key={opp.id} className="p-4 border-white/10 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-cyan-300">
                        {tr.community.opportunityCategories[opp.category]} • {opp.organization}
                      </span>
                      <h4 className="text-xs font-black text-white">{opp.title}</h4>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-emerald-300 shrink-0">
                      {tr.community.statuses[opp.status]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">{opp.summary}</p>
                  <div className="flex flex-wrap gap-3 text-[11px] text-gray-400">
                    {opp.deadline && (
                      <span>
                        {tr.community.publicBoard.deadlineLabel} <strong className="text-gray-200">{opp.deadline}</strong>
                      </span>
                    )}
                    {opp.eligibility && (
                      <span>
                        {tr.community.publicBoard.eligibilityLabel}{' '}
                        <strong className="text-gray-200">{opp.eligibility}</strong>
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
                      <span>{tr.community.publicBoard.applyOpenBtn}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {/* SECTION: EXTRACURRICULAR ACTIVITIES (INDEPENDENT SUBSECTION) */}
      {section === 'extracurricular' && (
        <CommunityExtracurricularSection
          opportunities={extracurricularOpportunities}
          myRecords={myExtracurricularRecords}
          sharedRecords={sharedExtracurricularRecords}
          firebaseReady={firebaseReady}
          isOnline={isOnline}
          currentUid={authUser?.uid}
          onRefresh={refreshAll}
          notify={notify}
          setIsKeyboardVisible={setIsKeyboardVisible}
        />
      )}

      {/* SECTION: VOLUNTEER ACTIVITIES */}
      {section === 'volunteer' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-3">
            <div>
              <h3 className="text-xs font-black text-white">{tr.community.publicBoard.volunteerTitle}</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">{tr.community.publicBoard.volunteerSub}</p>
            </div>
            {volunteerActivities.length === 0 ? (
              <p className="text-xs text-gray-400">{tr.community.publicBoard.noVolunteerActivities}</p>
            ) : (
              <div className="space-y-2.5">
                {volunteerActivities.map(act => (
                  <div key={act.id} className="glass rounded-xl p-3 border-white/10 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-black text-white">{act.title}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-cyan-200 shrink-0">
                        {tr.community.statuses[act.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">{act.description}</p>
                    <div className="flex flex-wrap gap-3 text-[11px] text-gray-400">
                      {act.area && (
                        <span>
                          {tr.community.publicBoard.areaPrefix} {act.area}
                        </span>
                      )}
                      {act.scheduleText && (
                        <span>
                          {tr.community.publicBoard.schedulePrefix} {act.scheduleText}
                        </span>
                      )}
                      {act.neededVolunteersText && (
                        <span>
                          {tr.community.publicBoard.neededPrefix} {act.neededVolunteersText}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {renderSubmissionForm()}
        </div>
      )}

      {/* SECTION: PAST CONTRIBUTIONS (UNVERIFIED UNTIL REVIEWED, UNKNOWN NEVER INVENTED) */}
      {section === 'history' && (
        <div className="space-y-4">
          <GlassCard className="p-4 border-white/10 space-y-1">
            <h3 className="text-xs font-black text-white">{tr.community.publicBoard.historyTitle}</h3>
            <p className="text-[11px] text-gray-400 leading-relaxed">{tr.community.publicBoard.historySub}</p>
          </GlassCard>

          {historicalRecords.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400">
              {tr.community.publicBoard.noHistory}
            </GlassCard>
          ) : (
            historicalRecords.map(rec => (
              <GlassCard key={rec.id} className="p-4 border-white/10 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-cyan-300">
                    {tr.community.historicalCategories[rec.category]}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border',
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
                </div>

                <h4 className="text-xs font-black text-white">{rec.title}</h4>
                <p className="text-xs text-gray-300 leading-relaxed">{rec.description}</p>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-white/10">
                  <div>
                    <span className="text-gray-500 block">{tr.community.publicBoard.dateField}</span>
                    <span className="text-gray-200 font-semibold">
                      {rec.activityDate || tr.community.publicBoard.unknownValue}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">{tr.community.publicBoard.quantityField}</span>
                    <span className="text-gray-200 font-semibold">
                      {rec.quantityText || tr.community.publicBoard.unknownValue}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">{tr.community.publicBoard.beneficiariesField}</span>
                    <span className="text-gray-200 font-semibold">
                      {rec.beneficiariesText || tr.community.publicBoard.unknownValue}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">{tr.community.publicBoard.locationField}</span>
                    <span className="text-gray-200 font-semibold">
                      {rec.locationText || tr.community.publicBoard.unknownValue}
                    </span>
                  </div>
                </div>
                {rec.evidenceNote && (
                  <p className="text-[11px] text-gray-400">
                    {tr.community.publicBoard.evidenceField}: {rec.evidenceNote}
                  </p>
                )}
              </GlassCard>
            ))
          )}
        </div>
      )}

      {/* SECTION: MY SUBMISSIONS / OFFLINE OUTBOX */}
      {section === 'outbox' && (
        <div className="space-y-3">
          <GlassCard className="p-4 border-white/10 space-y-1">
            <h3 className="text-xs font-black text-white">{tr.community.publicBoard.outboxTitle}</h3>
            <p className="text-[11px] text-gray-400">{tr.community.publicBoard.outboxSub}</p>
          </GlassCard>

          {mySubmissions.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400">
              {tr.community.publicBoard.outboxEmpty}
            </GlassCard>
          ) : (
            mySubmissions.map(sub => {
              const syncLabel =
                sub.syncState === 'synced'
                  ? tr.community.publicBoard.syncSynced
                  : sub.syncState === 'queued_offline'
                  ? tr.community.publicBoard.syncQueued
                  : sub.syncState === 'failed_retry'
                  ? tr.community.publicBoard.syncFailed
                  : tr.community.publicBoard.syncLocalOnly;

              return (
                <GlassCard key={sub.id} className="p-4 border-white/10 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-cyan-300">
                        {tr.community.subtypes[sub.type]}
                      </span>
                      <h4 className="text-xs font-black text-white break-words">{sub.title}</h4>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-cyan-200 shrink-0">
                      {tr.community.statuses[sub.status]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300">{sub.description}</p>
                  {sub.matchedSummary && (
                    <p className="text-[11px] text-emerald-300">{sub.matchedSummary}</p>
                  )}
                  {sub.syncState === 'failed_retry' && (sub.lastErrorCode || sub.lastErrorMessage) && (
                    <p className="text-[11px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-lg px-2.5 py-1.5 break-words">
                      {[sub.lastErrorCode, sub.lastErrorMessage].filter(Boolean).join(': ')}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="text-[10px] text-gray-400">
                      {syncLabel} • {tr.community.publicBoard.privateContactStoredNote}
                    </span>
                    {firebaseReady && (sub.syncState === 'queued_offline' || sub.syncState === 'failed_retry') && (
                      <button
                        type="button"
                        disabled={retryingId === sub.id}
                        onClick={() => handleRetryOutbox(sub.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 glass border border-cyan-400/35 rounded-lg text-[10px] font-bold text-cyan-300 disabled:opacity-50"
                      >
                        <RefreshCw className={cn('w-3 h-3', retryingId === sub.id && 'animate-spin')} />
                        {retryingId === sub.id
                          ? language === 'bn'
                            ? 'চেষ্টা করা হচ্ছে...'
                            : 'Retrying...'
                          : tr.community.publicBoard.retrySyncBtn}
                      </button>
                    )}
                  </div>
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {/* SECTION: ADMIN INBOX */}
      {section === 'admin' && (
        <CommunityAdminPanel
          isFirebaseReady={firebaseReady}
          isSignedIn={Boolean(authUser)}
          isAdminUser={isAdminUser}
          currentUid={authUser?.uid}
          previewModeEnabled={previewAdminSandbox}
          onTogglePreviewMode={setPreviewAdminSandbox}
          submissions={adminSubmissions}
          opportunities={adminOpportunities}
          volunteerActivities={adminVolunteers}
          historicalRecords={adminHistory}
          extracurricularOpportunities={adminExtracurricular}
          sharedExtracurricularRecords={adminSharedActivities}
          studyTasks={adminStudyTasks}
          adminErrors={adminInboxErrors}
          onRefresh={refreshAll}
          notify={notify}
          setIsKeyboardVisible={setIsKeyboardVisible}
        />
      )}

      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-md p-5 border-white/20 space-y-4 bg-slate-900/95 shadow-2xl">
            <div>
              <h3 className="text-sm font-black text-white">{tr.community.profileModal.title}</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">{tr.community.profileModal.sub}</p>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">{tr.community.profileModal.displayNameLabel}</label>
                <input
                  type="text"
                  value={profileDisplayName}
                  onChange={e => setProfileDisplayName(e.target.value)}
                  placeholder={tr.community.profileModal.displayNamePlaceholder}
                  style={mobileInputStyle}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{tr.community.profileModal.gradeLabel}</label>
                  <select
                    value={profileGrade}
                    onChange={e => setProfileGrade(e.target.value)}
                    style={mobileInputStyle}
                    className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
                  >
                    {['Class 6', 'Class 7', 'Class 8', 'SSC (Class 9-10)', 'HSC (Class 11-12)', 'Admission / University', 'Other'].map(g => (
                      <option key={g} value={g} className="bg-slate-900 text-white">{g}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-300 block">{tr.community.profileModal.avatarLabel}</label>
                  <select
                    value={profileAvatar}
                    onChange={e => setProfileAvatar(e.target.value)}
                    style={mobileInputStyle}
                    className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
                  >
                    {['🎓', '📚', '⭐', '🚀', '🔬', '💡', '🛡️', '🏆'].map(av => (
                      <option key={av} value={av} className="bg-slate-900 text-white">{av} (Avatar)</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">{tr.community.profileModal.institutionLabel}</label>
                <input
                  type="text"
                  value={profileInstitution}
                  onChange={e => setProfileInstitution(e.target.value)}
                  placeholder={tr.community.profileModal.institutionPlaceholder}
                  style={mobileInputStyle}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs outline-none focus:border-cyan-400"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                {studentProfile && (
                  <button
                    type="button"
                    onClick={() => setShowProfileModal(false)}
                    className="px-3.5 py-2 glass rounded-xl text-xs font-bold text-gray-300 min-h-[38px]"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="px-4 py-2.5 neon-bg-cyan text-black font-black text-xs rounded-xl min-h-[38px]"
                >
                  {tr.community.profileModal.saveBtn}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </motion.div>
  );
};
