import React from 'react';
import { Monitor, Moon, Palette, RotateCcw, Sun, Sparkles, Check } from 'lucide-react';
import { useTheme } from '@/theme/ThemeContext';
import { QUICK_COLOR_SWATCHES, THEME_PRESET_LIST } from '@/theme/themes';
import { AppearanceMode } from '@/theme/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { GlassCard } from '@/components/ui/GlassComponents';
import { cn } from '@/lib/utils';

export const ThemeStudio: React.FC = () => {
  const {
    config,
    resolvedAppearance,
    selectPreset,
    setAppearance,
    setPrimaryColor,
    setAccentColor,
    resetTheme,
  } = useTheme();
  const { tr } = useLanguage();

  const modes: { id: AppearanceMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'light', label: tr.theme.modes.light, icon: Sun },
    { id: 'dark', label: tr.theme.modes.dark, icon: Moon },
    { id: 'system', label: tr.theme.modes.system, icon: Monitor },
  ];

  return (
    <GlassCard className="p-4 border-white/10 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="p-2 glass rounded-xl shrink-0" style={{ color: config.primaryColor }}>
            <Palette className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-white">{tr.theme.title}</h3>
            <p className="text-[11px] text-gray-300 mt-0.5 leading-relaxed">{tr.theme.subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetTheme}
          className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-[10px] font-bold text-gray-300 hover:bg-white/10 shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{tr.theme.reset}</span>
        </button>
      </div>

      {/* Appearance Mode */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold text-gray-400 block">{tr.theme.appearanceLabel}</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label={tr.theme.appearanceLabel}>
          {modes.map(mode => {
            const Icon = mode.icon;
            const active = config.appearance === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setAppearance(mode.id)}
                aria-pressed={active}
                className={cn(
                  'flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-[11px] font-bold border transition-all min-h-[42px]',
                  active
                    ? 'neon-bg-cyan text-black border-transparent'
                    : 'bg-white/5 border-white/15 text-gray-300 hover:bg-white/10'
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preset Themes */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold text-gray-400 block">{tr.theme.presetsLabel}</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {THEME_PRESET_LIST.map(preset => {
            const isSelected = config.presetId === preset.id;
            const label = tr.theme.presets[preset.id] ?? preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset.id)}
                aria-pressed={isSelected}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-[11px] font-bold transition-all min-h-[44px]',
                  isSelected
                    ? 'border-cyan-400/60 bg-white/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-4 h-4 rounded-full shrink-0 border border-white/30"
                    style={{
                      background: `linear-gradient(135deg, ${preset.primaryColor}, ${preset.accentColor})`,
                    }}
                  />
                  <span className="truncate text-white">{label}</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-cyan-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Primary & Accent Color Pickers */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
          <div className="flex items-center justify-between gap-1">
            <label htmlFor="studyos-primary-color" className="text-[10px] font-bold text-gray-300">
              {tr.theme.primaryColorLabel}
            </label>
            <span className="text-[10px] font-mono text-gray-400 uppercase">{config.primaryColor}</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="studyos-primary-color"
              type="color"
              value={config.primaryColor}
              onChange={e => setPrimaryColor(e.target.value)}
              className="h-8 w-10 cursor-pointer rounded-lg border border-white/20 bg-transparent p-0.5"
            />
            <div className="flex flex-wrap gap-1">
              {QUICK_COLOR_SWATCHES.slice(0, 4).map(hex => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`${tr.theme.primaryColorLabel} ${hex}`}
                  onClick={() => setPrimaryColor(hex)}
                  className="w-4 h-4 rounded-full border border-white/25"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
          <div className="flex items-center justify-between gap-1">
            <label htmlFor="studyos-accent-color" className="text-[10px] font-bold text-gray-300">
              {tr.theme.accentColorLabel}
            </label>
            <span className="text-[10px] font-mono text-gray-400 uppercase">{config.accentColor}</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="studyos-accent-color"
              type="color"
              value={config.accentColor}
              onChange={e => setAccentColor(e.target.value)}
              className="h-8 w-10 cursor-pointer rounded-lg border border-white/20 bg-transparent p-0.5"
            />
            <div className="flex flex-wrap gap-1">
              {QUICK_COLOR_SWATCHES.slice(4, 8).map(hex => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`${tr.theme.accentColorLabel} ${hex}`}
                  onClick={() => setAccentColor(hex)}
                  className="w-4 h-4 rounded-full border border-white/25"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div
        className={cn(
          'rounded-2xl border p-3.5 space-y-2.5 transition-colors',
          resolvedAppearance === 'light'
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-slate-950/70 border-white/10 text-white'
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-black">
            <Sparkles className="w-3.5 h-3.5" style={{ color: config.primaryColor }} />
            <span>{tr.theme.livePreview}</span>
          </div>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-bold"
            style={{
              backgroundColor: `${config.primaryColor}24`,
              color: resolvedAppearance === 'light' ? '#0f172a' : config.primaryColor,
            }}
          >
            120 XP
          </span>
        </div>
        <div
          className={cn(
            'h-2 w-full rounded-full overflow-hidden',
            resolvedAppearance === 'light' ? 'bg-slate-200' : 'bg-white/10'
          )}
        >
          <div
            className="h-full rounded-full w-2/3"
            style={{
              background: `linear-gradient(90deg, ${config.primaryColor}, ${config.accentColor})`,
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <span className={resolvedAppearance === 'light' ? 'text-slate-600' : 'text-gray-400'}>
            {tr.theme.savedOfflineNote}
          </span>
          <span
            className="rounded-lg px-2.5 py-1 font-bold text-white"
            style={{
              background: `linear-gradient(135deg, ${config.primaryColor}, ${config.accentColor})`,
            }}
          >
            {tr.theme.sampleButton}
          </span>
        </div>
      </div>
    </GlassCard>
  );
};
