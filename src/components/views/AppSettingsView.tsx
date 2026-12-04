import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Globe, Settings, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { TRANSLATIONS } from '@/i18n/translations';
import { Language } from '@/i18n/types';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';
import { ThemeStudio } from '@/components/ThemeStudio';
import { PWAInstallButton } from '@/components/PWAInstallButton';

export const AppSettingsView = ({ onBack }: { onBack: () => void }) => {
  const { language, setLanguage, tr } = useLanguage();
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSelectLanguage = (nextLang: Language) => {
    setLanguage(nextLang);
    setSavedNotice(TRANSLATIONS[nextLang].developer.languageSavedToast);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-24 px-1"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 glass rounded-xl text-xs font-bold text-gray-300 hover:text-white min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{tr.settings.backBtn}</span>
        </button>
      </div>

      <ViewHeader title={tr.settings.headerTitle} icon={Settings} />

      {/* Language Switcher */}
      <GlassCard className="p-4 border-cyan-400/25 bg-gradient-to-br from-cyan-950/20 to-black/40 space-y-3.5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 glass rounded-xl text-cyan-400 shrink-0">
            <Globe className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black tracking-tight text-white">{tr.developer.languageTitle}</h3>
            <p className="text-[11px] text-gray-300 mt-0.5 leading-relaxed">{tr.developer.languageSub}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5" role="group" aria-label={tr.developer.languageTitle}>
          <button
            type="button"
            onClick={() => handleSelectLanguage('bn')}
            aria-pressed={language === 'bn'}
            className={cn(
              'py-3 px-3 rounded-2xl text-xs font-black border transition-all min-h-[48px] flex items-center justify-center gap-2',
              language === 'bn'
                ? 'neon-bg-cyan text-black border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)]'
                : 'bg-white/5 border-white/15 text-gray-200 hover:bg-white/10'
            )}
          >
            <span>{tr.developer.bengaliOption}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectLanguage('en')}
            aria-pressed={language === 'en'}
            className={cn(
              'py-3 px-3 rounded-2xl text-xs font-black border transition-all min-h-[48px] flex items-center justify-center gap-2',
              language === 'en'
                ? 'neon-bg-cyan text-black border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)]'
                : 'bg-white/5 border-white/15 text-gray-200 hover:bg-white/10'
            )}
          >
            <span>{tr.developer.englishOption}</span>
          </button>
        </div>

        {savedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-3 py-2"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}
      </GlassCard>

      {/* Theme Studio (Light / Dark / System + 6 Presets + Custom Colors) */}
      <ThemeStudio />

      {/* Offline PWA Install Card */}
      <GlassCard className="p-4 border-white/10 space-y-3">
        <div className="space-y-0.5">
          <h3 className="text-xs font-black text-white">{tr.settings.pwaSectionTitle}</h3>
          <p className="text-[11px] text-gray-400">{tr.settings.pwaSectionSub}</p>
        </div>
        <PWAInstallButton variant="card" />
      </GlassCard>

      {/* Local Data & Privacy Info */}
      <GlassCard className="p-4 border-white/10 space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 glass rounded-xl text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-black text-white">{tr.analytics.offlinePrivacyTitle}</h4>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed">{tr.analytics.offlinePrivacyP1}</p>
        <p className="text-[11px] text-gray-400 leading-relaxed">{tr.settings.dataManageHint}</p>
      </GlassCard>
    </motion.div>
  );
};
