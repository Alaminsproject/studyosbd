export interface CharacterTranslation {
  screenTitle: string;
  screenSubtitle: string;
  backBtn: string;
  dashboardCardTitle: string;
  dashboardCardCta: string;
  profileSectionTitle: string;
  profileSectionSub: string;
  profileChangeBtn: string;
  onboardingTitle: string;
  onboardingSub: string;
  chooseHeroLabel: string;
  nameInputLabel: string;
  nameInputPlaceholder: string;
  useDefaultNameHint: string;
  confirmStartBtn: string;
  skipForNowBtn: string;
  levelBadge: string;
  stageLabel: string;
  nextLevelXp: string;
  fairProgressNote: string;
  tabs: {
    avatar: string;
    outfit: string;
    accessory: string;
    background: string;
    pose: string;
  };
  saveNameBtn: string;
  nameSavedToast: string;
  characterChangedToast: string;
  itemEquippedToast: string;
  unlockedBadge: string;
  equippedBadge: string;
  lockedBadge: string;
  equipBtn: string;
  journeyTitle: string;
  journeySub: string;
  metrics: {
    chapters: string;
    revisions: string;
    quests: string;
    planner: string;
    quizzes: string;
    sessions: string;
  };
  badgesTitle: string;
  badgesEmpty: string;
  stagesTitle: string;
  newUnlockToast: string;
  levelUpCharacterLine: string;
  noPenaltyTitle: string;
}

export const CHARACTER_TRANSLATIONS: Record<'bn' | 'en', CharacterTranslation> = {
  bn: {
    screenTitle: 'আমার চরিত্র',
    screenSubtitle: 'পড়াশোনার প্রতিটি অর্জনের সাথে তোমার লার্নিং ওয়ারিয়র এগিয়ে চলে',
    backBtn: 'ড্যাশবোর্ড',
    dashboardCardTitle: 'আমার লার্নিং ওয়ারিয়র',
    dashboardCardCta: 'কাস্টমাইজ করো',
    profileSectionTitle: 'আমার চরিত্র ও অবতার',
    profileSectionSub: 'কোনো ছবি আপলোডের প্রয়োজন নেই — নিজের পছন্দের চরিত্র ও নাম বেছে নাও',
    profileChangeBtn: 'চরিত্র ও সাজ পরিবর্তন করো',
    onboardingTitle: 'তোমার শেখার সঙ্গী বেছে নাও',
    onboardingSub: 'পড়াশোনার চ্যালেঞ্জ জয় করতে একটি পছন্দের চরিত্র ও নাম ঠিক করো। পরে যেকোনো সময় বদলাতে পারবে।',
    chooseHeroLabel: 'চরিত্র নির্বাচন করো',
    nameInputLabel: 'চরিত্রের নাম (ঐচ্ছিক)',
    nameInputPlaceholder: 'যেমন: আমার ওয়ারিয়র বা ফাঁকা রাখলে ডিফল্ট নাম থাকবে',
    useDefaultNameHint: 'খালি রাখলে চরিত্রের নিজস্ব নাম ব্যবহার হবে। কোনো ছবি আপলোড লাগবে না।',
    confirmStartBtn: 'শেখার যাত্রা শুরু করো',
    skipForNowBtn: 'ডিফল্ট দিয়ে এগোও',
    levelBadge: 'লেভেল {level}',
    stageLabel: 'ধাপ {stage}: {name}',
    nextLevelXp: 'পরবর্তী লেভেলে আর {xp} XP বাকি',
    fairProgressNote: 'সততাই শক্তি: প্রকৃত অধ্যায়, রুটিন, কুইজ ও রিভিশন শেষ করলেই XP ও সাজ আনলক হয়। কোনো পড়াশোনার ফিচার তালাবদ্ধ নয় এবং কোনো দিন মিস হলে অর্জিত সাজ কখনো হারায় না।',
    tabs: {
      avatar: 'চরিত্র ও নাম',
      outfit: 'পোশাক',
      accessory: 'অনুষঙ্গ',
      background: 'পরিবেশ',
      pose: 'ভঙ্গি',
    },
    saveNameBtn: 'নাম সংরক্ষণ করো',
    nameSavedToast: 'চরিত্রের নাম সংরক্ষিত হয়েছে',
    characterChangedToast: 'তোমার চরিত্র পরিবর্তন করা হয়েছে!',
    itemEquippedToast: '"{name}" সজ্জিত করা হয়েছে!',
    unlockedBadge: 'আনলকড',
    equippedBadge: 'সজ্জিত',
    lockedBadge: 'লক করা',
    equipBtn: 'সাজাও',
    journeyTitle: 'চরিত্রের অগ্রগতির উৎস',
    journeySub: 'তোমার আসল পড়াশোনার কাজের সাথেই চরিত্রটি বড় হয়',
    metrics: {
      chapters: 'অধ্যায় শেষ',
      revisions: 'রিভিশন',
      quests: 'দৈনিক লক্ষ্য',
      planner: 'প্ল্যানার কাজ',
      quizzes: 'কুইজ',
      sessions: 'ফোকাস সেশন',
    },
    badgesTitle: 'অর্জিত ব্যাজসমূহ',
    badgesEmpty: 'প্রথম লক্ষ্য, কুইজ বা অধ্যায় সম্পন্ন করে তোমার প্রথম ব্যাজ জয় করো!',
    stagesTitle: 'চরিত্রের বিবর্তন ধাপ',
    newUnlockToast: '✨ চরিত্রের নতুন সাজ আনলক হয়েছে: {name}!',
    levelUpCharacterLine: '{name} এখন আরও আত্মবিশ্বাসী ও শক্তিশালী!',
    noPenaltyTitle: 'বিরতিতেও অগ্রগতি অটুট থাকে',
  },
  en: {
    screenTitle: 'My Character',
    screenSubtitle: 'Your Learning Warrior grows with every real study milestone',
    backBtn: 'Dashboard',
    dashboardCardTitle: 'My Learning Warrior',
    dashboardCardCta: 'Customize',
    profileSectionTitle: 'My Character & Avatar',
    profileSectionSub: 'No real photo needed — choose an original student character and name anytime',
    profileChangeBtn: 'Open Character Locker',
    onboardingTitle: 'Choose Your Learning Companion',
    onboardingSub: 'Pick an original Learning Warrior character and give it a name to begin your journey. You can change this anytime.',
    chooseHeroLabel: 'Select a Character',
    nameInputLabel: 'Character Name (Optional)',
    nameInputPlaceholder: 'Leave blank to use the character’s default name',
    useDefaultNameHint: 'No real photo upload required. Leave blank to use the default name.',
    confirmStartBtn: 'Start Learning Journey',
    skipForNowBtn: 'Continue with Default',
    levelBadge: 'Level {level}',
    stageLabel: 'Stage {stage}: {name}',
    nextLevelXp: '{xp} XP to next level',
    fairProgressNote: 'Fair & Motivational: Visual rewards unlock purely from real chapters, tasks, quizzes, and revisions. Learning tools are never paywalled, and missed days never erase your unlocks.',
    tabs: {
      avatar: 'Character & Name',
      outfit: 'Outfits',
      accessory: 'Accessories',
      background: 'Backgrounds',
      pose: 'Poses',
    },
    saveNameBtn: 'Save Name',
    nameSavedToast: 'Character name saved',
    characterChangedToast: 'Learning Warrior character updated!',
    itemEquippedToast: 'Equipped "{name}"!',
    unlockedBadge: 'Unlocked',
    equippedBadge: 'Equipped',
    lockedBadge: 'Locked',
    equipBtn: 'Equip',
    journeyTitle: 'Connected Learning Journey',
    journeySub: 'Every real study step builds your character’s level and style',
    metrics: {
      chapters: 'Chapters',
      revisions: 'Revisions',
      quests: 'Quests',
      planner: 'Planner Tasks',
      quizzes: 'Quizzes',
      sessions: 'Focus Sessions',
    },
    badgesTitle: 'Earned Badges',
    badgesEmpty: 'Finish a study quest, quiz, or chapter to earn your first badge!',
    stagesTitle: 'Character Growth Stages',
    newUnlockToast: '✨ New character reward unlocked: {name}!',
    levelUpCharacterLine: '{name} grew stronger with your steady effort!',
    noPenaltyTitle: 'Progress stays safe on missed days',
  },
};
