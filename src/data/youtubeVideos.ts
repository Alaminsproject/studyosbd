import { PROJECT_YOUTUBE_HANDLE, PROJECT_YOUTUBE_URL } from '@/constants';

export interface CuratedYouTubeVideo {
  url: string;
  title: string;
  description: string;
  category: string;
  thumbnailUrl?: string;
}

export const YOUTUBE_CHANNEL_INFO = {
  handle: PROJECT_YOUTUBE_HANDLE,
  channelUrl: PROJECT_YOUTUBE_URL,
  title: 'StudyOS Creator Channel',
  subtitle: 'Study tips, exam focus strategies, and student guidance on YouTube.',
};

/**
 * Manually curated educational videos from @bedeftup.
 * Add verified video entries here (url, title, description, category).
 * Keep empty until real video URLs and details are explicitly configured.
 */
export const CURATED_YOUTUBE_VIDEOS: CuratedYouTubeVideo[] = [];

export function extractYouTubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const segments = parsed.pathname.split('/').filter(Boolean);
      if ((segments[0] === 'embed' || segments[0] === 'shorts') && segments[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(segments[1]) ? segments[1] : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
}

export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
