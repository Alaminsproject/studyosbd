import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_THEME_CONFIG,
  hexToRgbString,
  normalizeHexColor,
  THEME_PRESETS,
} from './themes';
import {
  AppearanceMode,
  THEME_STORAGE_KEY,
  ThemeConfig,
  ThemePresetId,
} from './types';

interface ThemeContextValue {
  config: ThemeConfig;
  resolvedAppearance: 'light' | 'dark';
  selectPreset: (presetId: ThemePresetId) => void;
  setAppearance: (appearance: AppearanceMode) => void;
  setPrimaryColor: (hex: string) => void;
  setAccentColor: (hex: string) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function loadStoredTheme(): ThemeConfig {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_THEME_CONFIG,
        appearance: 'light',
      };
    }
    const parsed = JSON.parse(raw) as Partial<ThemeConfig>;
    const presetId: ThemePresetId =
      parsed.presetId && parsed.presetId in THEME_PRESETS ? parsed.presetId : DEFAULT_THEME_CONFIG.presetId;
    const appearance: AppearanceMode =
      parsed.appearance === 'light' || parsed.appearance === 'dark' || parsed.appearance === 'system'
        ? parsed.appearance
        : 'light';
    return {
      presetId,
      appearance,
      primaryColor: normalizeHexColor(parsed.primaryColor ?? '', THEME_PRESETS[presetId].primaryColor),
      accentColor: normalizeHexColor(parsed.accentColor ?? '', THEME_PRESETS[presetId].accentColor),
    };
  } catch {
    return {
      ...DEFAULT_THEME_CONFIG,
      appearance: 'light',
    };
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<ThemeConfig>(() =>
    typeof window !== 'undefined' ? loadStoredTheme() : DEFAULT_THEME_CONFIG
  );

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedAppearance: 'light' | 'dark' = useMemo(() => {
    if (config.appearance === 'system') {
      return systemPrefersDark ? 'dark' : 'light';
    }
    return config.appearance;
  }, [config.appearance, systemPrefersDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }

    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const preset = THEME_PRESETS[config.presetId] ?? THEME_PRESETS.ocean;
    const bgHex = resolvedAppearance === 'light' ? preset.lightBg : preset.darkBg;

    root.setAttribute('data-theme', config.presetId);
    root.setAttribute('data-appearance', resolvedAppearance);
    root.style.setProperty('--theme-primary', config.primaryColor);
    root.style.setProperty('--theme-primary-rgb', hexToRgbString(config.primaryColor));
    root.style.setProperty('--theme-accent', config.accentColor);
    root.style.setProperty('--theme-accent-rgb', hexToRgbString(config.accentColor));
    root.style.setProperty('--app-bg', bgHex);
    root.style.colorScheme = resolvedAppearance;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', bgHex);
    }
  }, [config, resolvedAppearance]);

  const selectPreset = useCallback((presetId: ThemePresetId) => {
    const preset = THEME_PRESETS[presetId];
    setConfig(prev => ({
      ...prev,
      presetId,
      primaryColor: preset.primaryColor,
      accentColor: preset.accentColor,
      appearance: presetId === 'midnight' && prev.appearance === 'light' ? 'dark' : prev.appearance,
    }));
  }, []);

  const setAppearance = useCallback((appearance: AppearanceMode) => {
    setConfig(prev => ({ ...prev, appearance }));
  }, []);

  const setPrimaryColor = useCallback((hex: string) => {
    setConfig(prev => ({
      ...prev,
      primaryColor: normalizeHexColor(hex, prev.primaryColor),
    }));
  }, []);

  const setAccentColor = useCallback((hex: string) => {
    setConfig(prev => ({
      ...prev,
      accentColor: normalizeHexColor(hex, prev.accentColor),
    }));
  }, []);

  const resetTheme = useCallback(() => {
    setConfig(DEFAULT_THEME_CONFIG);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        config,
        resolvedAppearance,
        selectPreset,
        setAppearance,
        setPrimaryColor,
        setAccentColor,
        resetTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
