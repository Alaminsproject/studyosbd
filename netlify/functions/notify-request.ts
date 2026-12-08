declare const process: { env?: Record<string, string | undefined> } | undefined;
declare const Netlify: { env?: { get?: (key: string) => string | undefined } } | undefined;

type SupportedNotificationType =
  | 'book_request'
  | 'book_donation'
  | 'other_donation'
  | 'educational_assistance'
  | 'volunteer_join'
  | 'extracurricular_share'
  | 'support_feedback'
  | 'support_aid';
type PreferredContactMethod = 'phone' | 'whatsapp' | 'email' | 'other';

interface NotifyRequestBody {
  submissionId?: unknown;
  type?: unknown;
  title?: unknown;
  description?: unknown;
  classLevelOrCategory?: unknown;
  subjectOrItem?: unknown;
  quantityLabel?: unknown;
  districtOrArea?: unknown;
  contactName?: unknown;
  phone?: unknown;
  email?: unknown;
  address?: unknown;
  preferredContactMethod?: unknown;
  submitterType?: unknown;
  createdAt?: unknown;
  organizer?: unknown;
  activityDate?: unknown;
  format?: unknown;
  roleOrPosition?: unknown;
  awardOrAchievement?: unknown;
  evidenceUrl?: unknown;
  sourceForm?: unknown;
  honeypot?: unknown;
}

const MAX_BODY_BYTES = 16 * 1024;
const PROVIDER_TIMEOUT_MS = 10_000;
const SUBMISSION_ID_REGEX = /^(sub|act|sup|frm)_[a-zA-Z0-9_-]{4,64}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUPPORTED_TYPES = new Set<SupportedNotificationType>([
  'book_request',
  'book_donation',
  'other_donation',
  'educational_assistance',
  'volunteer_join',
  'extracurricular_share',
  'support_feedback',
  'support_aid',
]);
const COMMUNITY_CONTACT_REQUIRED_TYPES = new Set<SupportedNotificationType>([
  'book_request',
  'book_donation',
  'other_donation',
  'educational_assistance',
  'volunteer_join',
]);
const CONTACT_METHODS = new Set<PreferredContactMethod>(['phone', 'whatsapp', 'email', 'other']);

// In-memory warm-container deduplication cache (bounded to 500 IDs)
const sentSubmissionIds = new Set<string>();

function getEnv(name: string): string {
  try {
    const netlifyVal =
      typeof Netlify !== 'undefined' && typeof Netlify?.env?.get === 'function'
        ? Netlify.env.get(name)
        : undefined;
    if (typeof netlifyVal === 'string' && netlifyVal.trim()) {
      return netlifyVal.trim();
    }
  } catch {
    // Ignore if Netlify global is unavailable
  }
  try {
    return (typeof process !== 'undefined' && process?.env ? process.env[name] : undefined)?.trim() || '';
  } catch {
    return '';
  }
}

function getCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin') || '';
  const isAllowedOrigin =
    origin === 'https://studyosbd.netlify.app' ||
    /^https:\/\/[a-zA-Z0-9-]+\.netlify\.app$/.test(origin) ||
    /^https:\/\/[a-zA-Z0-9-]+\.[a-z0-9-]+\.run\.app$/.test(origin) ||
    /^https:\/\/[a-zA-Z0-9-]+\.aistudio\.google\.com$/.test(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

  if (!isAllowedOrigin) {
    return {};
  }

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function jsonResponse(
  request: Request,
  status: number,
  payload: Record<string, unknown>
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...getCorsHeaders(request),
    },
  });
}

function cleanSingleLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function cleanMultiLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSubmissionTime(isoRaw: string): string {
  const date = isoRaw ? new Date(isoRaw) : new Date();
  if (Number.isNaN(date.getTime())) {
    return isoRaw || new Date().toISOString();
  }
  try {
    const dhaka = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(date);
    return `${dhaka} (Asia/Dhaka) | ${date.toISOString()}`;
  } catch {
    return date.toISOString();
  }
}

function getTypeDisplay(type: SupportedNotificationType): { subject: string; label: string } {
  if (type === 'book_request') {
    return {
      subject: '[StudyOS] New Book Request',
      label: 'Book Request (book_request)',
    };
  }
  if (type === 'book_donation') {
    return {
      subject: '[StudyOS] New Donation Request',
      label: 'Book Donation (book_donation)',
    };
  }
  if (type === 'other_donation') {
    return {
      subject: '[StudyOS] New Donation Request',
      label: 'Other Donation (other_donation)',
    };
  }
  if (type === 'educational_assistance') {
    return {
      subject: '[StudyOS] New Educational Aid Request',
      label: 'Educational Assistance (educational_assistance)',
    };
  }
  if (type === 'volunteer_join') {
    return {
      subject: '[StudyOS] New Volunteer Request',
      label: 'Volunteer Join (volunteer_join)',
    };
  }
  if (type === 'extracurricular_share') {
    return {
      subject: '[StudyOS] New Extracurricular Share Submission',
      label: 'Extracurricular Showcase Share (extracurricular_share)',
    };
  }
  if (type === 'support_aid') {
    return {
      subject: '[StudyOS] New Support / Aid Request',
      label: 'Support & Aid Form (support_aid)',
    };
  }
  return {
    subject: '[StudyOS] New Feedback / Problem Report',
    label: 'Idea / Problem Report (support_feedback)',
  };
}

function rememberSentId(id: string): void {
  if (sentSubmissionIds.size >= 500) {
    const oldest = sentSubmissionIds.values().next().value;
    if (oldest) sentSubmissionIds.delete(oldest);
  }
  sentSubmissionIds.add(id);
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: getCorsHeaders(request) });
  }
  if (request.method !== 'POST') {
    return jsonResponse(request, 405, {
      ok: false,
      errorCode: 'METHOD_NOT_ALLOWED',
      error: 'Method not allowed.',
    });
  }

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(request, 415, {
      ok: false,
      errorCode: 'UNSUPPORTED_MEDIA_TYPE',
      error: 'Content-Type must be application/json.',
    });
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return jsonResponse(request, 400, {
      ok: false,
      errorCode: 'INVALID_BODY',
      error: 'Unable to read request body.',
    });
  }

  if (!rawText || new TextEncoder().encode(rawText).length > MAX_BODY_BYTES) {
    return jsonResponse(request, 413, {
      ok: false,
      errorCode: 'PAYLOAD_TOO_LARGE',
      error: 'Request payload is too large.',
    });
  }

  let parsed: NotifyRequestBody;
  try {
    const rawJson: unknown = JSON.parse(rawText);
    if (!rawJson || typeof rawJson !== 'object' || Array.isArray(rawJson)) {
      return jsonResponse(request, 400, {
        ok: false,
        errorCode: 'INVALID_JSON',
        error: 'JSON body must be an object.',
      });
    }
    parsed = rawJson as NotifyRequestBody;
  } catch {
    return jsonResponse(request, 400, {
      ok: false,
      errorCode: 'INVALID_JSON',
      error: 'Malformed JSON body.',
    });
  }

  if (typeof parsed.honeypot === 'string' && parsed.honeypot.trim().length > 0) {
    return jsonResponse(request, 400, {
      ok: false,
      errorCode: 'SPAM_REJECTED',
      error: 'Invalid submission.',
    });
  }

  const submissionId = cleanSingleLine(parsed.submissionId, 80);
  if (!SUBMISSION_ID_REGEX.test(submissionId)) {
    return jsonResponse(request, 400, {
      ok: false,
      errorCode: 'INVALID_SUBMISSION_ID',
      error: 'Invalid or missing submissionId.',
    });
  }

  const rawType = cleanSingleLine(parsed.type, 40) as SupportedNotificationType;
  if (!SUPPORTED_TYPES.has(rawType)) {
    return jsonResponse(request, 400, {
      ok: false,
      errorCode: 'UNSUPPORTED_TYPE',
      error: 'Unsupported submission type.',
    });
  }

  const title = cleanSingleLine(parsed.title, 140);
  const rawDescription = cleanMultiLine(parsed.description, 1500);
  const rawContactName = cleanSingleLine(parsed.contactName, 100);
  const requiresStrictCommunityContact = COMMUNITY_CONTACT_REQUIRED_TYPES.has(rawType);
  const contactName = rawContactName || (requiresStrictCommunityContact ? '' : 'Student');
  const description = rawDescription || (!requiresStrictCommunityContact ? title : '');

  if (
    title.length < 2 ||
    (requiresStrictCommunityContact && (description.length < 5 || contactName.length < 2)) ||
    (!requiresStrictCommunityContact && description.length < 2)
  ) {
    return jsonResponse(request, 400, {
      ok: false,
      errorCode: 'VALIDATION_FAILED',
      error: requiresStrictCommunityContact
        ? 'Title, description, and student contact name are required.'
        : 'Title and details are required.',
    });
  }

  const classLevelOrCategory = cleanSingleLine(parsed.classLevelOrCategory, 80);
  const subjectOrItem = cleanSingleLine(parsed.subjectOrItem, 120);
  const quantityLabel = cleanSingleLine(parsed.quantityLabel, 60);
  const districtOrArea = cleanSingleLine(parsed.districtOrArea, 100);
  const phone = cleanSingleLine(parsed.phone, 40);
  const email = cleanSingleLine(parsed.email, 120);
  const address = cleanSingleLine(parsed.address, 240);
  const organizer = cleanSingleLine(parsed.organizer, 120);
  const activityDate = cleanSingleLine(parsed.activityDate, 40);
  const format = cleanSingleLine(parsed.format, 40);
  const roleOrPosition = cleanSingleLine(parsed.roleOrPosition, 120);
  const awardOrAchievement = cleanSingleLine(parsed.awardOrAchievement, 160);
  const evidenceUrl = cleanSingleLine(parsed.evidenceUrl, 300);
  const sourceForm = cleanSingleLine(parsed.sourceForm, 80);
  const rawMethod = cleanSingleLine(parsed.preferredContactMethod, 20) as PreferredContactMethod;
  const preferredContactMethod: PreferredContactMethod = CONTACT_METHODS.has(rawMethod)
    ? rawMethod
    : email && !phone
    ? 'email'
    : 'phone';
  const submitterType = parsed.submitterType === 'authenticated' ? 'authenticated' : 'guest';
  const createdAt = cleanSingleLine(parsed.createdAt, 40);

  if (requiresStrictCommunityContact && !phone && !email && !address) {
    return jsonResponse(request, 400, {
      ok: false,
      errorCode: 'MISSING_CONTACT_CHANNEL',
      error: 'At least one contact detail (phone, email, or address) is required.',
    });
  }

  if (sentSubmissionIds.has(submissionId)) {
    return jsonResponse(request, 200, {
      ok: true,
      id: submissionId,
      deduplicated: true,
      providerMessageId: 'already-sent',
    });
  }

  const resendApiKey = getEnv('RESEND_API_KEY');
  if (!resendApiKey) {
    return jsonResponse(request, 503, {
      ok: false,
      errorCode: 'EMAIL_NOT_CONFIGURED',
      error: 'Server email provider (RESEND_API_KEY) is not configured in Netlify environment variables.',
    });
  }

  const configuredTo = getEnv('NOTIFICATION_TO_EMAIL');
  const toEmail = configuredTo && EMAIL_REGEX.test(configuredTo) ? configuredTo : 'studyosbd@gmail.com';
  const fromEmail = cleanSingleLine(getEnv('EMAIL_FROM'), 150) || 'StudyOS <onboarding@resend.dev>';

  const { subject, label } = getTypeDisplay(rawType);
  const formattedTime = formatSubmissionTime(createdAt);

  const safeClass = classLevelOrCategory || 'Not provided';
  const safeSubject = subjectOrItem || 'Not provided';
  const safeQty = quantityLabel || 'Not provided';
  const safeArea = districtOrArea || 'Not provided';
  const safePhone = phone || 'Not provided';
  const safeEmail = email || 'Not provided';
  const safeAddress = address || 'Not provided';

  const extraLines: string[] = [];
  const extraHtmlRows: string[] = [];
  const addExtra = (fieldLabel: string, val: string) => {
    if (!val) return;
    extraLines.push(`${fieldLabel.padEnd(16, ' ')}: ${val}`);
    extraHtmlRows.push(
      `<tr><td style="padding: 8px 12px; color: #94a3b8;">${escapeHtml(fieldLabel)}</td><td style="padding: 8px 12px;">${escapeHtml(val)}</td></tr>`
    );
  };
  addExtra('Source Form', sourceForm);
  addExtra('Organizer', organizer);
  addExtra('Activity Date', activityDate);
  addExtra('Format', format);
  addExtra('Role / Position', roleOrPosition);
  addExtra('Award', awardOrAchievement);
  addExtra('Evidence URL', evidenceUrl);

  const textBody = [
    `${subject}`,
    '========================================',
    `Submission Type : ${label}`,
    `Submission ID   : ${submissionId}`,
    `Submission Time : ${formattedTime}`,
    `Account Type    : ${submitterType}`,
    '',
    '--- Student & Form Details ---',
    `Student Name    : ${contactName}`,
    `Class / Category: ${safeClass}`,
    `Title           : ${title}`,
    `Book / Item     : ${safeSubject}`,
    `Quantity        : ${safeQty}`,
    `District / Area : ${safeArea}`,
    ...extraLines,
    '',
    'Details:',
    description,
    '',
    '--- Contact Information ---',
    `Preferred       : ${preferredContactMethod}`,
    `Phone / WA      : ${safePhone}`,
    `Email           : ${safeEmail}`,
    `Address         : ${safeAddress}`,
    '========================================',
    'Delivered directly to studyosbd@gmail.com (StudyOS Admin Inbox).',
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 640px; margin: 0 auto; padding: 20px; background: #0f172a; color: #e2e8f0; border-radius: 12px;">
      <h2 style="margin: 0 0 8px 0; color: #38bdf8; font-size: 18px;">${escapeHtml(subject)}</h2>
      <p style="margin: 0 0 16px 0; font-size: 12px; color: #94a3b8;">
        <strong>Type:</strong> ${escapeHtml(label)} &bull;
        <strong>ID:</strong> ${escapeHtml(submissionId)}
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px; background: #1e293b; border-radius: 8px; overflow: hidden;">
        <tr><td style="padding: 8px 12px; color: #94a3b8; width: 150px;">Student Name</td><td style="padding: 8px 12px; color: #fff; font-weight: 600;">${escapeHtml(contactName)}</td></tr>
        <tr><td style="padding: 8px 12px; color: #94a3b8;">Class / Category</td><td style="padding: 8px 12px;">${escapeHtml(safeClass)}</td></tr>
        <tr><td style="padding: 8px 12px; color: #94a3b8;">Title</td><td style="padding: 8px 12px; font-weight: 600;">${escapeHtml(title)}</td></tr>
        <tr><td style="padding: 8px 12px; color: #94a3b8;">Book / Item</td><td style="padding: 8px 12px;">${escapeHtml(safeSubject)}</td></tr>
        <tr><td style="padding: 8px 12px; color: #94a3b8;">Quantity</td><td style="padding: 8px 12px;">${escapeHtml(safeQty)}</td></tr>
        <tr><td style="padding: 8px 12px; color: #94a3b8;">District / Area</td><td style="padding: 8px 12px;">${escapeHtml(safeArea)}</td></tr>
        ${extraHtmlRows.join('\n        ')}
        <tr><td style="padding: 8px 12px; color: #94a3b8;">Submitted At</td><td style="padding: 8px 12px;">${escapeHtml(formattedTime)}</td></tr>
      </table>
      <div style="margin-top: 14px; padding: 12px; background: #1e293b; border-radius: 8px;">
        <div style="font-size: 12px; color: #94a3b8; margin-bottom: 6px; font-weight: 600;">Form Details</div>
        <div style="font-size: 13px; white-space: pre-wrap; color: #f8fafc;">${escapeHtml(description)}</div>
      </div>
      <div style="margin-top: 14px; padding: 12px; background: #1e293b; border-radius: 8px;">
        <div style="font-size: 12px; color: #fbbf24; margin-bottom: 6px; font-weight: 600;">Contact Information (Private)</div>
        <div style="font-size: 13px; line-height: 1.5;">
          <div><strong>Preferred Method:</strong> ${escapeHtml(preferredContactMethod)}</div>
          <div><strong>Phone / WhatsApp:</strong> ${escapeHtml(safePhone)}</div>
          <div><strong>Email:</strong> ${escapeHtml(safeEmail)}</div>
          <div><strong>Address:</strong> ${escapeHtml(safeAddress)}</div>
          <div><strong>Account Type:</strong> ${escapeHtml(submitterType)}</div>
        </div>
      </div>
    </div>
  `.trim();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

  try {
    const providerRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `studyos-${submissionId}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    const providerJson = (await providerRes.json().catch(() => null)) as {
      id?: unknown;
      message?: unknown;
      name?: unknown;
    } | null;

    if (!providerRes.ok || !providerJson || typeof providerJson.id !== 'string' || !providerJson.id) {
      const providerMsg =
        typeof providerJson?.message === 'string' && providerJson.message
          ? providerJson.message
          : `Email provider returned HTTP ${providerRes.status}`;
      console.error('[StudyOS] Email delivery failed:', providerRes.status, providerMsg);
      return jsonResponse(request, 502, {
        ok: false,
        errorCode: 'EMAIL_PROVIDER_ERROR',
        error: providerMsg,
      });
    }

    rememberSentId(submissionId);
    return jsonResponse(request, 200, {
      ok: true,
      id: submissionId,
      providerMessageId: providerJson.id,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const message = isAbort ? 'Email provider request timed out.' : 'Unable to reach email provider.';
    console.error('[StudyOS] Email delivery exception:', isAbort ? 'timeout' : 'network_error');
    return jsonResponse(request, 504, {
      ok: false,
      errorCode: isAbort ? 'EMAIL_TIMEOUT' : 'EMAIL_NETWORK_ERROR',
      error: message,
    });
  } finally {
    clearTimeout(timeout);
  }
}
