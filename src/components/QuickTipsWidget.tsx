import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Flame as FlameIcon,
  HelpCircle,
  LayoutDashboard,
  Lightbulb,
  Play,
  RefreshCw,
  Settings,
  Sparkles,
  Timer as TimerIcon,
  X,
  Youtube,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard } from '@/components/ui/GlassComponents';
import {
  CURATED_YOUTUBE_VIDEOS,
  CuratedYouTubeVideo,
  extractYouTubeVideoId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  YOUTUBE_CHANNEL_INFO,
} from '@/data/youtubeVideos';

export type QuickTipsTab = 'howToUse' | 'studyTips' | 'skills';

const GUIDE_SECTION_ICONS: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard className="w-4 h-4 text-cyan-400" />,
  pomodoro: <TimerIcon className="w-4 h-4 text-red-400" />,
  'syllabus-tasks': <BookOpen className="w-4 h-4 text-purple-400" />,
  'quiz-zone': <HelpCircle className="w-4 h-4 text-cyan-300" />,
  gamification: <FlameIcon className="w-4 h-4 text-orange-400" />,
  extracurricular: <Award className="w-4 h-4 text-emerald-400" />,
  'navigation-settings': <Settings className="w-4 h-4 text-sky-400" />,
};

export const QuickTipsHomeCard = ({
  onOpenDrawer,
}: {
  onOpenDrawer: (initialTab?: QuickTipsTab) => void;
}) => {
  const { tr } = useLanguage();
  const [tipIndex, setTipIndex] = useState(0);

  const combinedQuickTips = useMemo(() => {
    return [
      ...tr.quickTips.studyTips.map(t => ({ ...t, category: 'studyTips' as QuickTipsTab })),
      ...tr.quickTips.skillsTips.map(t => ({ ...t, category: 'skills' as QuickTipsTab })),
    ];
  }, [tr.quickTips.studyTips, tr.quickTips.skillsTips]);

  const activeTip = combinedQuickTips[tipIndex % combinedQuickTips.length];

  return (
    <GlassCard className="p-4 border-cyan-400/20 bg-gradient-to-br from-cyan-950/20 via-slate-900/40 to-purple-950/20 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 glass rounded-xl flex items-center justify-center text-amber-300 shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-black text-white truncate">{tr.quickTips.homeTitle}</h4>
            <p className="text-[10px] text-gray-400 truncate">{tr.quickTips.homeSub}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenDrawer(activeTip?.category ?? 'studyTips')}
          className="px-3 py-1.5 glass border border-cyan-400/30 rounded-xl text-[11px] font-bold text-cyan-300 hover:bg-cyan-400/10 shrink-0 min-h-[36px]"
        >
          {tr.quickTips.openAllBtn}
        </button>
      </div>

      {activeTip && (
        <div className="glass rounded-xl p-3 border-white/5 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-bold text-white leading-snug">{activeTip.title}</p>
            <button
              type="button"
              onClick={() => setTipIndex(i => (i + 1) % combinedQuickTips.length)}
              aria-label={tr.quickTips.nextTip}
              title={tr.quickTips.nextTip}
              className="p-1.5 text-gray-400 hover:text-cyan-300 rounded-lg transition-colors shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-gray-300 leading-relaxed">{activeTip.summary}</p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => onOpenDrawer('howToUse')}
          className="px-2 py-2 glass rounded-xl border border-white/10 text-[10px] font-bold text-gray-200 hover:border-cyan-400/40 hover:text-cyan-300 truncate min-h-[36px]"
        >
          {tr.quickTips.tabs.howToUse}
        </button>
        <button
          type="button"
          onClick={() => onOpenDrawer('studyTips')}
          className="px-2 py-2 glass rounded-xl border border-white/10 text-[10px] font-bold text-gray-200 hover:border-cyan-400/40 hover:text-cyan-300 truncate min-h-[36px]"
        >
          {tr.quickTips.tabs.studyTips}
        </button>
        <button
          type="button"
          onClick={() => onOpenDrawer('skills')}
          className="px-2 py-2 glass rounded-xl border border-white/10 text-[10px] font-bold text-gray-200 hover:border-cyan-400/40 hover:text-cyan-300 truncate min-h-[36px]"
        >
          {tr.quickTips.tabs.skills}
        </button>
      </div>
    </GlassCard>
  );
};

export const QuickTipsWidget = ({
  isOpen,
  activeCategory,
  onSetOpen,
  onSetCategory,
  hideFloatingButton,
}: {
  isOpen: boolean;
  activeCategory: QuickTipsTab;
  onSetOpen: (open: boolean) => void;
  onSetCategory: (tab: QuickTipsTab) => void;
  hideFloatingButton?: boolean;
}) => {
  const { tr, formatMsg } = useLanguage();
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>('dashboard');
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

  return (
    <>
      {/* Compact side widget: slim right-edge tab on mobile (zero overlap with form inputs/buttons) and pill in desktop margin */}
      {!isOpen && !hideFloatingButton && (
        <button
          type="button"
          onClick={() => onSetOpen(true)}
          aria-label={tr.quickTips.floatingAria}
          title={tr.quickTips.floatingAria}
          className="fixed right-0 bottom-28 sm:right-5 sm:bottom-24 z-30 flex items-center justify-center gap-1.5 w-8 sm:w-auto px-1.5 sm:px-3 py-2.5 rounded-l-2xl sm:rounded-2xl glass border border-r-0 sm:border-r border-amber-400/35 bg-slate-950/90 text-amber-300 shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:border-cyan-400/60 hover:text-cyan-300 active:scale-95 transition-all min-h-[44px]"
        >
          <Lightbulb className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline text-[11px] font-black tracking-wide">{tr.quickTips.floatingLabel}</span>
        </button>
      )}

      {/* Reorganized Tips & StudyOS Guide Drawer / Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[105] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-2 sm:p-4"
            onClick={() => onSetOpen(false)}
          >
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md max-h-[86vh] flex flex-col glass rounded-3xl border border-white/15 bg-slate-950/95 shadow-2xl overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="p-4 border-b border-white/10 flex items-start justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 glass rounded-xl text-amber-300 shrink-0">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-white truncate">{tr.quickTips.drawerTitle}</h3>
                    <p className="text-[10px] text-gray-400 truncate">{tr.quickTips.drawerSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSetOpen(false)}
                  aria-label={tr.common.close}
                  className="p-2 glass rounded-xl text-gray-300 hover:text-white min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 3 Organized Categories Tabs */}
              <div className="px-4 pt-3 pb-2 border-b border-white/10 shrink-0">
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'howToUse', label: tr.quickTips.tabs.howToUse },
                      { id: 'studyTips', label: tr.quickTips.tabs.studyTips },
                      { id: 'skills', label: tr.quickTips.tabs.skills },
                    ] as const
                  ).map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onSetCategory(tab.id)}
                      className={cn(
                        'py-2 px-2 rounded-xl text-[10px] sm:text-[11px] font-bold border transition-all min-h-[40px] leading-tight text-center',
                        activeCategory === tab.id
                          ? 'neon-bg-cyan text-black border-cyan-300'
                          : 'bg-white/5 border-white/10 text-gray-300 hover:text-white'
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="p-4 overflow-y-auto space-y-3 flex-1">
                {activeCategory === 'howToUse' && (
                  <>
                    {/* Reused Complete StudyOS Feature Guide */}
                    <div className="space-y-2.5">
                      {tr.guide.sections.map(section => (
                        <GlassCard
                          key={section.id}
                          className={cn(
                            'p-3.5 transition-all border-white/10',
                            expandedGuideId === section.id ? 'bg-white/10 border-cyan-400/35' : 'hover:bg-white/[0.04]'
                          )}
                          onClick={() => setExpandedGuideId(expandedGuideId === section.id ? null : section.id)}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="p-2 glass rounded-xl shrink-0">
                                {GUIDE_SECTION_ICONS[section.id] ?? <BookOpen className="w-4 h-4 text-cyan-400" />}
                              </div>
                              <h4 className="text-xs font-black text-white truncate">{section.title}</h4>
                            </div>
                            <ChevronRight
                              className={cn(
                                'w-4 h-4 text-gray-400 transition-transform shrink-0',
                                expandedGuideId === section.id ? 'rotate-90 text-cyan-400' : ''
                              )}
                            />
                          </div>
                          {expandedGuideId === section.id && (
                            <div className="mt-3 pt-3 border-t border-white/10 space-y-2.5">
                              {section.items.map((item, idx) => (
                                <div key={idx} className="flex gap-2 items-start">
                                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                                  <p className="text-[11px] leading-relaxed text-gray-300">
                                    <span className="font-bold text-cyan-300 block">{item.bold}</span>
                                    {item.text}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </GlassCard>
                      ))}
                    </div>

                    {/* Preserved @bedeftup YouTube Integration */}
                    <GlassCard className="p-3.5 border-red-500/20 bg-red-950/15 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                          <Youtube className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-red-400">
                            {tr.guide.youtubeLabel} · {YOUTUBE_CHANNEL_INFO.handle}
                          </p>
                          <h4 className="text-xs font-bold text-white">{tr.guide.channelTitle}</h4>
                          <p className="text-[11px] text-gray-300">{tr.guide.channelSubtitle}</p>
                        </div>
                      </div>
                      <a
                        href={YOUTUBE_CHANNEL_INFO.channelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2.5 px-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-200 font-bold text-xs min-h-[40px]"
                      >
                        <Youtube className="w-4 h-4 shrink-0" />
                        <span>
                          {tr.guide.visitChannel} ({YOUTUBE_CHANNEL_INFO.handle})
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      {curatedEntries.length > 0 ? (
                        <div className="space-y-2.5 pt-2 border-t border-white/10">
                          {curatedEntries.map(({ video, videoId }) => (
                            <div key={videoId} className="glass rounded-xl p-2.5 space-y-2">
                              <img
                                src={video.thumbnailUrl || getYouTubeThumbnailUrl(videoId)}
                                alt={video.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full aspect-video object-cover rounded-lg"
                              />
                              <p className="text-xs font-bold text-white">{video.title}</p>
                              <button
                                type="button"
                                onClick={() => setActiveVideo({ video, videoId })}
                                className="w-full py-2 px-3 bg-red-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 min-h-[38px]"
                              >
                                <Play className="w-3.5 h-3.5" /> {tr.guide.playInApp}
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-gray-400">
                          {formatMsg(tr.guide.curatedEmptyNote, { handle: YOUTUBE_CHANNEL_INFO.handle })}
                        </p>
                      )}
                    </GlassCard>
                  </>
                )}

                {activeCategory === 'studyTips' && (
                  <div className="space-y-3">
                    {tr.quickTips.studyTips.map(tip => (
                      <GlassCard key={tip.id} className="p-3.5 border-white/10 space-y-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                          <h4 className="text-xs font-black text-white">{tip.title}</h4>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-relaxed">{tip.summary}</p>
                        <ul className="space-y-1.5 pt-1 border-t border-white/10">
                          {tip.bullets.map((b, i) => (
                            <li key={i} className="text-[11px] text-gray-300 flex gap-2 items-start">
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </GlassCard>
                    ))}
                  </div>
                )}

                {activeCategory === 'skills' && (
                  <div className="space-y-3">
                    {tr.quickTips.skillsTips.map(tip => (
                      <GlassCard key={tip.id} className="p-3.5 border-white/10 space-y-2">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-purple-400 shrink-0" />
                          <h4 className="text-xs font-black text-white">{tip.title}</h4>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-relaxed">{tip.summary}</p>
                        <ul className="space-y-1.5 pt-1 border-t border-white/10">
                          {tip.bullets.map((b, i) => (
                            <li key={i} className="text-[11px] text-gray-300 flex gap-2 items-start">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </GlassCard>
                    ))}
                  </div>
                )}

                <div className="pt-2 pb-1 text-center">
                  <p className="text-xs font-bold italic text-cyan-300">{tr.guide.quoteText}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{tr.guide.quoteSub}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Embedded Video Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[115] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <GlassCard className="w-full max-w-md p-4 border-white/15 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-bold text-white leading-snug">{activeVideo.video.title}</h4>
                <button
                  type="button"
                  aria-label={tr.guide.closePlayerAria}
                  onClick={() => setActiveVideo(null)}
                  className="p-2 glass rounded-xl text-gray-300 hover:text-white shrink-0"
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
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
