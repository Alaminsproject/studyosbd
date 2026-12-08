import {
  CharacterAccessoryId,
  CharacterBackgroundId,
  CharacterId,
  CharacterOutfitId,
  CharacterPose,
  CharacterState,
  UserState,
} from '@/types';
import { INITIAL_CHARACTER_STATE } from '@/constants';

export interface CharacterArchetype {
  id: CharacterId;
  defaultNameBn: string;
  defaultNameEn: string;
  titleBn: string;
  titleEn: string;
  taglineBn: string;
  taglineEn: string;
  primaryColor: string;
  secondaryColor: string;
}

export const CHARACTER_ARCHETYPES: CharacterArchetype[] = [
  {
    id: 'ayan',
    defaultNameBn: 'আয়ান',
    defaultNameEn: 'Ayan',
    titleBn: 'বিজ্ঞান ও অনুসন্ধান অভিযাত্রী',
    titleEn: 'Science & Curiosity Explorer',
    taglineBn: 'প্রতিটি অধ্যায়ে নতুন কিছু আবিষ্কার করতে ভালোবাসে।',
    taglineEn: 'Loves discovering how everything works, one chapter at a time.',
    primaryColor: '#22d3ee',
    secondaryColor: '#3b82f6',
  },
  {
    id: 'nabila',
    defaultNameBn: 'নাবিলা',
    defaultNameEn: 'Nabila',
    titleBn: 'মনোযোগী পাঠক ও পরিকল্পক',
    titleEn: 'Calm Bookish Scholar',
    taglineBn: 'ধীরস্থির পরিকল্পনা ও নিয়মিত রিভিশনে নিজের লক্ষ্য গড়ে।',
    taglineEn: 'Builds steady mastery through calm study plans and smart revision.',
    primaryColor: '#a855f7',
    secondaryColor: '#ec4899',
  },
  {
    id: 'rafi',
    defaultNameBn: 'রাফি',
    defaultNameEn: 'Rafi',
    titleBn: 'গণিত ও প্রযুক্তি নির্মাতা',
    titleEn: 'Math & Tech Builder',
    taglineBn: 'কঠিন সমস্যাকে ছোট ধাপে ভেঙে সমাধান করতে পছন্দ করে।',
    taglineEn: 'Breaks tough problems into clear, achievable steps.',
    primaryColor: '#10b981',
    secondaryColor: '#06b6d4',
  },
  {
    id: 'tasnima',
    defaultNameBn: 'তাসনিমা',
    defaultNameEn: 'Tasnima',
    titleBn: 'সৃজনশীল ও সহমর্মী শিক্ষার্থী',
    titleEn: 'Creative Nature & Arts Learner',
    taglineBn: 'পড়াশোনার পাশাপাশি সৃজনশীলতা ও দলগত কাজে এগিয়ে থাকে।',
    taglineEn: 'Blends steady study habits with creativity and kindness.',
    primaryColor: '#f59e0b',
    secondaryColor: '#f43f5e',
  },
];

export interface CharacterStage {
  stage: number;
  minLevel: number;
  nameBn: string;
  nameEn: string;
  auraColor: string;
  badgeIcon: string;
}

export const CHARACTER_STAGES: CharacterStage[] = [
  {
    stage: 1,
    minLevel: 1,
    nameBn: 'নবীন অভিযাত্রী',
    nameEn: 'Novice Warrior',
    auraColor: '#38bdf8',
    badgeIcon: '🌱',
  },
  {
    stage: 2,
    minLevel: 3,
    nameBn: 'উদ্যমী পথিক',
    nameEn: 'Rising Explorer',
    auraColor: '#34d399',
    badgeIcon: '⚡',
  },
  {
    stage: 3,
    minLevel: 5,
    nameBn: 'মনোযোগী সাধক',
    nameEn: 'Focused Scholar',
    auraColor: '#a78bfa',
    badgeIcon: '✨',
  },
  {
    stage: 4,
    minLevel: 10,
    nameBn: 'জ্ঞান অন্বেষী',
    nameEn: 'Wisdom Seeker',
    auraColor: '#fbbf24',
    badgeIcon: '🧭',
  },
  {
    stage: 5,
    minLevel: 20,
    nameBn: 'অগ্রদূত মেন্টর',
    nameEn: 'Trailblazer Mentor',
    auraColor: '#f472b6',
    badgeIcon: '🌟',
  },
];

export type CustomizationCategory = 'outfit' | 'accessory' | 'background' | 'pose';

export interface CustomizationItem<T extends string = string> {
  key: string; // e.g. 'outfit:scholar_blazer'
  category: CustomizationCategory;
  id: T;
  nameBn: string;
  nameEn: string;
  descBn: string;
  descEn: string;
  unlockReqBn: string;
  unlockReqEn: string;
  isUnlocked: (ctx: JourneyStats) => boolean;
}

export interface JourneyStats {
  level: number;
  xp: number;
  streak: number;
  completedChapters: number;
  totalRevisions: number;
  completedQuests: number;
  completedPlannerTasks: number;
  completedQuizzes: number;
  achievements: Set<string>;
  completedStudySessions: number;
}

export const OUTFIT_ITEMS: CustomizationItem<CharacterOutfitId>[] = [
  {
    key: 'outfit:starter_hoodie',
    category: 'outfit',
    id: 'starter_hoodie',
    nameBn: 'প্রাথমিক হুডি',
    nameEn: 'Starter Study Hoodie',
    descBn: 'প্রতিদিনের আরামদায়ক শেখার পোশাক।',
    descEn: 'Comfortable everyday wear for consistent focus.',
    unlockReqBn: 'শুরু থেকেই আনলক করা',
    unlockReqEn: 'Unlocked from start',
    isUnlocked: () => true,
  },
  {
    key: 'outfit:scholar_blazer',
    category: 'outfit',
    id: 'scholar_blazer',
    nameBn: 'স্কলার ব্লেজার',
    nameEn: 'Scholar Blazer',
    descBn: 'পরিপাটি ও মনোযোগী শিক্ষার্থীর ক্লাসিক ব্লেজার।',
    descEn: 'Crisp academic blazer earned through early study habits.',
    unlockReqBn: 'লেভেল ২ অথবা ৩টি অধ্যায়/লক্ষ্য সম্পন্ন',
    unlockReqEn: 'Level 2 or 3 completed chapters/tasks',
    isUnlocked: s => s.level >= 2 || s.completedChapters + s.completedQuests + s.completedPlannerTasks >= 3,
  },
  {
    key: 'outfit:science_coat',
    category: 'outfit',
    id: 'science_coat',
    nameBn: 'গবেষক ল্যাব কোট',
    nameEn: 'Explorer Lab Coat',
    descBn: 'কুইজ ও অনুসন্ধানপ্রিয় শিক্ষার্থীদের প্রিয় জ্যাকেট।',
    descEn: 'Crisp lab jacket for curious minds who test what they learn.',
    unlockReqBn: 'লেভেল ৪ অথবা ১টি কুইজ সম্পন্ন',
    unlockReqEn: 'Level 4 or complete 1 quiz',
    isUnlocked: s => s.level >= 4 || s.achievements.has('quiz_starter') || s.completedQuizzes >= 1,
  },
  {
    key: 'outfit:warrior_cape',
    category: 'outfit',
    id: 'warrior_cape',
    nameBn: 'লার্নিং ওয়ারিয়র কেপ',
    nameEn: 'Warrior Mantle',
    descBn: 'ধারাবাহিক চর্চা ও রিভিশনের প্রতীক।',
    descEn: 'A bright mantle honoring steady revision and discipline.',
    unlockReqBn: 'লেভেল ৬ অথবা রিভিশন কিং ব্যাজ',
    unlockReqEn: 'Level 6 or Revision King badge',
    isUnlocked: s => s.level >= 6 || s.achievements.has('revision_king'),
  },
  {
    key: 'outfit:starlight_robe',
    category: 'outfit',
    id: 'starlight_robe',
    nameBn: 'নক্ষত্র একাডেমিক রোব',
    nameEn: 'Starlight Scholar Robe',
    descBn: 'দীর্ঘমেয়াদী লক্ষ্য জয়ের উজ্জ্বল পোশাক।',
    descEn: 'Celebrates deep perseverance across weeks of study.',
    unlockReqBn: 'লেভেল ১০ অথবা ৭ দিনের স্ট্রিক ব্যাজ',
    unlockReqEn: 'Level 10 or 7-Day Streak badge',
    isUnlocked: s => s.level >= 10 || s.achievements.has('streak_7'),
  },
];

export const ACCESSORY_ITEMS: CustomizationItem<CharacterAccessoryId>[] = [
  {
    key: 'accessory:none',
    category: 'accessory',
    id: 'none',
    nameBn: 'সাদামাটা সাজ',
    nameEn: 'Clean Look',
    descBn: 'কোনো বাড়তি অনুষঙ্গ ছাড়া স্বাভাবিক লুক।',
    descEn: 'Minimal and clean without extra accessories.',
    unlockReqBn: 'শুরু থেকেই আনলক করা',
    unlockReqEn: 'Unlocked from start',
    isUnlocked: () => true,
  },
  {
    key: 'accessory:study_glasses',
    category: 'accessory',
    id: 'study_glasses',
    nameBn: 'ফোকাস চশমা',
    nameEn: 'Focus Glasses',
    descBn: 'গভীর মনোযোগের স্মার্ট চশমা।',
    descEn: 'Sharp frames for deep reading and problem solving.',
    unlockReqBn: '১টি লক্ষ্য বা ১টি কুইজ সম্পন্ন',
    unlockReqEn: 'Complete 1 quest or 1 quiz',
    isUnlocked: s => s.completedQuests >= 1 || s.completedQuizzes >= 1 || s.completedPlannerTasks >= 1,
  },
  {
    key: 'accessory:notebook_satchel',
    category: 'accessory',
    id: 'notebook_satchel',
    nameBn: 'হাতের নোটবুক',
    nameEn: 'Study Notebook',
    descBn: 'সবসময় সাথে থাকা নোট ও রিভিশনের সঙ্গী।',
    descEn: 'Always ready to jot down key ideas and formulas.',
    unlockReqBn: 'লেভেল ২ অথবা ২টি অধ্যায়/রিভিশন',
    unlockReqEn: 'Level 2 or 2 completed chapters/revisions',
    isUnlocked: s => s.level >= 2 || s.completedChapters + s.totalRevisions >= 2,
  },
  {
    key: 'accessory:compass_pin',
    category: 'accessory',
    id: 'compass_pin',
    nameBn: 'লক্ষ্য কম্পাস ব্যাজ',
    nameEn: 'Goal Compass Pin',
    descBn: 'সঠিক পথে এগিয়ে চলার দিকনির্দেশক।',
    descEn: 'Guides your weekly goals and exam preparation.',
    unlockReqBn: 'লেভেল ৩ অথবা নলেজ এক্সপ্লোরার ব্যাজ',
    unlockReqEn: 'Level 3 or Knowledge Explorer badge',
    isUnlocked: s => s.level >= 3 || s.achievements.has('quiz_explorer_5'),
  },
  {
    key: 'accessory:lantern_charm',
    category: 'accessory',
    id: 'lantern_charm',
    nameBn: 'জ্ঞানের প্রদীপ',
    nameEn: 'Wisdom Lantern',
    descBn: 'অধ্যবসায়ের উষ্ণ আলোর প্রতীক।',
    descEn: 'A warm glowing lantern earned through steady focus hours.',
    unlockReqBn: 'লেভেল ৫ অথবা ৫ ঘণ্টা ফোকাস ব্যাজ',
    unlockReqEn: 'Level 5 or Steady Focus (5h) badge',
    isUnlocked: s => s.level >= 5 || s.achievements.has('focus_hours_5'),
  },
  {
    key: 'accessory:laurel_crest',
    category: 'accessory',
    id: 'laurel_crest',
    nameBn: 'সোনালি লরেল মুকুট',
    nameEn: 'Golden Laurel Crest',
    descBn: 'বহুমুখী দক্ষতা ও নিয়মিত অনুশীলনের সম্মাননা।',
    descEn: 'Honors balanced growth across study, quizzes, and habits.',
    unlockReqBn: 'লেভেল ৮ অথবা অল-রাউন্ডার ব্যাজ',
    unlockReqEn: 'Level 8 or All-Rounder Student badge',
    isUnlocked: s => s.level >= 8 || s.achievements.has('all_rounder'),
  },
];

export const BACKGROUND_ITEMS: CustomizationItem<CharacterBackgroundId>[] = [
  {
    key: 'background:study_desk',
    category: 'background',
    id: 'study_desk',
    nameBn: 'সন্ধ্যার পড়ার টেবিল',
    nameEn: 'Cozy Study Desk',
    descBn: 'শান্ত আলোর নিরিবিলি পড়ার পরিবেশ।',
    descEn: 'A calm lamp-lit desk for distraction-free study.',
    unlockReqBn: 'শুরু থেকেই আনলক করা',
    unlockReqEn: 'Unlocked from start',
    isUnlocked: () => true,
  },
  {
    key: 'background:green_campus',
    category: 'background',
    id: 'green_campus',
    nameBn: 'সবুজ ক্যাম্পাস প্রাঙ্গণ',
    nameEn: 'Green Campus Yard',
    descBn: 'সকালের সতেজ বাতাস আর সবুজ গাছপালা।',
    descEn: 'Fresh morning greenery and peaceful campus sky.',
    unlockReqBn: 'লেভেল ২ অথবা রুটিন আর্কিটেক্ট ব্যাজ',
    unlockReqEn: 'Level 2 or Routine Architect badge',
    isUnlocked: s => s.level >= 2 || s.achievements.has('routine_builder'),
  },
  {
    key: 'background:rooftop_breeze',
    category: 'background',
    id: 'rooftop_breeze',
    nameBn: 'তারার আকাশে ছাদ',
    nameEn: 'Starlit Rooftop Breeze',
    descBn: 'সন্ধ্যার মৃদু হাওয়ায় খোলা আকাশের নিচে অনুপ্রেরণা।',
    descEn: 'Open evening sky dotted with hopeful stars.',
    unlockReqBn: 'লেভেল ৪ অথবা ৫ ঘণ্টা ফোকাস ব্যাজ',
    unlockReqEn: 'Level 4 or Steady Focus (5h) badge',
    isUnlocked: s => s.level >= 4 || s.achievements.has('focus_hours_5'),
  },
  {
    key: 'background:library_hall',
    category: 'background',
    id: 'library_hall',
    nameBn: 'জ্ঞানভাণ্ডার গ্রন্থাগার',
    nameEn: 'Grand Library Hall',
    descBn: 'সারি সারি বইয়ের মাঝে মনোযোগী পরিবেশ।',
    descEn: 'Warm bookshelves filled with curiosity and wisdom.',
    unlockReqBn: 'লেভেল ৭ অথবা ১০টি কুইজ সম্পন্ন',
    unlockReqEn: 'Level 7 or complete 10 quizzes',
    isUnlocked: s => s.level >= 7 || s.achievements.has('quiz_master_10') || s.completedQuizzes >= 10,
  },
  {
    key: 'background:sunrise_peak',
    category: 'background',
    id: 'sunrise_peak',
    nameBn: 'সোনালি সূর্যোদয়ের চূড়া',
    nameEn: 'Golden Sunrise Peak',
    descBn: 'নতুন ভোরের আলোয় লক্ষ্য ছুঁয়ে দেখার দৃশ্য।',
    descEn: 'Radiant sunrise celebrating long-term consistency.',
    unlockReqBn: 'লেভেল ১২ অথবা ৩০ দিনের শৃঙ্খলা ব্যাজ',
    unlockReqEn: 'Level 12 or 30-Day Discipline badge',
    isUnlocked: s => s.level >= 12 || s.achievements.has('streak_30'),
  },
];

export const POSE_ITEMS: CustomizationItem<CharacterPose>[] = [
  {
    key: 'pose:calm',
    category: 'pose',
    id: 'calm',
    nameBn: 'প্রস্তুত ও শান্ত',
    nameEn: 'Calm & Ready',
    descBn: 'আত্মবিশ্বাসী হাসি নিয়ে শেখার জন্য প্রস্তুত।',
    descEn: 'Calm, welcoming smile ready for today’s goal.',
    unlockReqBn: 'শুরু থেকেই আনলক করা',
    unlockReqEn: 'Unlocked from start',
    isUnlocked: () => true,
  },
  {
    key: 'pose:studying',
    category: 'pose',
    id: 'studying',
    nameBn: 'পড়াশোনায় মগ্ন',
    nameEn: 'Focused Study',
    descBn: 'বই খুলে মনোযোগ দিয়ে পড়ার ভঙ্গি।',
    descEn: 'Deeply engaged with an open study book.',
    unlockReqBn: 'শুরু থেকেই আনলক করা',
    unlockReqEn: 'Unlocked from start',
    isUnlocked: () => true,
  },
  {
    key: 'pose:determined',
    category: 'pose',
    id: 'determined',
    nameBn: 'দৃঢ় সংকল্প',
    nameEn: 'Determined Warrior',
    descBn: 'চ্যালেঞ্জ জয় করার অদম্য মনোবল।',
    descEn: 'Steadfast posture ready to conquer tough chapters.',
    unlockReqBn: 'লেভেল ৩ অথবা ৫টি কাজ/অধ্যায় সম্পন্ন',
    unlockReqEn: 'Level 3 or 5 completed tasks/chapters',
    isUnlocked: s => s.level >= 3 || s.completedChapters + s.completedQuests + s.completedPlannerTasks >= 5,
  },
  {
    key: 'pose:celebrating',
    category: 'pose',
    id: 'celebrating',
    nameBn: 'সাফল্যের আনন্দ',
    nameEn: 'Victory Cheer',
    descBn: 'ছোট-বড় প্রতিটি অর্জন উদযাপনের ভঙ্গি।',
    descEn: 'Joyful celebration for every milestone reached.',
    unlockReqBn: 'লেভেল ৫ অথবা ৯০%+ কুইজ স্কোর',
    unlockReqEn: 'Level 5 or Sharp Recall (90%+) badge',
    isUnlocked: s => s.level >= 5 || s.achievements.has('quiz_sharp_90'),
  },
];

export const ALL_CUSTOMIZATION_ITEMS: CustomizationItem[] = [
  ...OUTFIT_ITEMS,
  ...ACCESSORY_ITEMS,
  ...BACKGROUND_ITEMS,
  ...POSE_ITEMS,
];

export function computeJourneyStats(user: UserState): JourneyStats {
  const level = Math.floor(user.xp / 1000) + 1;
  let completedChapters = 0;
  let totalRevisions = 0;
  for (const sub of user.subjects) {
    for (const ch of sub.chapters) {
      if (ch.completed) completedChapters += 1;
      totalRevisions += ch.reviewCount ?? 0;
    }
  }
  const completedQuests = user.tasks.filter(t => t.completed).length;
  const completedPlannerTasks = Object.keys(user.studyPlanner?.completedTasks ?? {}).length;
  const completedQuizzes = user.quizProgress?.totalQuizzesCompleted ?? 0;
  const completedStudySessions = user.history.length;

  return {
    level,
    xp: user.xp,
    streak: user.streak,
    completedChapters,
    totalRevisions,
    completedQuests,
    completedPlannerTasks,
    completedQuizzes,
    achievements: new Set(user.achievements ?? []),
    completedStudySessions,
  };
}

export function getCharacterArchetype(id?: CharacterId): CharacterArchetype {
  return CHARACTER_ARCHETYPES.find(c => c.id === id) ?? CHARACTER_ARCHETYPES[0];
}

export function getCharacterStage(level: number): CharacterStage {
  return CHARACTER_STAGES.reduce((prev, curr) => (level >= curr.minLevel ? curr : prev), CHARACTER_STAGES[0]);
}

export function getResolvedCharacterState(user: UserState): CharacterState {
  const raw = user.character ?? INITIAL_CHARACTER_STATE;
  const validId = CHARACTER_ARCHETYPES.some(c => c.id === raw.selectedCharacterId)
    ? raw.selectedCharacterId
    : 'ayan';
  return {
    selectedCharacterId: validId,
    customName: typeof raw.customName === 'string' ? raw.customName : '',
    outfit: OUTFIT_ITEMS.some(o => o.id === raw.outfit) ? raw.outfit : 'starter_hoodie',
    accessory: ACCESSORY_ITEMS.some(a => a.id === raw.accessory) ? raw.accessory : 'none',
    background: BACKGROUND_ITEMS.some(b => b.id === raw.background) ? raw.background : 'study_desk',
    pose: POSE_ITEMS.some(p => p.id === raw.pose) ? raw.pose : 'calm',
    onboarded: Boolean(raw.onboarded),
    seenUnlockIds: Array.isArray(raw.seenUnlockIds)
      ? raw.seenUnlockIds
      : INITIAL_CHARACTER_STATE.seenUnlockIds,
    lastDailyReviewXpDate: raw.lastDailyReviewXpDate,
    dailyReviewXpCount: raw.dailyReviewXpCount,
    lastDailySetupXpDate: raw.lastDailySetupXpDate,
    dailySetupXpCount: raw.dailySetupXpCount,
    lastDailyFocusXpDate: raw.lastDailyFocusXpDate,
    dailyFocusXpEarned: raw.dailyFocusXpEarned,
  };
}

export function getCharacterDisplayName(character: CharacterState, language: 'bn' | 'en'): string {
  const trimmed = character.customName.trim();
  if (trimmed) return trimmed;
  const archetype = getCharacterArchetype(character.selectedCharacterId);
  return language === 'bn' ? archetype.defaultNameBn : archetype.defaultNameEn;
}

export function getUnlockedCustomizationKeys(user: UserState): string[] {
  const stats = computeJourneyStats(user);
  return ALL_CUSTOMIZATION_ITEMS.filter(item => item.isUnlocked(stats)).map(item => item.key);
}

export function findNewlyUnlockedCustomizations(user: UserState): CustomizationItem[] {
  const stats = computeJourneyStats(user);
  const seen = new Set(user.character?.seenUnlockIds ?? INITIAL_CHARACTER_STATE.seenUnlockIds);
  return ALL_CUSTOMIZATION_ITEMS.filter(item => item.isUnlocked(stats) && !seen.has(item.key));
}

export function getCharacterEncouragement(
  user: UserState,
  language: 'bn' | 'en'
): string {
  const stats = computeJourneyStats(user);
  const char = getResolvedCharacterState(user);
  const name = getCharacterDisplayName(char, language);

  if (stats.streak === 0) {
    return language === 'bn'
      ? `${name} বলছে: কোনো দিন মিস হলেও চিন্তা নেই! তোমার আগের সব অর্জন ও লেভেল অটুট আছে—আজ এক ছোট ধাপ দিয়েই শুরু করো।`
      : `${name} says: Missing a day never erases your progress or unlocks—take one calm, small step today!`;
  }
  if (stats.level >= 10) {
    return language === 'bn'
      ? `${name} লেভেল ${stats.level}-এ পৌঁছেছে! তোমার নিয়মিত অধ্যবসায় তোমাকে সত্যিকারের অগ্রদূত বানিয়েছে।`
      : `${name} reached Level ${stats.level}! Your steady habits have shaped an inspiring Learning Warrior.`;
  }
  if (stats.completedPlannerTasks + stats.completedQuests > 0) {
    return language === 'bn'
      ? `দারুণ এগোচ্ছো! ${name} তোমার প্রতিদিনের লক্ষ্য আর রিভিশনের সাথে আরও শক্তিশালী হচ্ছে।`
      : `Great momentum! ${name} grows stronger with every real task, chapter, and revision you complete.`;
  }
  return language === 'bn'
    ? `পড়াশোনার চ্যালেঞ্জ জয় করো, নিজের লক্ষ্য অর্জনে এগিয়ে চলো—${name} তোমার শেখার যাত্রায় সাথে আছে।`
    : `Become a Learning Warrior—${name} is ready to grow alongside every study goal you finish.`;
}
