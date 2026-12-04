import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/lib/utils';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'card' }> = ({
  variant = 'card',
}) => {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const { tr } = useLanguage();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'compact') return null;
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold text-emerald-300">
        <img src="/logo.png" alt="StudyOS" className="w-8 h-8 rounded-xl object-contain shrink-0 shadow-md border border-white/10 bg-black/40 p-0.5" />
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{tr.pwa.installedBadge}</span>
      </div>
    );
  }

  if (!isInstallable && !isIOS) {
    if (variant === 'compact') return null;
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3 text-[11px] text-gray-300 flex items-center gap-3">
        <img src="/logo.png" alt="StudyOS" className="w-9 h-9 rounded-xl object-contain shrink-0 shadow-md border border-white/10 bg-black/40 p-0.5" />
        <div className="flex items-center gap-2 min-w-0">
          <Smartphone className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{tr.pwa.browserMenuHint}</span>
        </div>
      </div>
    );
  }

  const handleClick = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    await promptInstall();
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-[11px] font-bold text-cyan-300 hover:bg-cyan-400/20 transition-colors"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{tr.pwa.installAction}</span>
        </button>
      ) : (
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="StudyOS" className="w-11 h-11 rounded-2xl object-contain shrink-0 shadow-md border border-white/15 bg-black/40 p-0.5" />
          <button
            type="button"
            onClick={handleClick}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-black transition-all min-h-[46px]',
              'neon-bg-cyan text-black shadow-[0_0_18px_rgba(34,211,238,0.22)] active:scale-[0.99]'
            )}
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{tr.pwa.installAppButton}</span>
          </button>
        </div>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr.pwa.iosTitle}
        >
          <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-slate-900 p-5 text-white shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img src="/logo.png" alt="StudyOS" className="w-8 h-8 rounded-xl object-contain shrink-0 shadow-md border border-white/10 bg-black/40 p-0.5" />
                <Share className="w-4 h-4 text-cyan-400 shrink-0" />
                <h3 className="text-sm font-black">{tr.pwa.iosTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label={tr.common.close}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2 text-xs text-gray-300 list-decimal list-inside leading-relaxed">
              <li>{tr.pwa.iosStep1}</li>
              <li>{tr.pwa.iosStep2}</li>
              <li>{tr.pwa.iosStep3}</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-bold hover:bg-white/15 transition-colors"
            >
              {tr.pwa.gotIt}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
