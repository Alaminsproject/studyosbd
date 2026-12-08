import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Code2,
  Compass,
  Copy,
  ExternalLink,
  Facebook,
  HeartHandshake,
  Info,
  Layers,
  MessageCircle,
  Sparkles,
  User,
  Youtube,
} from 'lucide-react';
import {
  PROJECT_CONTACT_URL,
  PROJECT_FACEBOOK_HANDLE,
  PROJECT_WHATSAPP_HANDLE,
  PROJECT_YOUTUBE_HANDLE,
  PROJECT_YOUTUBE_URL,
} from '@/constants';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';

export const SettingsView = () => {
  const { tr } = useLanguage();
  const [avatarError, setAvatarError] = useState(false);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  const handleCopyWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(PROJECT_WHATSAPP_HANDLE);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
    setCopiedWhatsapp(true);
    window.setTimeout(() => setCopiedWhatsapp(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-24 px-1"
    >
      <ViewHeader title={tr.developer.headerTitle} icon={Code2} />

      {/* Developer Profile Card (Opens directly on Dev tab) */}
      <GlassCard className="text-center py-7 px-5 relative overflow-hidden border-white/10">
        <div className="w-24 h-24 rounded-[1.5rem] bg-gradient-to-br from-cyan-400 to-purple-500 p-[2px] mx-auto mb-4 shadow-lg">
          <div className="w-full h-full rounded-[1.4rem] bg-slate-900 overflow-hidden flex items-center justify-center">
            {avatarError ? (
              <div className="flex flex-col items-center justify-center gap-1 text-cyan-300">
                <User className="w-8 h-8 opacity-90" />
                <span className="text-[10px] font-black tracking-wider">AM</span>
              </div>
            ) : (
              <img
                src="/developer.jpg"
                alt={tr.developer.name}
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover object-top"
              />
            )}
          </div>
        </div>

        <h3 className="font-black text-xl tracking-tight text-white">{tr.developer.name}</h3>
        <p className="text-[11px] text-cyan-400 font-black tracking-wide mt-1">{tr.developer.role}</p>
        <p className="text-xs text-gray-300 mt-3 leading-relaxed max-w-sm mx-auto">{tr.developer.tagline}</p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <a
            href={PROJECT_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 px-3 bg-[#1877F2]/10 border border-[#1877F2]/25 rounded-2xl text-[#4ea1ff] font-black tracking-wide text-[11px] hover:bg-[#1877F2]/15 transition-colors min-h-[44px]"
          >
            <Facebook className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {tr.developer.facebookBtn} · {PROJECT_FACEBOOK_HANDLE}
            </span>
            <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
          </a>

          <button
            type="button"
            onClick={handleCopyWhatsapp}
            className="flex items-center justify-center gap-2 w-full py-3 px-3 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl text-emerald-300 font-black tracking-wide text-[11px] hover:bg-emerald-500/15 transition-colors min-h-[44px]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {copiedWhatsapp
                ? tr.developer.copiedIdBadge
                : `${tr.developer.whatsappBtn} · ${PROJECT_WHATSAPP_HANDLE}`}
            </span>
            {copiedWhatsapp ? (
              <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            ) : (
              <Copy className="w-3 h-3 opacity-60 shrink-0" />
            )}
          </button>

          <a
            href={PROJECT_YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 px-3 bg-red-500/10 border border-red-500/25 rounded-2xl text-red-300 font-black tracking-wide text-[11px] hover:bg-red-500/15 transition-colors min-h-[44px]"
          >
            <Youtube className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {tr.developer.youtubeBtn} {PROJECT_YOUTUBE_HANDLE}
            </span>
            <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
          </a>
        </div>
      </GlassCard>

      {/* Project Description */}
      <GlassCard className="p-4 border-white/10 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 glass rounded-xl text-cyan-400 shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-black tracking-wide text-white">{tr.developer.projectDescTitle}</h4>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed">{tr.developer.projectDescBody}</p>
      </GlassCard>

      {/* Biography */}
      <GlassCard className="p-4 border-white/10 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 glass rounded-xl text-cyan-400 shrink-0">
            <User className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-black tracking-wide text-white">{tr.developer.bioTitle}</h4>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed">{tr.developer.bioBody}</p>
      </GlassCard>

      {/* Story, Why StudyOS Was Created, Mission & Vision */}
      <div className="space-y-3.5">
        <GlassCard className="p-4 border-white/10 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 glass rounded-xl text-purple-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black tracking-wide text-white">{tr.developer.storyTitle}</h4>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">{tr.developer.storyBody}</p>
        </GlassCard>

        <GlassCard className="p-4 border-white/10 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 glass rounded-xl text-emerald-400 shrink-0">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black tracking-wide text-white">{tr.developer.missionTitle}</h4>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">{tr.developer.missionBody}</p>
        </GlassCard>

        <GlassCard className="p-4 border-white/10 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 glass rounded-xl text-amber-400 shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black tracking-wide text-white">{tr.developer.visionTitle}</h4>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">{tr.developer.visionBody}</p>
        </GlassCard>
      </div>

      {/* Project Information & Official Links */}
      <GlassCard className="p-4 border-white/10 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 glass rounded-xl text-sky-400 shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black tracking-wide text-white">{tr.developer.projectInfoTitle}</h4>
            <p className="text-[10px] text-gray-400">{tr.developer.projectInfoSub}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
          <div className="glass rounded-xl p-3 space-y-0.5">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.developer.appLabel}</span>
            <span className="font-bold text-white">{tr.developer.appValue}</span>
          </div>
          <div className="glass rounded-xl p-3 space-y-0.5">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.developer.categoryLabel}</span>
            <span className="font-bold text-white">{tr.developer.categoryValue}</span>
          </div>
          <div className="glass rounded-xl p-3 space-y-0.5">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.developer.founderLabel}</span>
            <span className="font-bold text-white">{tr.developer.name}</span>
          </div>
          <div className="glass rounded-xl p-3 space-y-0.5">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.developer.accessModeLabel}</span>
            <span className="font-bold text-white">{tr.developer.accessModeValue}</span>
          </div>
          <div className="glass rounded-xl p-3 space-y-0.5">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.developer.techLabel}</span>
            <span className="font-bold text-white">{tr.developer.techValue}</span>
          </div>
          <div className="glass rounded-xl p-3 space-y-1">
            <span className="text-[10px] font-bold text-gray-400 block">{tr.developer.publicContactLabel}</span>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={PROJECT_CONTACT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#4ea1ff] inline-flex items-center gap-1 hover:underline"
              >
                {tr.developer.facebookLink} ({PROJECT_FACEBOOK_HANDLE}) <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={handleCopyWhatsapp}
                className="font-bold text-emerald-300 inline-flex items-center gap-1 hover:underline"
              >
                {tr.developer.whatsappLink} ({PROJECT_WHATSAPP_HANDLE})
                {copiedWhatsapp ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </button>
              <a
                href={PROJECT_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-red-300 inline-flex items-center gap-1 hover:underline"
              >
                {tr.developer.youtubeLink} ({PROJECT_YOUTUBE_HANDLE}) <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 pt-1 text-[11px] text-gray-400 leading-relaxed">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>
            {tr.developer.statsRedirectNotice} <strong className="text-gray-200">{tr.developer.statsTabName}</strong>
          </span>
        </div>
      </GlassCard>
    </motion.div>
  );
};
