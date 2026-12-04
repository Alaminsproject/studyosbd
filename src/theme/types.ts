export type ThemePresetId =
  | 'ocean'
  | 'forest'
  | 'royal'
  | 'sunset'
  | 'rose'
  | 'midnight';

export type AppearanceMode = 'light' | 'dark' | 'system';

export interface ThemePreset {
  id: ThemePresetId;
  primaryColor: string;
  accentColor: string;
  darkBg: string;
  lightBg: string;
}

export interface ThemeConfig {
  presetId: ThemePresetId;
  appearance: AppearanceMode;
  primaryColor: string;
  accentColor: string;
}

export const THEME_STORAGE_KEY = 'studyos_theme_v1';
