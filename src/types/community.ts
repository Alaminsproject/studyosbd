export type CommunityStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Matched'
  | 'In Progress'
  | 'Fulfilled'
  | 'Rejected'
  | 'Cancelled';

export type CommunitySubmissionType =
  | 'book_donation'
  | 'book_request'
  | 'educational_assistance'
  | 'other_donation'
  | 'volunteer_join';

export type PreferredContactMethod = 'phone' | 'whatsapp' | 'email' | 'other';

export type OpportunityCategory =
  | 'scholarship'
  | 'course'
  | 'competition'
  | 'volunteering'
  | 'internship'
  | 'other';

export type HistoricalRecordCategory =
  | 'book_donation'
  | 'educational_assistance'
  | 'other_donation'
  | 'volunteer_activity'
  | 'opportunity_support'
  | 'other';

export type HistoricalVerificationStatus = 'unverified' | 'reviewed_verified';

export interface PrivateContactDetails {
  contactName: string;
  phone?: string;
  email?: string;
  address?: string;
  preferredContactMethod: PreferredContactMethod;
}

export interface CommunitySubmission {
  id: string;
  type: CommunitySubmissionType;
  title: string;
  description: string;
  classLevelOrCategory?: string;
  subjectOrItem?: string;
  quantityLabel?: string;
  districtOrArea?: string;
  status: CommunityStatus;
  matchedSubmissionId?: string;
  matchedSummary?: string;
  adminNote?: string;
  submittedByUid?: string;
  submitterType: 'guest' | 'authenticated';
  /** Stored only in private/contact on Firestore and local device outbox — never shown in public listings */
  privateContact?: PrivateContactDetails;
  syncState?: 'synced' | 'queued_offline' | 'failed_retry' | 'local_only';
  lastErrorCode?: string;
  lastErrorMessage?: string;
  emailNotificationState?: 'sent' | 'failed' | 'not_applicable';
  emailNotificationError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityPublicListing {
  id: string;
  type: 'book_donation' | 'book_request';
  title: string;
  subjectOrItem?: string;
  classLevelOrCategory?: string;
  quantityLabel?: string;
  districtOrArea?: string;
  status: 'Approved' | 'Matched' | 'In Progress' | 'Fulfilled';
  sourceSubmissionId?: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityOpportunity {
  id: string;
  title: string;
  titleBn?: string;
  category: OpportunityCategory;
  organization: string;
  deadline?: string;
  eligibility?: string;
  summary: string;
  summaryBn?: string;
  applyUrl?: string;
  status: 'Approved' | 'In Progress' | 'Fulfilled' | 'Cancelled';
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityVolunteerActivity {
  id: string;
  title: string;
  titleBn?: string;
  description: string;
  descriptionBn?: string;
  area?: string;
  scheduleText?: string;
  neededVolunteersText?: string;
  status: CommunityStatus;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityHistoricalRecord {
  id: string;
  title: string;
  category: HistoricalRecordCategory;
  description: string;
  /** Optional — leave empty when unknown; never fabricate */
  activityDate?: string;
  /** Optional — leave empty when unknown; never fabricate */
  quantityText?: string;
  /** Optional — leave empty when unknown; never fabricate */
  beneficiariesText?: string;
  /** Optional — leave empty when unknown */
  locationText?: string;
  /** Optional evidence/notes — leave empty when unknown */
  evidenceNote?: string;
  verificationStatus: HistoricalVerificationStatus;
  status: CommunityStatus;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  reviewedAt?: string;
  reviewedByUid?: string;
}

export type ExtracurricularOpportunityType =
  | 'competition'
  | 'club'
  | 'event_workshop'
  | 'leadership';

export type ExtracurricularCategory =
  | 'science_fair'
  | 'olympiad'
  | 'debate'
  | 'quiz'
  | 'cultural'
  | 'sports'
  | 'programming'
  | 'robotics'
  | 'social_org'
  | 'seminar_workshop'
  | 'training_camp'
  | 'conference'
  | 'student_leader'
  | 'other';

export type ExtracurricularFormat = 'online' | 'in_person' | 'hybrid';

export type ExtracurricularShareStatus = 'private' | 'pending_review' | 'approved' | 'rejected';

export interface CommunityExtracurricularOpportunity {
  id: string;
  title: string;
  titleBn?: string;
  opportunityType: ExtracurricularOpportunityType;
  category: ExtracurricularCategory;
  organizer: string;
  eventDate?: string;
  deadline?: string;
  eligibility?: string;
  format: ExtracurricularFormat;
  location?: string;
  registrationDetails?: string;
  registrationUrl?: string;
  summary: string;
  summaryBn?: string;
  status: 'Approved' | 'In Progress' | 'Fulfilled' | 'Cancelled';
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudentExtracurricularRecord {
  id: string;
  title: string;
  opportunityType: ExtracurricularOpportunityType;
  category: ExtracurricularCategory;
  organizer?: string;
  activityDate?: string;
  format: ExtracurricularFormat;
  location?: string;
  roleOrPosition?: string;
  awardOrAchievement?: string;
  description: string;
  /** Optional sanitized external certificate link */
  evidenceUrl?: string;
  /** Optional local/inline small file certificate/evidence (strictly validated <= 250 KB) */
  evidenceFileName?: string;
  evidenceMimeType?: string;
  evidenceDataUrl?: string;
  /** Private by default — sharing requires explicit student consent */
  shareConsent: boolean;
  shareStatus: ExtracurricularShareStatus;
  /** Display alias used ONLY when student explicitly consents to public sharing */
  publicDisplayName?: string;
  submittedByUid?: string;
  syncState?: 'synced' | 'queued_offline' | 'failed_retry' | 'local_only';
  emailNotificationState?: 'sent' | 'failed' | 'not_applicable';
  emailNotificationError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityLocalStore {
  mySubmissions: CommunitySubmission[];
  /** Used strictly when Firebase backend is not configured yet for safe local-only preview/sandbox testing */
  previewSubmissions: CommunitySubmission[];
  previewPublicListings: CommunityPublicListing[];
  previewOpportunities: CommunityOpportunity[];
  previewVolunteerActivities: CommunityVolunteerActivity[];
  previewHistoricalRecords: CommunityHistoricalRecord[];
  previewExtracurricularOpportunities?: CommunityExtracurricularOpportunity[];
  myExtracurricularRecords?: StudentExtracurricularRecord[];
  previewSharedExtracurricularRecords?: StudentExtracurricularRecord[];
  submissionTimestamps: number[];
}

export const COMMUNITY_STATUSES: CommunityStatus[] = [
  'Pending',
  'Under Review',
  'Approved',
  'Matched',
  'In Progress',
  'Fulfilled',
  'Rejected',
  'Cancelled',
];

export const OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  'scholarship',
  'course',
  'competition',
  'volunteering',
  'internship',
  'other',
];

export const HISTORICAL_RECORD_CATEGORIES: HistoricalRecordCategory[] = [
  'book_donation',
  'educational_assistance',
  'other_donation',
  'volunteer_activity',
  'opportunity_support',
  'other',
];

export const EXTRACURRICULAR_OPPORTUNITY_TYPES: ExtracurricularOpportunityType[] = [
  'competition',
  'club',
  'event_workshop',
  'leadership',
];

export const EXTRACURRICULAR_CATEGORIES: ExtracurricularCategory[] = [
  'science_fair',
  'olympiad',
  'debate',
  'quiz',
  'cultural',
  'sports',
  'programming',
  'robotics',
  'social_org',
  'seminar_workshop',
  'training_camp',
  'conference',
  'student_leader',
  'other',
];

export const EXTRACURRICULAR_FORMATS: ExtracurricularFormat[] = [
  'online',
  'in_person',
  'hybrid',
];
