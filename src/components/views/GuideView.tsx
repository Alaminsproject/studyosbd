import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bookmark as BookmarkIcon,
  LayoutDashboard,
  Timer as TimerIcon,
  BookOpen,
  Flame as FlameIcon,
  Award,
  Settings,
  ChevronRight,
  Quote,
  HelpCircle,
  Youtube,
  ExternalLink,
  Play,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  CURATED_YOUTUBE_VIDEOS,
  CuratedYouTubeVideo,
  extractYouTubeVideoId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  YOUTUBE_CHANNEL_INFO,
} from '@/data/youtubeVideos';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';

const GUIDE_SECTION_ICONS: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard className="w-5 h-5 text-cyan-400" />,
  pomodoro: <TimerIcon className="w-5 h-5 text-red-400" />,
  'syllabus-tasks': <BookOpen className="w-5 h-5 text-purple-400" />,
  'quiz-zone': <HelpCircle className="w-5 h-5 text-cyan-300" />,
  gamification: <FlameIcon className="w-5 h-5 text-orange-400" />,
  extracurricular: <Award className="w-5 h-5 text-emerald-400" />,
  'navigation-settings': <Settings className="w-5 h-5 text-sky-400" />,
};

export const GuideView = ({ setActiveTab }: { setActiveTab: (t: string) => void }) => {
  const { tr, formatMsg } = useLanguage();
  const [expandedId, setExpandedId] = useState<string | null>('dashboard');
  const [selectedVideoCategory, setSelectedVideoCategory] = useState<string>('All');
  const [activeVideo, setActiveVideo] = useState<{
    video: CuratedYouTubeVideo;
    videoId: string;
  } | null>(null);

  const curatedEntries = useMemo(() => {
    return CURATED_YOUTUBE_VIDEOS.map(video => ({
      video,
      videoId: extractYouTubeVideoId(video.url),
    })).filter((item): item is { video: CuratedYouTubeVideo; videoId: string } => Boolean(item.videoId));
  }, []);

  const videoCategories = useMemo(() => {
    const cats = Array.from(new Set(curatedEntries.map(e => e.video.category)));
    return ['All', ...cats];
  }, [curatedEntries]);

  const filteredVideos = useMemo(() => {
    if (selectedVideoCategory === 'All') return curatedEntries;
    return curatedEntries.filter(e => e.video.category === selectedVideoCategory);
  }, [curatedEntries, selectedVideoCategory]);

  return (
    <div className="space-y-6 pb-32 px-1">
      <div className="relative mb-6 pt-4 px-2">
        <ViewHeader title={tr.guide.headerTitle} icon={BookmarkIcon} />
        <p className="text-[11px] text-gray-400 mt-1">{tr.guide.subtitle}</p>
      </div>

      {/* YouTube Videos Integration Section (@bedeftup) */}
      <section className="space-y-3">
        <GlassCard className="p-4 border-red-500/20 bg-gradient-to-br from-red-950/20 via-black/40 to-slate-900/40 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                <Youtube className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wide text-red-400">
                  {tr.guide.youtubeLabel} · {YOUTUBE_CHANNEL_INFO.handle}
                </p>
                <h3 className="text-base font-bold text-white leading-snug">{tr.guide.channelTitle}</h3>
                <p className="text-xs text-gray-300 mt-0.5 leading-relaxed">{tr.guide.channelSubtitle}</p>
              </div>
            </div>
          </div>

          <a
            href={YOUTUBE_CHANNEL_INFO.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-red-500/15 border border-red-500/30 rounded-2xl text-red-200 font-black tracking-wide text-xs hover:bg-red-500/25 transition-colors min-h-[44px]"
          >
            <Youtube className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {tr.guide.visitChannel} ({YOUTUBE_CHANNEL_INFO.handle})
            </span>
            <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
          </a>

          {curatedEntries.length > 0 ? (
            <div className="space-y-3 pt-2 border-t border-white/10">
              {videoCategories.length > 2 && (
                <div className="flex flex-wrap gap-1.5">
                  {videoCategories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedVideoCategory(cat)}
                      className={cn(
                        'px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors min-h-[36px]',
                        selectedVideoCategory === cat
                          ? 'bg-red-500/20 border-red-400/40 text-red-200'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                      )}
                    >
                      {cat === 'All' ? tr.guide.allCategory : cat}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3">
                {filteredVideos.map(({ video, videoId }) => {
                  const thumbSrc = video.thumbnailUrl || getYouTubeThumbnailUrl(videoId);
                  return (
                    <div key={videoId} className="glass rounded-2xl border-white/10 overflow-hidden">
                      <div className="relative aspect-video bg-slate-900 overflow-hidden">
                        <img
                          src={thumbSrc}
                          alt={video.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
                          <span className="text-[11px] font-bold text-gray-200">{video.category}</span>
                        </div>
                      </div>
                      <div className="p-3.5 space-y-2.5">
                        <div>
                          <h4 className="text-sm font-bold text-white leading-snug">{video.title}</h4>
                          <p className="text-xs text-gray-300 mt-1 leading-relaxed">{video.description}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveVideo({ video, videoId })}
                            className="flex-1 py-2.5 px-3 bg-red-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 min-h-[44px]"
                          >
                            <Play className="w-3.5 h-3.5" /> {tr.guide.playInApp}
                          </button>
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2.5 px-3 glass border border-white/15 rounded-xl text-xs font-bold text-gray-200 flex items-center justify-center gap-1.5 min-h-[44px]"
                          >
                            {tr.guide.youtubeLink} <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="pt-2 border-t border-white/10 text-xs text-gray-400 leading-relaxed">
              {formatMsg(tr.guide.curatedEmptyNote, { handle: YOUTUBE_CHANNEL_INFO.handle })}
            </div>
          )}
        </GlassCard>
      </section>

      {/* Embedded Video Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[105] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <GlassCard className="w-full max-w-md p-4 border-white/15 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-wide text-red-400">
                    {activeVideo.video.category} · {YOUTUBE_CHANNEL_INFO.handle}
                  </p>
                  <h4 className="text-sm font-bold text-white leading-snug">{activeVideo.video.title}</h4>
                </div>
                <button
                  type="button"
                  aria-label={tr.guide.closePlayerAria}
                  onClick={() => setActiveVideo(null)}
                  className="p-2 glass rounded-xl text-gray-300 hover:text-white shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/10">
                <iframe
                  src={getYouTubeEmbedUrl(activeVideo.videoId)}
                  title={activeVideo.video.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-gray-400">{tr.guide.offlineEmbedHint}</span>
                <a
                  href={activeVideo.video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-300 font-bold inline-flex items-center gap-1 hover:underline"
                >
                  {tr.guide.openOnYoutube} <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Guide Accordion */}
      <div className="space-y-3.5">
        {tr.guide.sections.map(section => (
          <GlassCard
            key={section.id}
            className={cn(
              'transition-all duration-300 group border-white/5 relative overflow-hidden',
              expandedId === section.id
                ? 'bg-white/10 border-cyan-400/30 ring-1 ring-cyan-400/10'
                : 'hover:bg-white/[0.05]'
            )}
            onClick={() => setExpandedId(expandedId === section.id ? null : section.id)}
          >
            <div className="flex items-center justify-between relative z-10 gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={cn(
                    'p-2.5 glass rounded-2xl transition-all duration-300 shrink-0',
                    expandedId === section.id ? 'scale-105 shadow-[0_0_20px_rgba(34,211,238,0.2)]' : ''
                  )}
                >
                  {GUIDE_SECTION_ICONS[section.id] ?? <BookOpen className="w-5 h-5 text-cyan-400" />}
                </div>
                <h3
                  className={cn(
                    'font-black text-sm tracking-tight transition-colors truncate',
                    expandedId === section.id ? 'text-cyan-400' : 'text-gray-200'
                  )}
                >
                  {section.title}
                </h3>
              </div>
              <motion.div animate={{ rotate: expandedId === section.id ? 90 : 0 }} className="p-1.5 shrink-0">
                <ChevronRight
                  className={cn('w-5 h-5 transition-colors', expandedId === section.id ? 'text-cyan-400' : 'text-gray-500')}
                />
              </motion.div>
            </div>

            <AnimatePresence>
              {expandedId === section.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden relative z-10"
                >
                  <div className="pt-5 space-y-4 border-t border-white/10 mt-4">
                    {section.items.map((item, idx) => (
                      <div key={idx} className="flex gap-3 items-start">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0" />
                        <p className="text-xs leading-relaxed text-gray-300">
                          <span className="font-black mr-1 block mb-0.5 text-[11px] text-cyan-400">{item.bold}</span>
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>
        ))}
      </div>

      <section className="mt-8 mb-8 px-1">
        <GlassCard
          noHover
          className="bg-gradient-to-br from-cyan-900/30 via-purple-900/30 to-black/60 border-cyan-400/20 text-center py-8 relative overflow-hidden"
        >
          <Quote className="w-8 h-8 text-cyan-400/30 mx-auto mb-3" />
          <h4 className="text-white font-black italic text-base px-4 mb-1">{tr.guide.quoteText}</h4>
          <p className="text-[10px] text-cyan-400 font-black tracking-[0.2em]">{tr.guide.quoteSub}</p>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="mt-6 px-7 py-3 neon-bg-cyan text-black font-black tracking-wide text-xs rounded-full shadow-[0_0_24px_rgba(34,211,238,0.35)]"
          >
            {tr.common.backToDashboard}
          </motion.button>
        </GlassCard>
      </section>
    </div>
  );
};
