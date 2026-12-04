export type Language = 'bn' | 'en';

export const LANGUAGE_STORAGE_KEY = 'studyos_lang_v1';

export function resolveInitialLanguage(storage?: Pick<Storage, 'getItem'>): Language {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return 'bn';

    const savedLang = store.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLang === 'bn' || savedLang === 'en') {
      return savedLang;
    }

    return 'bn';
  } catch {
    return 'bn';
  }
}
