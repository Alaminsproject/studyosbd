import { ThemeConfig, ThemePreset, ThemePresetId } from './types';

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  ocean: {
    id: 'ocean',
    primaryColor: '#22d3ee',
    accentColor: '#3b82f6',
    darkBg: '#030712',
    lightBg: '#f0f7ff',
  },
  forest: {
    id: 'forest',
    primaryColor: '#10b981',
    accentColor: '#14b8a6',
    darkBg: '#03110c',
    lightBg: '#f0fdf7',
  },
  royal: {
    id: 'royal',
    primaryColor: '#8b5cf6',
    accentColor: '#6366f1',
    darkBg: '#090516',
    lightBg: '#f5f3ff',
  },
  sunset: {
    id: 'sunset',
    primaryColor: '#f97316',
    accentColor: '#f59e0b',
    darkBg: '#120804',
    lightBg: '#fff7ed',
  },
  rose: {
    id: 'rose',
    primaryColor: '#ec4899',
    accentColor: '#f43f5e',
    darkBg: '#13050c',
    lightBg: '#fff1f2',
  },
  midnight: {
    id: 'midnight',
    primaryColor: '#38bdf8',
    accentColor: '#94a3b8',
    darkBg: '#020617',
    lightBg: '#f8fafc',
  },
};

export const THEME_PRESET_LIST: ThemePreset[] = [
  THEME_PRESETS.ocean,
  THEME_PRESETS.forest,
  THEME_PRESETS.royal,
  THEME_PRESETS.sunset,
  THEME_PRESETS.rose,
  THEME_PRESETS.midnight,
];

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  presetId: 'ocean',
  appearance: 'light',
  primaryColor: THEME_PRESETS.ocean.primaryColor,
  accentColor: THEME_PRESETS.ocean.accentColor,
};

export const QUICK_COLOR_SWATCHES = [
  '#22d3ee',
  '#10b981',
  '#8b5cf6',
  '#f97316',
  '#ec4899',
  '#38bdf8',
  '#eab308',
  '#14b8a6',
];

export function normalizeHexColor(hex: string, fallback: string): string {
  const clean = hex.trim();
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : fallback;
}

export function hexToRgbString(hex: string): string {
  const clean = normalizeHexColor(hex, '#22d3ee').slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}
