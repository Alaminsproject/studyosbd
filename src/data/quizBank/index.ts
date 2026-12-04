import { BATCH1_LEGACY } from './batch1_legacy';
import { BATCH2_LANGUAGE_GK } from './batch2_language_gk';
import { BATCH3_STEM } from './batch3_stem';
import { BATCH4_TECH_LOGIC } from './batch4_tech_logic';
import { BATCH5_SKILLS_VALUES } from './batch5_skills_values';
import { QUIZ_CATEGORIES, QUIZ_DIFFICULTIES } from '@/constants';
import { QuizCategory, QuizDifficulty, QuizQuestion } from '@/types';

export const QUIZ_BANK_VERSION = 2;

export const QUIZ_QUESTION_BANK: QuizQuestion[] = [
  ...BATCH1_LEGACY,
  ...BATCH2_LANGUAGE_GK,
  ...BATCH3_STEM,
  ...BATCH4_TECH_LOGIC,
  ...BATCH5_SKILLS_VALUES,
];

export const QUIZ_BANK_BY_ID: Record<string, QuizQuestion> = QUIZ_QUESTION_BANK.reduce(
  (acc, q) => {
    acc[q.id] = q;
    return acc;
  },
  {} as Record<string, QuizQuestion>
);

export const QUIZ_BANK_STATS = {
  total: QUIZ_QUESTION_BANK.length,
  categoriesCount: QUIZ_CATEGORIES.length,
  difficultiesCount: QUIZ_DIFFICULTIES.length,
  byCategory: QUIZ_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = QUIZ_QUESTION_BANK.filter(q => q.category === cat).length;
    return acc;
  }, {} as Record<QuizCategory, number>),
  byDifficulty: QUIZ_DIFFICULTIES.reduce((acc, diff) => {
    acc[diff] = QUIZ_QUESTION_BANK.filter(q => q.difficulty === diff).length;
    return acc;
  }, {} as Record<QuizDifficulty, number>),
};
