import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  GraduationCap,
  HeartHandshake,
  Mail,
  Send,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';
import { CommunityExtracurricularSection } from '@/components/views/CommunityExtracurricularSection';
import {
  ADMIN_MAILTO_EMAIL,
  buildSubmissionMailtoData,
  deleteLocalCommunitySubmission,
  fetchPublicCommunityFeed,
  FormattedEmailLinks,
  loadLocalCommunityStore,
  sanitizeHttpUrl,
  saveCommunitySubmissionInstant,
  validateNewSubmissionPayload,
} from '@/lib/communityBackend';
import {
  CommunityExtracurricularOpportunity,
  CommunityOpportunity,
  CommunitySubmission,
  CommunitySubmissionType,
  PreferredContactMethod,
  StudentExtracurricularRecord,
} from '@/types/community';

type SimpleCommunityTab = 'request' | 'my_requests' | 'activities';

const mobileInputStyle: React.CSSProperties = {
  fontSize: '16px',
};

const REQUEST_TYPE_OPTIONS: Array<{
  id: CommunitySubmissionType;
  labelBn: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'book_request', labelBn: 'বইয়ের অনুরোধ', labelEn: 'Book Request', icon: BookOpen },
  { id: 'book_donation', labelBn: 'বই দান', labelEn: 'Donate Books', icon: BookOpen },
  { id: 'educational_assistance', labelBn: 'শিক্ষা সহায়তা', labelEn: 'Study Aid', icon: GraduationCap },
  { id: 'other_donation', labelBn: 'অন্যান্য অনুদান', labelEn: 'Other Donation', icon: Gift },
  { id: 'volunteer_join', labelBn: 'স্বেচ্ছাসেবক', labelEn: 'Volunteer', icon: Users },
];

function isMobileBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export const CommunityView = ({
  notify,
  setIsKeyboardVisible,
}: {
  notify: (message: string, type?: 'xp' | 'info' | 'success') => void;
  setIsKeyboardVisible?: (visible: boolean) => void;
}) => {
  const { tr, language } = useLanguage();

  const [tab, setTab] = useState<SimpleCommunityTab>('request');
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

  // Local saved lists & optional public boards
  const [mySubmissions, setMySubmissions] = useState<CommunitySubmission[]>([]);
  const [myExtracurricularRecords, setMyExtracurricularRecords] = useState<StudentExtracurricularRecord[]>([]);
  const [sharedExtracurricularRecords, setSharedExtracurricularRecords] = useState<
    StudentExtracurricularRecord[]
  >([]);
  const [extracurricularOpportunities, setExtracurricularOpportunities] = useState<
    CommunityExtracurricularOpportunity[]
  >([]);
  const [opportunities, setOpportunities] = useState<CommunityOpportunity[]>([]);

  // Unified simple request form state
  const [requestType, setRequestType] = useState<CommunitySubmissionType>('book_request');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [classOrCat, setClassOrCat] = useState('');
  const [subjectOrItem, setSubjectOrItem] = useState('');
  const [quantityLabel, setQuantityLabel] = useState('');
  const [districtOrArea, setDistrictOrArea] = useState('');
  const [address, setAddress] = useState('');
  const [preferredMethod, setPreferredMethod] = useState<PreferredContactMethod>('phone');
  const [showOptional, setShowOptional] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [formOpenedAtMs, setFormOpenedAtMs] = useState(() => Date.now());

  const [lastReadyBanner, setLastReadyBanner] = useState<{
    title: string;
    links: FormattedEmailLinks;
  } | null>(null);

  // Hidden synchronous anchors for opening Gmail cleanly without window.open
  const autoMailtoRef = useRef<HTMLAnchorElement | null>(null);
  const autoGmailRef = useRef<HTMLAnchorElement | null>(null);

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

  const refreshAll = useCallback(async () => {
    const local = loadLocalCommunityStore();
    setMySubmissions(local.mySubmissions);
    setMyExtracurricularRecords(local.myExtracurricularRecords ?? []);

    try {
      const feed = await fetchPublicCommunityFeed();
      setOpportunities(feed.opportunities);
      setExtracurricularOpportunities(feed.extracurricularOpportunities);
      setSharedExtracurricularRecords(feed.sharedExtracurricularRecords);
    } catch {
      // Optional public feed silently degrades offline
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const resetFormFields = () => {
    setTitle('');
    setDescription('');
    setClassOrCat('');
    setSubjectOrItem('');
    setQuantityLabel('');
    setDistrictOrArea('');
    setAddress('');
    setHoneypot('');
    setShowOptional(false);
    setFormOpenedAtMs(Date.now());
  };

  const handleCopyEmail = (links: FormattedEmailLinks) => {
    const text = `To: ${ADMIN_MAILTO_EMAIL}\nSubject: ${links.subject}\n\n${links.body}`;
    navigator.clipboard?.writeText(text).then(
      () =>
        notify(
          language === 'bn' ? 'ফরম্যাট করা ইমেইল কপি হয়েছে।' : 'Formatted email copied.',
          'success'
        ),
      () =>
        notify(
          language === 'bn' ? 'কপি করা যায়নি।' : 'Unable to copy.',
          'info'
        )
    );
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      type: requestType,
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

    const result = saveCommunitySubmissionInstant(payload, null);
    if (!result.ok || !result.submission || !result.emailLinks) {
      notify(tr.community.form.spamBlocked, 'info');
      return;
    }

    const emailLinks = result.emailLinks;
    const submittedTitle = result.submission.title;

    // Trigger Gmail / Mail app synchronously inside the user submit event (no window.open)
    if (isMobileBrowser()) {
      if (autoMailtoRef.current) {
        autoMailtoRef.current.href = emailLinks.href;
        autoMailtoRef.current.click();
      }
    } else if (autoGmailRef.current) {
      autoGmailRef.current.href = emailLinks.gmailWebHref;
      autoGmailRef.current.click();
    }

    resetFormFields();
    setIsKeyboardVisible?.(false);
    setMySubmissions(loadLocalCommunityStore().mySubmissions);
    setLastReadyBanner({
      title: submittedTitle,
      links: emailLinks,
    });

    notify(
      language === 'bn'
        ? 'অনুরোধ প্রস্তুত! Gmail খুলে Send বাটনে চাপ দিন।'
        : 'Request ready! Tap Send in Gmail.',
      'success'
    );
  };

  const handleDeleteSaved = (id: string) => {
    deleteLocalCommunitySubmission(id);
    setMySubmissions(loadLocalCommunityStore().mySubmissions);
    notify(language === 'bn' ? 'তালিকা থেকে মুছে ফেলা হয়েছে।' : 'Removed from saved list.', 'info');
  };

  const titlePlaceholder =
    requestType === 'book_donation'
      ? tr.community.form.titlePlaceholderBookOffer
      : requestType === 'book_request'
      ? tr.community.form.titlePlaceholderBookReq
      : requestType === 'educational_assistance'
      ? tr.community.form.titlePlaceholderAid
      : requestType === 'other_donation'
      ? tr.community.form.titlePlaceholderOther
      : tr.community.form.titlePlaceholderVol;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 pb-28 px-1"
    >
      {/* Hidden native links for synchronous Gmail launch without window.open */}
      <a ref={autoMailtoRef} href={`mailto:${ADMIN_MAILTO_EMAIL}`} className="hidden" aria-hidden="true">
        Mail
      </a>
      <a
        ref={autoGmailRef}
        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ADMIN_MAILTO_EMAIL)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden"
        aria-hidden="true"
      >
        Gmail
      </a>

      <div className="pt-2">
        <ViewHeader title={tr.community.headerTitle} icon={HeartHandshake} />
        <p className="text-[11px] text-gray-400 mt-0.5 px-1 leading-relaxed">
          {language === 'bn'
            ? 'যেকোনো বইয়ের অনুরোধ, বই দান বা সহায়তার ফর্ম পূরণ করে "পাঠান" চাপলেই স্বয়ংক্রিয়ভাবে Gmail খুলে যাবে।'
            : 'Fill up one simple form for book requests, donations, or aid — clicking Submit opens Gmail automatically.'}
        </p>
      </div>

      {/* Clean 3-Tab Sub-Navigation */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setTab('request');
            setIsKeyboardVisible?.(false);
          }}
          className={cn(
            'flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] font-bold border min-h-[42px] transition-colors',
            tab === 'request'
              ? 'neon-bg-cyan text-black border-cyan-300'
              : 'glass border-white/10 text-gray-300 hover:text-white'
          )}
        >
          <Send className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{language === 'bn' ? 'সহজ ফর্ম' : 'Request Form'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('my_requests');
            setIsKeyboardVisible?.(false);
          }}
          className={cn(
            'flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] font-bold border min-h-[42px] transition-colors',
            tab === 'my_requests'
              ? 'neon-bg-cyan text-black border-cyan-300'
              : 'glass border-white/10 text-gray-300 hover:text-white'
          )}
        >
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {language === 'bn' ? 'আমার অনুরোধ' : 'My List'}
            {mySubmissions.length > 0 ? ` (${mySubmissions.length})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('activities');
            setIsKeyboardVisible?.(false);
          }}
          className={cn(
            'flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] font-bold border min-h-[42px] transition-colors',
            tab === 'activities'
              ? 'neon-bg-cyan text-black border-cyan-300'
              : 'glass border-white/10 text-gray-300 hover:text-white'
          )}
        >
          <Trophy className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{language === 'bn' ? 'সহশিক্ষা' : 'Activities'}</span>
        </button>
      </div>

      {/* TAB 1: UNIFIED SIMPLE REQUEST FORM -> AUTO GMAIL */}
      {tab === 'request' && (
        <GlassCard className="p-4 border-white/10 space-y-4">
          {/* Request Type Picker */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-gray-300 block">
              {language === 'bn' ? '১. কী ধরনের অনুরোধ করতে চান?' : '1. Choose request type'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {REQUEST_TYPE_OPTIONS.map(opt => {
                const Icon = opt.icon;
                const active = requestType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setRequestType(opt.id);
                      if (lastReadyBanner) setLastReadyBanner(null);
                    }}
                    className={cn(
                      'flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-bold border min-h-[40px] text-left transition-colors',
                      active
                        ? 'bg-cyan-400/20 border-cyan-400/60 text-cyan-200'
                        : 'glass border-white/10 text-gray-300 hover:text-white'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{language === 'bn' ? opt.labelBn : opt.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmitForm} className="space-y-3">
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
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.community.form.titleLabel} <span className="text-cyan-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={e => {
                  setTitle(e.target.value);
                  if (lastReadyBanner) setLastReadyBanner(null);
                }}
                onFocus={() => setIsKeyboardVisible?.(true)}
                onBlur={() => setIsKeyboardVisible?.(false)}
                placeholder={titlePlaceholder}
                style={mobileInputStyle}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-300 block">
                {tr.community.form.descriptionLabel} <span className="text-cyan-400">*</span>
              </label>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-300 block">
                  {tr.community.form.contactNameLabel} <span className="text-cyan-400">*</span>
                </label>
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
                  {tr.community.form.phoneLabel} <span className="text-cyan-400">*</span>
                </label>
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
            </div>

            <button
              type="button"
              onClick={() => setShowOptional(prev => !prev)}
              className="w-full py-2 px-3 rounded-xl glass border border-white/10 text-[11px] font-bold text-cyan-300 text-left"
            >
              {language === 'bn'
                ? showOptional
                  ? '− অতিরিক্ত তথ্য লুকান'
                  : '+ ঐচ্ছিক তথ্য (শ্রেণি, বই, পরিমাণ, এলাকা, ইমেইল)'
                : showOptional
                ? '− Hide optional fields'
                : '+ Optional details (Class, Book, Quantity, Area, Email)'}
            </button>

            {showOptional && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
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
                <select
                  aria-label={tr.community.form.preferredMethodLabel}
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
                <input
                  type="text"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  onFocus={() => setIsKeyboardVisible?.(true)}
                  onBlur={() => setIsKeyboardVisible?.(false)}
                  placeholder={tr.community.form.addressPlaceholder}
                  style={mobileInputStyle}
                  className="sm:col-span-2 w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 neon-bg-cyan text-black font-black text-xs rounded-xl flex items-center justify-center gap-2 min-h-[48px] shadow-lg"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>
                {language === 'bn'
                  ? `পাঠান / জমা দিন (Gmail-এ খুলবে)`
                  : `Submit & Open Gmail (${ADMIN_MAILTO_EMAIL})`}
              </span>
            </button>
          </form>

          {lastReadyBanner && (
            <div className="p-3.5 rounded-xl border bg-emerald-500/15 border-emerald-400/35 text-emerald-100 text-[11px] space-y-2.5">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <p className="leading-relaxed font-semibold">
                  {language === 'bn'
                    ? `"${lastReadyBanner.title}" প্রস্তুত! Gmail খুলে শুধু Send বাটনে চাপ দিন (${ADMIN_MAILTO_EMAIL})।`
                    : `"${lastReadyBanner.title}" is ready! Tap Send inside Gmail (${ADMIN_MAILTO_EMAIL}).`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={lastReadyBanner.links.gmailWebHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 neon-bg-cyan text-black rounded-xl text-[11px] font-black"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>{language === 'bn' ? 'Gmail Web-এ খুলুন' : 'Open Gmail Web'}</span>
                </a>
                <a
                  href={lastReadyBanner.links.href}
                  className="inline-flex items-center gap-1.5 px-3 py-2 glass border border-emerald-400/40 text-emerald-200 rounded-xl text-[11px] font-bold"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{language === 'bn' ? 'Mail অ্যাপ খুলুন' : 'Open Mail App'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyEmail(lastReadyBanner.links)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 glass border border-white/20 rounded-xl text-[10px] font-bold text-white"
                >
                  <Copy className="w-3 h-3 shrink-0" />
                  <span>{language === 'bn' ? 'কপি করুন' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}
        </GlassCard>
      )}

      {/* TAB 2: MY REQUESTS (SAVED ON DEVICE + INSTANT GMAIL RESEND) */}
      {tab === 'my_requests' && (
        <div className="space-y-3">
          {mySubmissions.length === 0 ? (
            <GlassCard className="p-6 text-center text-xs text-gray-400 space-y-2">
              <p>
                {language === 'bn'
                  ? 'এখনো কোনো অনুরোধ পাঠানো হয়নি। ফর্ম পূরণ করে পাঠালে এখানে জমা থাকবে।'
                  : 'No saved requests yet. Requests you prepare appear here for quick Gmail access.'}
              </p>
              <button
                type="button"
                onClick={() => setTab('request')}
                className="px-4 py-2 neon-bg-cyan text-black font-black text-xs rounded-xl"
              >
                {language === 'bn' ? 'নতুন অনুরোধ তৈরি করুন' : 'Create Request'}
              </button>
            </GlassCard>
          ) : (
            mySubmissions.map(sub => {
              const links = buildSubmissionMailtoData(sub);
              return (
                <GlassCard key={sub.id} className="p-4 border-white/10 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-cyan-300">
                        {tr.community.subtypes[sub.type]}
                      </span>
                      <h4 className="text-xs font-black text-white break-words">{sub.title}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(sub.id)}
                      aria-label="Delete"
                      className="p-1.5 text-gray-400 hover:text-red-300 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-gray-300 break-words">{sub.description}</p>

                  {sub.privateContact && (
                    <p className="text-[11px] text-gray-400">
                      {[sub.privateContact.contactName, sub.privateContact.phone, sub.privateContact.email]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                    <a
                      href={links.gmailWebHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 neon-bg-cyan text-black rounded-lg text-[10px] font-black"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{language === 'bn' ? 'Gmail Web-এ পাঠান' : 'Send via Gmail'}</span>
                    </a>
                    <a
                      href={links.href}
                      className="inline-flex items-center gap-1 px-3 py-1.5 glass border border-emerald-400/35 rounded-lg text-[10px] font-bold text-emerald-300"
                    >
                      <Mail className="w-3 h-3" />
                      <span>{language === 'bn' ? 'Mail অ্যাপ' : 'Mail App'}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyEmail(links)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 glass border border-white/15 rounded-lg text-[10px] font-bold text-gray-200"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{language === 'bn' ? 'কপি' : 'Copy'}</span>
                    </button>
                  </div>
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: EXTRACURRICULAR & OPPORTUNITIES */}
      {tab === 'activities' && (
        <div className="space-y-4">
          {opportunities.length > 0 && (
            <GlassCard className="p-4 border-white/10 space-y-2.5">
              <h3 className="text-xs font-black text-white">{tr.community.publicBoard.opportunitiesTitle}</h3>
              {opportunities.map(opp => {
                const safeUrl = sanitizeHttpUrl(opp.applyUrl);
                return (
                  <div key={opp.id} className="glass rounded-xl p-3 border-white/10 space-y-1.5">
                    <span className="text-[10px] font-bold text-cyan-300">{opp.organization}</span>
                    <h4 className="text-xs font-black text-white">{opp.title}</h4>
                    <p className="text-xs text-gray-300">{opp.summary}</p>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300"
                      >
                        {tr.community.publicBoard.applyOpenBtn} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </GlassCard>
          )}

          <CommunityExtracurricularSection
            opportunities={extracurricularOpportunities}
            myRecords={myExtracurricularRecords}
            sharedRecords={sharedExtracurricularRecords}
            firebaseReady={false}
            isOnline={isOnline}
            currentUid={null}
            onRefresh={refreshAll}
            notify={notify}
            setIsKeyboardVisible={setIsKeyboardVisible}
          />
        </div>
      )}
    </motion.div>
  );
};
