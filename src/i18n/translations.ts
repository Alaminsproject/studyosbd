import { Language } from './types';
import {
  COMMUNITY_TRANSLATIONS,
  CommunityTranslation,
  QUICK_TIPS_TRANSLATIONS,
  QuickTipsTranslation,
} from './communityAndTipsTranslations';
import { PLANNER_TRANSLATIONS, PlannerTranslation } from './plannerTranslations';
import { CHARACTER_TRANSLATIONS, CharacterTranslation } from './characterTranslations';

export interface GuideSectionTranslation {
  id: string;
  title: string;
  items: { bold: string; text: string }[];
}

export interface TranslationSchema {
  app: {
    loading: string;
    xpToastStreakFreeze: string;
    xpToastStreakUpdated: string;
    xpToastSimple: string;
    focusCompleteToast: string;
    breakCompleteToast: string;
    longBreakCompleteToast: string;
    achievementUnlockedToast: string;
  };
  pwa: {
    offlineBanner: string;
    installedBadge: string;
    browserMenuHint: string;
    installAction: string;
    installAppButton: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    gotIt: string;
  };
  theme: {
    title: string;
    subtitle: string;
    reset: string;
    appearanceLabel: string;
    presetsLabel: string;
    primaryColorLabel: string;
    accentColorLabel: string;
    livePreview: string;
    savedOfflineNote: string;
    sampleButton: string;
    modes: {
      light: string;
      dark: string;
      system: string;
    };
    presets: {
      ocean: string;
      forest: string;
      royal: string;
      sunset: string;
      rose: string;
      midnight: string;
    };
  };
  nav: {
    dashboard: string;
    syllabus: string;
    focus: string;
    community: string;
    guide: string;
    analytics: string;
    settings: string;
  };
  settings: {
    backBtn: string;
    headerTitle: string;
    headerSubtitle: string;
    pwaSectionTitle: string;
    pwaSectionSub: string;
    dataManageHint: string;
    openAria: string;
    shortLabel: string;
  };
  common: {
    save: string;
    cancel: string;
    confirm: string;
    delete: string;
    edit: string;
    close: string;
    add: string;
    apply: string;
    optional: string;
    notSet: string;
    backToDashboard: string;
    status: string;
    done: string;
    reset: string;
    daysShort: string;
    hoursShort: string;
    minsShort: string;
    secsShort: string;
  };
  levelUp: {
    title: string;
    lvlPrefix: string;
    rankUnlocked: string;
    tapToContinue: string;
    advancing: string;
  };
  countdown: {
    removeAria: string;
    days: string;
    hours: string;
    mins: string;
    secs: string;
    examStarted: string;
    upcomingSoon: string;
    upcomingExam: string;
    finalStretch: string;
    stayConsistent: string;
  };
  quests: {
    activeQuests: string;
    subtitle: string;
    newTarget: string;
    placeholder: string;
    empty: string;
    completedToday: string;
    doneBadge: string;
    enterTaskError: string;
    questAdded: string;
    questReasonPrefix: string;
    dailyClearedReason: string;
    deleteAriaPrefix: string;
    difficulty: {
      easy: string;
      medium: string;
      hard: string;
    };
  };
  dashboard: {
    defaultName: string;
    activeBadge: string;
    welcomeBack: string;
    lvlShort: string;
    toNextLevel: string;
    dayStreak: string;
    xpUnit: string;
    studyDuration: string;
    hoursUnit: string;
    syllabusMastery: string;
    questsCleared: string;
    totalUnit: string;
    weeklyGoal: string;
    ofTarget: string;
    examCountdown: string;
    addExam: string;
    examType: string;
    selectExamType: string;
    examGroups: {
      board: string;
      term: string;
      test: string;
      other: string;
      custom: string;
    };
    examTypes: Record<string, string>;
    examNameRequiredLabel: string;
    subjectOptionalLabel: string;
    examNamePlaceholder: string;
    subjectPlaceholder: string;
    dateAndTime: string;
    preview: string;
    saveExam: string;
    noUpcomingExams: string;
    tapAddExam: string;
    moreUpcoming: string;
    removeExamAria: string;
    selectExamTypeError: string;
    enterExamNameError: string;
    selectDateError: string;
    selectTimeError: string;
    invalidDateTimeError: string;
    examScheduledReason: string;
    examAddedSuccess: string;
    dailyReflectionTitle: string;
    dailyReflectionSub: string;
    reflectionPlaceholder: string;
    reflectionHide: string;
    reflectionNotes: string;
    deleteReflectionAria: string;
    reflectionSaved: string;
    quickRoutineTitle: string;
    quickRoutineEmpty: string;
    quickRoutineCount: string;
    quickExtraTitle: string;
    quickExtraEmpty: string;
    quickExtraCount: string;
    quickQuizTitle: string;
    quickQuizDone: string;
    quickQuizReady: string;
    quickAnalyticsTitle: string;
    quickAnalyticsSub: string;
    visionTagline: string;
    todayOverviewTitle: string;
    todayFocusLabel: string;
    focusShortcut: string;
    dailyQuizShortcut: string;
    revisionDueCount: string;
    weakSubjectsCount: string;
    recentBadgesTitle: string;
    noBadgesYet: string;
    journeyTitle: string;
    journeyTasksToday: string;
    journeyStreakActive: string;
    journeyFreshStart: string;
    journeyFreezeProtected: string;
    journeyMilestones: string;
  };
  pomodoro: {
    focusTitle: string;
    stopwatchTitle: string;
    configureAria: string;
    pomodoroTab: string;
    stopwatchTab: string;
    configTitle: string;
    studyLabel: string;
    breakLabel: string;
    longBreakLabel: string;
    longBreakIntervalLabel: string;
    modeStudy: string;
    modeBreak: string;
    modeLongBreak: string;
    longBreakCounter: string;
    subjectLabel: string;
    noSubjectOption: string;
    recentSessionsTitle: string;
    noSessionsYet: string;
    swRunning: string;
    swPaused: string;
    swReady: string;
    sessionLabel: string;
    perMinXp: string;
    pauseTimerAria: string;
    startTimerAria: string;
    resetTimerAria: string;
    pauseSwAria: string;
    startSwAria: string;
    stopSwAria: string;
    customPreset: string;
    deepPreset: string;
    breakChecklist: string;
    hydrateTitle: string;
    hydrateDesc: string;
    breatheTitle: string;
    breatheDesc: string;
    studyDurationError: string;
    breakDurationError: string;
    longBreakDurationError: string;
    settingsSaved: string;
    savedSessionToast: string;
    swPersistenceReason: string;
    swMinutesReason: string;
    swLoggedReason: string;
    alarmTitle: string;
    focusAlarmDesc: string;
    breakAlarmDesc: string;
    breakActivitiesGuideTitle: string;
    breakActivitiesGuideSub: string;
    breakStepWater: string;
    breakStepWaterDesc: string;
    breakStepEyes: string;
    breakStepEyesDesc: string;
    breakStepStretch: string;
    breakStepStretchDesc: string;
    breakStepBreathe: string;
    breakStepBreatheDesc: string;
    breakStepWalk: string;
    breakStepWalkDesc: string;
    breakStepNoScreen: string;
    breakStepNoScreenDesc: string;
    testAlarmBtn: string;
  };
  study: {
    headers: {
      planner: string;
      syllabus: string;
      routine: string;
      activities: string;
      quiz: string;
    };
    addItemAria: string;
    tabs: {
      planner: string;
      syllabus: string;
      routine: string;
      activities: string;
      quiz: string;
    };
    syllabus: {
      addNewSubject: string;
      subjectPlaceholder: string;
      themeColor: string;
      addSubjectBtn: string;
      helperNote: string;
      emptyTitle: string;
      emptySub: string;
      emptyBtn: string;
      chaptersCount: string;
      addChapterPlaceholder: string;
      addChapterAria: string;
      deleteChapterAria: string;
      batchAddTab: string;
      singleAddTab: string;
      batchCountPlaceholder: string;
      batchAddBtn: string;
      editChapterBtn: string;
      saveChapterBtn: string;
      cancelEditBtn: string;
      completedBadge: string;
      markCompleteAria: string;
      markIncompleteAria: string;
      batchAddedToast: string;
      deleteSubject: string;
      deleteSubjectConfirm: string;
      enterSubjectError: string;
      subjectAddedReason: string;
      subjectAddedToast: string;
      subjectRemovedToast: string;
      chapterReasonPrefix: string;
      subjectMasteredSuffix: string;
      subjectTimeLabel: string;
      reviewedCountBadge: string;
      testChapterBtn: string;
      testChapterTitle: string;
      noChapterQuestionsTitle: string;
      noChapterQuestionsDesc: string;
      chapterTestScore: string;
      chapterPassed: string;
      notesBtn: string;
      notesTitle: string;
      notesPlaceholder: string;
      notesSaved: string;
      notesEmpty: string;
      saveNotes: string;
      closeNotes: string;
      questionsMatchedCount: string;
    };
    routine: {
      goalsTitle: string;
      goalsSub: string;
      dailyTarget: string;
      weeklyTarget: string;
      perDay: string;
      perWeek: string;
      dailyHoursLabel: string;
      weeklyHoursLabel: string;
      saveGoals: string;
      newBlock: string;
      timeLabel: string;
      activityLabel: string;
      activityPlaceholder: string;
      subjectOptionalPlaceholder: string;
      addSlot: string;
      emptyTitle: string;
      emptySub: string;
      emptyBtn: string;
      deleteRoutineAria: string;
      dailyGoalError: string;
      weeklyGoalError: string;
      goalsUpdated: string;
      routineTitleError: string;
      routineAdded: string;
      routineProgressLabel: string;
      routineCompletedToast: string;
    };
    activities: {
      advisoryTitle: string;
      thisWeek: string;
      suggested: string;
      useSuggestedFor: string;
      advisoryOverGoal: string;
      advisoryLowStudy: string;
      advisoryGoalError: string;
      advisoryGoalUpdated: string;
      recordsLabel: string;
      completedLabel: string;
      hoursLabel: string;
      updateRecord: string;
      logRecord: string;
      categoryLabel: string;
      dateLabel: string;
      donationNotice: string;
      donationTypeLabel: string;
      titleOptionalLabel: string;
      titleOptionalPlaceholder: string;
      amountOptionalLabel: string;
      amountOptionalPlaceholder: string;
      noteOptionalLabel: string;
      noteOptionalPlaceholder: string;
      activityNameLabel: string;
      activityNamePlaceholder: string;
      statusLabel: string;
      hoursOptionalLabel: string;
      hoursOptionalPlaceholder: string;
      saveChanges: string;
      saveRecord: string;
      emptyTitle: string;
      emptySub: string;
      emptyBtn: string;
      privateLogBadge: string;
      amountNotePrefix: string;
      removeConfirm: string;
      editAria: string;
      deleteAria: string;
      enterTitleError: string;
      selectDateError: string;
      hoursRangeError: string;
      amountError: string;
      activityCompletedReason: string;
      recordUpdated: string;
      donationSaved: string;
      activityLogged: string;
      statusUpdated: string;
      recordRemoved: string;
      categories: Record<string, string>;
      statuses: Record<string, string>;
      donationTypes: Record<string, string>;
    };
  };
  quiz: {
    quizzesLabel: string;
    accuracyLabel: string;
    dailyQuizLabel: string;
    doneToday: string;
    ready: string;
    dailyMixHeader: string;
    dailyMixTitle: string;
    dailyMixDesc: string;
    startDaily: string;
    replayDaily: string;
    categoryPracticeTitle: string;
    rewardedLeft: string;
    difficultyLabel: string;
    allDifficulty: string;
    quizLengthLabel: string;
    questionsReady: string;
    fiveQuestions: string;
    tenQuestionsMixed: string;
    startCategoryBtn: string;
    recentQuizzesTitle: string;
    storedOnDevice: string;
    dailyMixName: string;
    exitBtn: string;
    questionProgress: string;
    submitAnswer: string;
    nextQuestion: string;
    viewSummary: string;
    correctBadge: string;
    yourPickBadge: string;
    correctAnswerTitle: string;
    correctOptionWas: string;
    verifiedFact: string;
    generalGuidance: string;
    sourceLabel: string;
    dailyCompleteTitle: string;
    categoryCompleteTitle: string;
    scoreLine: string;
    highAccuracyPraise: string;
    gentleReviewPraise: string;
    xpEarnedLine: string;
    tryAnotherSet: string;
    quizHomeBtn: string;
    answerReviewTitle: string;
    reviewBadge: string;
    answerLabel: string;
    yourPickLabel: string;
    selectOptionError: string;
    noQuestionsError: string;
    noMatchingFilter: string;
    verifiedQuestionsCount: string;
    accuracySetsLine: string;
    dailyRewardedAlreadyReason: string;
    dailyCompletedBonusReason: string;
    dailyCompletedReason: string;
    shortPracticeReason: string;
    practiceCapReachedReason: string;
    practiceCompletedReason: string;
    wrongReviewCompletedReason: string;
    fifteenQuestions: string;
    twentyQuestions: string;
    randomMixBtn: string;
    difficultyModeBtn: string;
    wrongReviewBtn: string;
    wrongReviewSub: string;
    wrongReviewEmpty: string;
    questionNavigator: string;
    timeTakenLabel: string;
    learningTipLabel: string;
    recommendationTitle: string;
    recommendationText: string;
    reviewPastQuizBtn: string;
    pastQuizTitle: string;
    allCategoriesName: string;
    wrongReviewName: string;
    modeLabels: Record<string, string>;
    categories: Record<string, { shortTitle: string; subtitle: string }>;
    difficulties: Record<string, string>;
  };
  analytics: {
    headerTitle: string;
    tabs: {
      overview: string;
      student: string;
      community: string;
    };
    currentRank: string;
    levelProgress: string;
    studySummaryTitle: string;
    studySummarySub: string;
    studyHours: string;
    todayHoursLabel: string;
    subjects: string;
    activities: string;
    streakFreezes: string;
    subjectBreakdownTitle: string;
    subjectBreakdownEmpty: string;
    hoursLoggedShort: string;
    chaptersDoneShort: string;
    smartRevisionDue: string;
    revisionSchedule: string;
    noRevisionsDue: string;
    daysSinceStudy: string;
    reviewedBtn: string;
    reviewedReason: string;
    reviewedToast: string;
    needsAttention: string;
    allSubjectsGood: string;
    masteryPercent: string;
    weeklyStudyHours: string;
    last7Days: string;
    noWeeklyChart: string;
    achievementsTitle: string;
    achievementCategories: {
      all: string;
      study: string;
      quiz: string;
      personal: string;
      volunteering: string;
    };
    rarities: {
      common: string;
      rare: string;
      epic: string;
      milestone: string;
    };
    unlockedOn: string;
    selfReportedNote: string;
    rankProgression: string;
    reqLevel: string;
    journeyMotto: string;
    streakSupportNote: string;
    profileTitle: string;
    profileSub: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    boardLabel: string;
    gradeLabel: string;
    academicYearLabel: string;
    academicYearPlaceholder: string;
    saveStudentInfoBtn: string;
    studentInfoSaved: string;
    supportDraftsTitle: string;
    supportDraftsSub: string;
    feedbackTab: string;
    aidTab: string;
    aidWarning: string;
    aidTopicPlaceholder: string;
    feedbackTopicPlaceholder: string;
    aidNotePlaceholder: string;
    feedbackNotePlaceholder: string;
    saveLocalDraftBtn: string;
    saveNoteLocallyBtn: string;
    contactBtn: string;
    privateDraftsCount: string;
    savedLocallyNotSubmitted: string;
    copyDraftAria: string;
    deleteDraftAria: string;
    draftEmptyError: string;
    draftAidSaved: string;
    draftFeedbackSaved: string;
    copiedDraftToast: string;
    copyFailedToast: string;
    offlinePrivacyTitle: string;
    offlinePrivacyP1: string;
    offlinePrivacyP2: string;
    resetTitle: string;
    resetSub: string;
    resetWarning: string;
    confirmResetBtn: string;
    resetDoneToast: string;
    leaderboardConsentTitle: string;
    optedInSub: string;
    optedOutSub: string;
    optedInBtn: string;
    optedOutBtn: string;
    aliasLabel: string;
    aliasPlaceholder: string;
    saveAliasBtn: string;
    optInToast: string;
    optOutToast: string;
    aliasSavedToast: string;
    yourStandingTitle: string;
    yourStandingSub: string;
    totalXp: string;
    levelLabel: string;
    dayStreakLabel: string;
    communityStatsTitle: string;
    offlineModeSub: string;
    noBackendBadge: string;
    noLiveRankingsTitle: string;
    noLiveRankingsBody: string;
    privacyRulesTitle: string;
    privacyRule1: string;
    privacyRule2: string;
    privacyRule3: string;
    languageCardTitle: string;
    languageCardSub: string;
    dayNames: [string, string, string, string, string, string, string];
    ranks: Record<number, string>;
    achievements: Record<string, { name: string; description: string }>;
    boards: Record<string, string>;
    grades: Record<string, string>;
  };
  guide: {
    headerTitle: string;
    subtitle: string;
    youtubeLabel: string;
    channelTitle: string;
    channelSubtitle: string;
    visitChannel: string;
    allCategory: string;
    playInApp: string;
    youtubeLink: string;
    curatedEmptyNote: string;
    closePlayerAria: string;
    offlineEmbedHint: string;
    openOnYoutube: string;
    quoteText: string;
    quoteSub: string;
    sections: GuideSectionTranslation[];
  };
  developer: {
    headerTitle: string;
    languageTitle: string;
    languageSub: string;
    bengaliOption: string;
    englishOption: string;
    languageSavedToast: string;
    name: string;
    role: string;
    tagline: string;
    facebookBtn: string;
    whatsappBtn: string;
    youtubeBtn: string;
    copiedIdBadge: string;
    bioTitle: string;
    bioBody: string;
    storyTitle: string;
    storyBody: string;
    projectDescTitle: string;
    projectDescBody: string;
    missionTitle: string;
    missionBody: string;
    visionTitle: string;
    visionBody: string;
    projectInfoTitle: string;
    projectInfoSub: string;
    appLabel: string;
    appValue: string;
    categoryLabel: string;
    categoryValue: string;
    founderLabel: string;
    accessModeLabel: string;
    accessModeValue: string;
    techLabel: string;
    techValue: string;
    publicContactLabel: string;
    facebookLink: string;
    whatsappLink: string;
    youtubeLink: string;
    statsRedirectNotice: string;
    statsTabName: string;
  };
  quickTips: QuickTipsTranslation;
  community: CommunityTranslation;
  planner: PlannerTranslation;
  character: CharacterTranslation;
}

export const TRANSLATIONS: Record<Language, TranslationSchema> = {
  en: {
    app: {
      loading: 'Loading StudyOS...',
      xpToastStreakFreeze: '+{amount} XP: {reason} • No worries—Streak Freeze protected your journey!',
      xpToastStreakUpdated: '+{amount} XP: {reason} • Consistent Learning Warrior streak updated!',
      xpToastSimple: '+{amount} XP: {reason}',
      focusCompleteToast: '+{xp} XP: Focus complete, Learning Warrior! Time for a refreshing break.',
      breakCompleteToast: 'Break complete! Refreshed and ready to continue your Learning Warrior journey.',
      longBreakCompleteToast: 'Long break finished! Well rested and ready to continue your goals.',
      achievementUnlockedToast: '🏆 Milestone Unlocked: {name} (+{xp} XP)',
    },
    pwa: {
      offlineBanner: 'Offline mode active — all your study tools, quiz bank & progress still work.',
      installedBadge: 'StudyOS is installed as an app on this device',
      browserMenuHint: 'To install offline, open your browser menu and select "Install app" or "Add to Home Screen".',
      installAction: 'Install App',
      installAppButton: 'Install StudyOS Offline App',
      iosTitle: 'Install StudyOS on iPhone / iPad',
      iosStep1: 'Tap the Share icon in Safari.',
      iosStep2: 'Scroll down and choose "Add to Home Screen".',
      iosStep3: 'Tap "Add" to launch StudyOS full-screen offline.',
      gotIt: 'Got it',
    },
    theme: {
      title: 'Theme Studio',
      subtitle: 'Customize light/dark mode, preset palettes & accent colors',
      reset: 'Reset',
      appearanceLabel: 'Appearance Mode',
      presetsLabel: 'Theme Presets',
      primaryColorLabel: 'Primary',
      accentColorLabel: 'Accent',
      livePreview: 'Live Preview',
      savedOfflineNote: 'Saved locally on device',
      sampleButton: 'Focus Ready',
      modes: {
        light: 'Light',
        dark: 'Dark',
        system: 'System',
      },
      presets: {
        ocean: 'Ocean Blue',
        forest: 'Forest Green',
        royal: 'Royal Purple',
        sunset: 'Sunset Orange',
        rose: 'Rose Pink',
        midnight: 'Midnight Dark',
      },
    },
    nav: {
      dashboard: 'Home',
      syllabus: 'Study',
      focus: 'Focus',
      community: 'Community',
      guide: 'Tips',
      analytics: 'Stats',
      settings: 'Dev',
    },
    settings: {
      backBtn: 'Back',
      headerTitle: 'App Settings',
      headerSubtitle: 'Offline Student OS',
      pwaSectionTitle: 'Offline PWA App',
      pwaSectionSub: 'Install StudyOS to your device for 100% offline access anytime',
      dataManageHint: 'Your progress stays 100% private on this device. You can reset anytime in Stats.',
      openAria: 'App settings and language',
      shortLabel: 'Settings',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      add: 'Add',
      apply: 'Apply',
      optional: 'Optional',
      notSet: 'Not set',
      backToDashboard: 'Back to Dashboard',
      status: 'Status',
      done: 'DONE',
      reset: 'Reset',
      daysShort: 'd',
      hoursShort: 'h',
      minsShort: 'm',
      secsShort: 's',
    },
    levelUp: {
      title: 'LEVEL UP, LEARNING WARRIOR!',
      lvlPrefix: 'LVL',
      rankUnlocked: 'Journey Milestone Unlocked',
      tapToContinue: 'Tap to continue',
      advancing: 'Become a Learning Warrior.',
    },
    countdown: {
      removeAria: 'Remove exam',
      days: 'Days',
      hours: 'Hours',
      mins: 'Mins',
      secs: 'Secs',
      examStarted: 'EXAM STARTED',
      upcomingSoon: 'UPCOMING SOON',
      upcomingExam: 'UPCOMING EXAM',
      finalStretch: 'Final Stretch',
      stayConsistent: 'Stay consistent ⚡',
    },
    quests: {
      activeQuests: 'Learning Goals (Quests)',
      subtitle: 'Daily study targets & XP milestones',
      newTarget: 'New Goal',
      placeholder: 'Write a learning goal...',
      empty: 'No pending goals right now. Add a small target for today!',
      completedToday: 'Completed Today',
      doneBadge: 'DONE',
      enterTaskError: 'Enter a study goal first',
      questAdded: 'Learning goal added to your journey!',
      questReasonPrefix: 'Goal',
      dailyClearedReason: 'All daily goals conquered, Learning Warrior! 🏆',
      deleteAriaPrefix: 'Delete goal',
      difficulty: {
        easy: 'easy',
        medium: 'medium',
        hard: 'hard',
      },
    },
    dashboard: {
      defaultName: 'Learning Warrior',
      activeBadge: 'Become a Learning Warrior.',
      welcomeBack: 'Welcome Back,',
      lvlShort: 'LVL',
      toNextLevel: 'TO NEXT LEVEL',
      dayStreak: 'DAY STREAK',
      xpUnit: 'XP',
      studyDuration: 'Study Duration',
      hoursUnit: 'Hours',
      syllabusMastery: 'Syllabus Mastery',
      questsCleared: 'Quests Cleared',
      totalUnit: 'Total',
      weeklyGoal: 'Weekly Goal',
      ofTarget: 'of',
      examCountdown: 'Exam Countdown',
      addExam: '+ Add Exam',
      examType: 'Exam Type',
      selectExamType: '— Select Exam Type —',
      examGroups: {
        board: 'Board Exams',
        term: 'Annual & Term Exams',
        test: 'Test & Mock Exams',
        other: 'Other Exams',
        custom: 'Custom',
      },
      examTypes: {
        'HSC Exam': 'HSC Exam',
        'SSC Exam': 'SSC Exam',
        'Board Exam': 'Board Exam',
        'JSC Exam': 'JSC Exam',
        'PEC Exam': 'PEC Exam',
        'Half Yearly Exam': 'Half Yearly Exam',
        'Year Final Exam': 'Year Final Exam',
        'Annual Exam': 'Annual Exam',
        'First Term Exam': 'First Term Exam',
        'Second Term Exam': 'Second Term Exam',
        'Mid Term Exam': 'Mid Term Exam',
        'Final Term Exam': 'Final Term Exam',
        'Third Term Exam': 'Third Term Exam',
        'Test Exam': 'Test Exam',
        'Pre-Test Exam': 'Pre-Test Exam',
        'Model Test': 'Model Test',
        'Trial Test': 'Trial Test',
        'Mock Test': 'Mock Test',
        'Selection Test': 'Selection Test',
        'Class Test': 'Class Test',
        'Viva Exam': 'Viva Exam',
        'Practical Exam': 'Practical Exam',
        'Oral Exam': 'Oral Exam',
        Quiz: 'Quiz',
        custom: 'Custom Exam Name',
      },
      examNameRequiredLabel: 'Exam Name *',
      subjectOptionalLabel: 'Subject Name (Optional)',
      examNamePlaceholder: 'e.g. Physics Special Test...',
      subjectPlaceholder: 'e.g. Physics 1st Paper...',
      dateAndTime: 'Date & Time',
      preview: 'Preview',
      saveExam: 'Save Exam',
      noUpcomingExams: 'No Upcoming Exams',
      tapAddExam: 'Tap + Add Exam to set a countdown',
      moreUpcoming: 'More Upcoming',
      removeExamAria: 'Remove',
      selectExamTypeError: 'Please select an exam type',
      enterExamNameError: 'Please enter the exam name',
      selectDateError: 'Please choose a date',
      selectTimeError: 'Please choose a time',
      invalidDateTimeError: 'Invalid date or time',
      examScheduledReason: 'Exam Scheduled',
      examAddedSuccess: 'Exam added to countdown!',
      dailyReflectionTitle: 'Daily Reflection (Optional)',
      dailyReflectionSub: 'Private note or good deed — never scored or required',
      reflectionPlaceholder: 'Write a quick reflection or kind act...',
      reflectionHide: 'Hide',
      reflectionNotes: 'Notes',
      deleteReflectionAria: 'Delete reflection',
      reflectionSaved: 'Reflection saved privately on device',
      quickRoutineTitle: 'Daily Routine & Goals',
      quickRoutineEmpty: 'Set your daily routine & study targets',
      quickRoutineCount: '{done}/{total} routine slots done today',
      quickExtraTitle: 'Extracurricular & Logs',
      quickExtraEmpty: 'Log clubs, sports, volunteering, or private donations',
      quickExtraCount: '{done}/{total} activities completed',
      quickQuizTitle: 'Quiz Zone (Offline)',
      quickQuizDone: 'Daily Quiz done · {count} quizzes completed',
      quickQuizReady: 'Daily Quiz ready · English, Bangladesh, Volunteering & GK',
      quickAnalyticsTitle: 'Study Analytics',
      quickAnalyticsSub: 'Weekly hours, achievements & revisions',
      visionTagline: 'Become a Learning Warrior. Conquer study challenges and move toward your own goals.',
      todayOverviewTitle: 'Today Overview',
      todayFocusLabel: 'studied today (goal: {goal}h)',
      focusShortcut: 'Start Focus',
      dailyQuizShortcut: 'Daily Quiz',
      revisionDueCount: '{count} revisions due',
      weakSubjectsCount: '{count} weak subjects',
      recentBadgesTitle: 'Recent Milestone Badges',
      noBadgesYet: 'Complete a goal, focus session, or quiz to earn your first milestone badge.',
      journeyTitle: 'Learning Warrior Journey',
      journeyTasksToday: '{done} goals done today',
      journeyStreakActive: '{streak}-day streak! Every study step conquers another challenge.',
      journeyFreshStart: 'Missed a day or starting fresh? Every day is a new step forward—set one small goal today.',
      journeyFreezeProtected: '{count} Streak Freeze ready',
      journeyMilestones: '{unlocked}/{total} Milestones',
    },
    pomodoro: {
      focusTitle: 'Focus OS',
      stopwatchTitle: 'Stopwatch',
      configureAria: 'Configure timer',
      pomodoroTab: 'Pomodoro',
      stopwatchTab: 'Stopwatch',
      configTitle: 'Timer Configuration',
      studyLabel: 'Study (1-180m)',
      breakLabel: 'Short Break (1-60m)',
      longBreakLabel: 'Long Break (5-90m)',
      longBreakIntervalLabel: 'Long break every (2-8 sessions)',
      modeStudy: 'focus',
      modeBreak: 'short break',
      modeLongBreak: 'long break',
      longBreakCounter: 'Long break in {remaining} session(s)',
      subjectLabel: 'Subject (Optional)',
      noSubjectOption: 'General Study (No subject)',
      recentSessionsTitle: 'Recent Focus Sessions',
      noSessionsYet: 'No study sessions recorded yet.',
      swRunning: 'Running',
      swPaused: 'Paused',
      swReady: 'Ready',
      sessionLabel: 'Session #',
      perMinXp: '+2 XP / min',
      pauseTimerAria: 'Pause timer',
      startTimerAria: 'Start timer',
      resetTimerAria: 'Reset timer',
      pauseSwAria: 'Pause stopwatch',
      startSwAria: 'Start stopwatch',
      stopSwAria: 'Stop and save stopwatch session',
      customPreset: 'Custom',
      deepPreset: 'Deep Focus',
      breakChecklist: 'Break Checklist',
      hydrateTitle: 'Hydrate',
      hydrateDesc: 'Drink a glass of water',
      breatheTitle: 'Rest & Breathe',
      breatheDesc: 'Step away from screens for a moment',
      studyDurationError: 'Study duration must be between 1 and 180 minutes',
      breakDurationError: 'Short break must be between 1 and 60 minutes',
      longBreakDurationError: 'Long break must be between 5 and 90 minutes',
      settingsSaved: 'Timer settings saved',
      savedSessionToast: 'Great work, Learning Warrior! Saved {duration} study session.',
      swPersistenceReason: 'Stopwatch persistence',
      swMinutesReason: 'Stopwatch ({minutes}m)',
      swLoggedReason: 'Stopwatch session logged',
      alarmTitle: "Time's Up!",
      focusAlarmDesc: 'Focus session completed! Time to take a refreshing break.',
      breakAlarmDesc: 'Break finished! Refreshed and ready to focus again.',
      breakActivitiesGuideTitle: 'Break Time: What to do now',
      breakActivitiesGuideSub: 'Recharge your mind and body with these healthy habits:',
      breakStepWater: 'Drink a glass of water',
      breakStepWaterDesc: 'Hydration sharpens cognitive performance and eases mental fatigue.',
      breakStepEyes: '20-20-20 Eye Rest',
      breakStepEyesDesc: 'Look at something 20 feet away for 20 seconds to prevent digital eye strain.',
      breakStepStretch: 'Light Stretch & Stand Up',
      breakStepStretchDesc: 'Roll your shoulders, stretch your neck and back to release posture stiffness.',
      breakStepBreathe: 'Take 5 Deep Breaths',
      breakStepBreatheDesc: 'Inhale slowly for 4s, hold for 4s, and exhale for 4s to calm your nervous system.',
      breakStepWalk: 'Short Walk (1-2 mins)',
      breakStepWalkDesc: 'Walk around the room or balcony to boost oxygen flow and blood circulation.',
      breakStepNoScreen: 'Stay Off Social Media',
      breakStepNoScreenDesc: 'Avoid digital feeds during break so your brain genuinely rests.',
      testAlarmBtn: 'Test Bell / Alarm',
    },
    study: {
      headers: {
        planner: 'Study Planner',
        syllabus: 'Study Syllabus',
        routine: 'Daily Routine',
        activities: 'Extracurricular',
        quiz: 'Quiz Zone',
      },
      addItemAria: 'Add new item',
      tabs: {
        planner: 'Planner',
        syllabus: 'Syllabus',
        routine: 'Routine',
        activities: 'Activities',
        quiz: 'Quiz',
      },
      syllabus: {
        addNewSubject: 'Add New Subject',
        subjectPlaceholder: 'Subject name (e.g. Physics)',
        themeColor: 'Theme Color',
        addSubjectBtn: 'Add Subject',
        helperNote: 'Add your own subjects and chapters to match your class or board syllabus.',
        emptyTitle: 'No subjects added yet',
        emptySub: 'Add a subject to start tracking chapters',
        emptyBtn: 'Add Subject',
        chaptersCount: 'Chapters',
        addChapterPlaceholder: 'Add chapter...',
        addChapterAria: 'Add chapter',
        deleteChapterAria: 'Delete chapter',
        batchAddTab: 'Batch (Count)',
        singleAddTab: 'Single Chapter',
        batchCountPlaceholder: 'How many chapters? (e.g. 5, 10)',
        batchAddBtn: 'Add Chapters',
        editChapterBtn: 'Edit',
        saveChapterBtn: 'Save',
        cancelEditBtn: 'Cancel',
        completedBadge: 'Completed',
        markCompleteAria: 'Mark as completed',
        markIncompleteAria: 'Mark as incomplete',
        batchAddedToast: 'Added {count} chapters in sequence.',
        deleteSubject: 'Delete Subject',
        deleteSubjectConfirm: 'Delete {name}?',
        enterSubjectError: 'Please enter a subject name',
        subjectAddedReason: 'Subject added',
        subjectAddedToast: 'New subject added!',
        subjectRemovedToast: 'Subject removed',
        chapterReasonPrefix: 'Chapter mastered',
        subjectMasteredSuffix: '100% Mastered! Great progress!',
        subjectTimeLabel: '{mins}m logged',
        reviewedCountBadge: 'Reviewed {count}x',
        testChapterBtn: 'Test Chapter',
        testChapterTitle: 'Chapter Practice Test',
        noChapterQuestionsTitle: 'No questions added for this chapter yet',
        noChapterQuestionsDesc: 'No matching verified quiz questions are available for this specific chapter yet in the offline question bank. You can still save chapter summary notes and track your study completion.',
        chapterTestScore: 'Score: {score}/{total} ({accuracy}%)',
        chapterPassed: 'Chapter test completed!',
        notesBtn: 'Notes',
        notesTitle: 'Chapter Notes & Formulas',
        notesPlaceholder: 'Write key formulas, summary points, definitions, or exam tips for this chapter...',
        notesSaved: 'Chapter notes saved locally',
        notesEmpty: 'No notes yet. Tap to write key formulas, definitions, or exam pointers.',
        saveNotes: 'Save Notes',
        closeNotes: 'Close',
        questionsMatchedCount: '{count} questions available',
      },
      routine: {
        goalsTitle: 'Personal Study Goals',
        goalsSub: 'Adjust anytime to fit your schedule',
        dailyTarget: 'Daily Target',
        weeklyTarget: 'Weekly Target',
        perDay: 'day',
        perWeek: 'week',
        dailyHoursLabel: 'Daily (hours)',
        weeklyHoursLabel: 'Weekly (hours)',
        saveGoals: 'Save Goals',
        newBlock: 'New Routine Block',
        timeLabel: 'Time',
        activityLabel: 'Activity / Block',
        activityPlaceholder: 'e.g. Morning Revision',
        subjectOptionalPlaceholder: 'Subject (optional)',
        addSlot: 'Add Slot',
        emptyTitle: 'No daily routine set yet',
        emptySub: 'Create your own study blocks that match your school & home hours.',
        emptyBtn: '+ Add Routine Slot',
        deleteRoutineAria: 'Delete routine',
        dailyGoalError: 'Daily goal must be between 0.5 and 16 hours',
        weeklyGoalError: 'Weekly goal must be between 1 and 112 hours',
        goalsUpdated: 'Study goals updated',
        routineTitleError: 'Enter a routine activity title',
        routineAdded: 'Routine slot added',
        routineProgressLabel: '{done}/{total} done today',
        routineCompletedToast: 'Well done, Learning Warrior! Completed "{title}"—steady progress!',
      },
      activities: {
        advisoryTitle: 'Weekly Activity Goal (Advisory)',
        thisWeek: 'This week:',
        suggested: 'suggested',
        useSuggestedFor: 'Use suggested default for {grade} ({hours}h/week)',
        advisoryOverGoal:
          "You've logged {hours}h of activities this week (above your {goal}h advisory goal). Great energy — keep an eye on your study target too.",
        advisoryLowStudy:
          'Your weekly study time ({study}h of {goal}h) is a bit behind. Even one short Pomodoro session helps keep balance.',
        advisoryGoalError: 'Advisory goal must be between 0.5 and 40 hours/week',
        advisoryGoalUpdated: 'Advisory extracurricular goal updated',
        recordsLabel: 'Records',
        completedLabel: 'Completed',
        hoursLabel: 'Hours',
        updateRecord: 'Update Record',
        logRecord: 'Log Activity or Donation',
        categoryLabel: 'Category',
        dateLabel: 'Date',
        donationNotice: 'Private personal log only. StudyOS does not collect, request, or process any payments.',
        donationTypeLabel: 'Donation Type',
        titleOptionalLabel: 'Title (Optional)',
        titleOptionalPlaceholder: 'e.g. Old textbooks',
        amountOptionalLabel: 'Amount (Optional)',
        amountOptionalPlaceholder: 'Optional',
        noteOptionalLabel: 'Note (Optional)',
        noteOptionalPlaceholder: 'Personal note...',
        activityNameLabel: 'Activity Name',
        activityNamePlaceholder: 'e.g. Science Club Debate, Football Practice',
        statusLabel: 'Status',
        hoursOptionalLabel: 'Hours (Optional)',
        hoursOptionalPlaceholder: 'e.g. 1.5',
        saveChanges: 'Save Changes',
        saveRecord: 'Save Record',
        emptyTitle: 'No extracurricular records yet',
        emptySub: 'Track clubs, sports, volunteering, or private donations',
        emptyBtn: '+ Add Activity',
        privateLogBadge: 'Private Log',
        amountNotePrefix: 'Amount note:',
        removeConfirm: 'Remove this record?',
        editAria: 'Edit',
        deleteAria: 'Delete',
        enterTitleError: 'Please enter an activity title',
        selectDateError: 'Please select a date',
        hoursRangeError: 'Hours must be between 0 and 500',
        amountError: 'Amount must be 0 or higher',
        activityCompletedReason: 'Activity Completed',
        recordUpdated: 'Record updated',
        donationSaved: 'Private donation record saved locally',
        activityLogged: 'Activity logged',
        statusUpdated: 'Status updated to {status}',
        recordRemoved: 'Record removed',
        categories: {
          Club: 'Club',
          Sports: 'Sports',
          Volunteering: 'Volunteering',
          Competition: 'Competition',
          Arts: 'Arts',
          Leadership: 'Leadership',
          Donation: 'Donation',
          Other: 'Other',
        },
        statuses: {
          Planned: 'Planned',
          'In Progress': 'In Progress',
          Completed: 'Completed',
        },
        donationTypes: {
          'Books / Study Supplies': 'Books / Study Supplies',
          'Charity / Zakat / Sadaqah': 'Charity / Zakat / Sadaqah',
          'Food / Essentials': 'Food / Essentials',
          'Community Help': 'Community Help',
          Other: 'Other',
        },
      },
    },
    quiz: {
      quizzesLabel: 'Quizzes',
      accuracyLabel: 'Accuracy',
      dailyQuizLabel: 'Daily Quiz',
      doneToday: 'Done Today',
      ready: 'Ready',
      dailyMixHeader: 'Daily Quiz',
      dailyMixTitle: '5-Question Mixed Challenge',
      dailyMixDesc: 'Covers rotating topics across all 20 categories offline. Optional and penalty-free — earn +30 XP once a day (+10 XP at 80%+).',
      startDaily: 'Start Daily Quiz',
      replayDaily: 'Replay Daily Quiz (Free Practice)',
      categoryPracticeTitle: 'Category & Mode Practice',
      rewardedLeft: 'Offline topic quizzes · {count} rewarded sets left today',
      difficultyLabel: 'Difficulty Level',
      allDifficulty: 'All',
      quizLengthLabel: 'Quiz Length',
      questionsReady: '{count} Questions Ready',
      fiveQuestions: '5 Questions',
      tenQuestionsMixed: '10 Questions (Mixed)',
      startCategoryBtn: 'Start {category} Quiz',
      recentQuizzesTitle: 'Recent Local Quizzes',
      storedOnDevice: 'Stored on device only · tap to review',
      dailyMixName: 'Daily Quiz Mix',
      exitBtn: 'Exit',
      questionProgress: 'Question {current} / {total}',
      submitAnswer: 'Submit Answer',
      nextQuestion: 'Next Question',
      viewSummary: 'View Summary',
      correctBadge: 'Correct',
      yourPickBadge: 'Your Pick',
      correctAnswerTitle: 'Correct Answer',
      correctOptionWas: 'Correct option: {letter}',
      verifiedFact: 'Verified Fact',
      generalGuidance: 'General Guidance',
      sourceLabel: 'Source:',
      dailyCompleteTitle: 'Daily Quiz Complete',
      categoryCompleteTitle: '{category} Complete',
      scoreLine: '{score} / {total} Correct ({accuracy}%)',
      highAccuracyPraise: 'Strong accuracy — great recall across these questions.',
      gentleReviewPraise: 'Completed with zero penalties — review the explanations below to lock in any new facts.',
      xpEarnedLine: '+{xp} XP · {reason}',
      tryAnotherSet: 'Try Another Set',
      quizHomeBtn: 'Quiz Zone Home',
      answerReviewTitle: 'Answer Review & Sources',
      reviewBadge: 'Review',
      answerLabel: 'Answer:',
      yourPickLabel: 'Your pick:',
      selectOptionError: 'Select an option first',
      noQuestionsError: 'No quiz questions available',
      noMatchingFilter: 'No questions match this filter yet',
      verifiedQuestionsCount: '{count} verified questions',
      accuracySetsLine: '{accuracy}% accuracy · {sets} sets',
      dailyRewardedAlreadyReason: 'Daily Quiz already rewarded today — practice replay completed',
      dailyCompletedBonusReason: 'Daily Quiz completed (80%+ accuracy bonus)',
      dailyCompletedReason: 'Daily Quiz completed',
      shortPracticeReason: 'Short practice completed',
      practiceCapReachedReason: 'Daily practice XP limit ({cap}/day) reached — free practice still open',
      practiceCompletedReason: 'Quiz practice completed',
      wrongReviewCompletedReason: 'Mistake review completed — mastery strengthened',
      fifteenQuestions: '15 Questions',
      twentyQuestions: '20 Questions',
      randomMixBtn: 'Random Mixed Quiz',
      difficultyModeBtn: 'Practice by Difficulty',
      wrongReviewBtn: 'Review Wrong Answers ({count})',
      wrongReviewSub: 'Re-practice questions you missed earlier (penalty-free)',
      wrongReviewEmpty: 'No missed questions queued right now — great work!',
      questionNavigator: 'Question Navigator',
      timeTakenLabel: 'Time taken: {time}',
      learningTipLabel: 'Study Tip:',
      recommendationTitle: 'Next Study Recommendation',
      recommendationText: 'Focus a quick practice set on "{category}" (currently {accuracy}% accuracy) to raise your mastery.',
      reviewPastQuizBtn: 'Review',
      pastQuizTitle: 'Completed Quiz Review',
      allCategoriesName: 'All Categories',
      wrongReviewName: 'Wrong Answer Review',
      modeLabels: {
        daily: 'Daily Quiz',
        practice: 'Category Practice',
        chapter_practice: 'Chapter Practice',
        difficulty: 'Difficulty Practice',
        random: 'Random Mix',
        wrong_review: 'Wrong Review',
      },
      categories: {
        English: { shortTitle: 'English', subtitle: 'Vocabulary, grammar & comprehension' },
        'Mathematics & Logic': { shortTitle: 'Mathematics & Logic', subtitle: 'Math, logical reasoning & problem solving' },
        'Bangladesh & World General Knowledge': { shortTitle: 'Bangladesh & World GK', subtitle: 'History, geography, heritage & global affairs' },
        'ICT & Technology': { shortTitle: 'ICT & Technology', subtitle: 'Computing, AI & cybersecurity' },
        'Life Skills & Social Responsibility': { shortTitle: 'Life Skills & Civic', subtitle: 'Leadership, volunteering & financial literacy' },
        'English Vocabulary and Grammar': { shortTitle: 'English Vocabulary & Grammar', subtitle: 'Synonyms, antonyms & core grammar' },
        'Bangladesh General Knowledge': { shortTitle: 'Bangladesh GK', subtitle: 'History, constitution, heritage & rivers' },
        'World General Knowledge': { shortTitle: 'World General Knowledge', subtitle: 'Continents, UN bodies & geography' },
        Science: { shortTitle: 'Science', subtitle: 'Core scientific principles & astronomy' },
        Physics: { shortTitle: 'Physics', subtitle: 'Mechanics, electricity & modern physics' },
        Chemistry: { shortTitle: 'Chemistry', subtitle: 'Elements, bonding & equilibrium' },
        Biology: { shortTitle: 'Biology', subtitle: 'Cells, genetics, plants & physiology' },
        Mathematics: { shortTitle: 'Mathematics', subtitle: 'Algebra, geometry, combinatorics & calculus' },
        'Technology and Computing': { shortTitle: 'Technology & Computing', subtitle: 'Hardware, networking, algorithms & PWAs' },
        'Artificial Intelligence': { shortTitle: 'Artificial Intelligence', subtitle: 'ML basics, transformers & evaluation' },
        'Cybersecurity and Digital Safety': { shortTitle: 'Cybersecurity & Safety', subtitle: '2FA, phishing defense, HTTPS & OWASP' },
        'Environment and Climate': { shortTitle: 'Environment & Climate', subtitle: 'Atmosphere, mangroves & climate treaties' },
        'Logical Reasoning': { shortTitle: 'Logical Reasoning', subtitle: 'Patterns, syllogisms & set logic' },
        'Problem Solving': { shortTitle: 'Problem Solving', subtitle: 'Debugging, rates & prioritization' },
        Leadership: { shortTitle: 'Leadership', subtitle: 'Teamwork, servant leadership & safety' },
        'Communication Skills': { shortTitle: 'Communication Skills', subtitle: 'Active listening, clarity & feedback' },
        'Volunteering and Social Service': { shortTitle: 'Volunteering & Service', subtitle: 'Helplines, IFRC, Scouts & Sphere standards' },
        'Human Values and Civic Responsibility': { shortTitle: 'Human Values & Civic', subtitle: 'Integrity, empathy & constitutional rights' },
        'Financial Literacy': { shortTitle: 'Financial Literacy', subtitle: 'Budgeting, compound growth & MFS safety' },
        'Entrepreneurship and Innovation': { shortTitle: 'Entrepreneurship & Innovation', subtitle: 'Problem discovery, MVP & unit economics' },
      },
      difficulties: {
        All: 'All',
        Easy: 'Easy',
        Medium: 'Medium',
        Hard: 'Hard',
        Advanced: 'Advanced',
      },
    },
    analytics: {
      headerTitle: 'Student Stats',
      tabs: {
        overview: 'Overview',
        student: 'Student Info',
        community: 'Community',
      },
      currentRank: 'Current Rank',
      levelProgress: 'Level {level} Progress',
      studySummaryTitle: 'Your Study Summary',
      studySummarySub: 'Tracked locally on this device',
      studyHours: 'Study Hours',
      todayHoursLabel: 'Today Study',
      subjects: 'Subjects',
      activities: 'Activities',
      streakFreezes: 'Streak Freezes',
      subjectBreakdownTitle: 'Subject-wise Performance',
      subjectBreakdownEmpty: 'Add subjects or tag Pomodoro sessions to see subject breakdowns.',
      hoursLoggedShort: '{hours}h focused',
      chaptersDoneShort: '{done}/{total} chapters',
      smartRevisionDue: 'Smart Revision Due',
      revisionSchedule: '1d • 3d • 7d • 30d',
      noRevisionsDue: 'No chapters due for review today.',
      daysSinceStudy: '{subject} • {days}d since last study',
      reviewedBtn: 'Reviewed',
      reviewedReason: 'Reviewed: {chapter}',
      reviewedToast: 'Marked "{chapter}" as reviewed',
      needsAttention: 'Needs Attention',
      allSubjectsGood: 'All subjects above 50% (or none added yet)',
      masteryPercent: '{percent}% Mastery',
      weeklyStudyHours: 'Weekly Study Hours',
      last7Days: 'LAST 7 DAYS',
      noWeeklyChart: 'Complete a Pomodoro or Stopwatch session to see your weekly chart.',
      achievementsTitle: 'Achievements ({unlocked}/{total})',
      achievementCategories: {
        all: 'All',
        study: 'Study',
        quiz: 'Quiz',
        personal: 'Personal',
        volunteering: 'Service',
      },
      rarities: {
        common: 'Common',
        rare: 'Rare',
        epic: 'Epic',
        milestone: 'Milestone',
      },
      unlockedOn: 'Earned {date}',
      selfReportedNote: 'Self-reported locally — not independently verified',
      rankProgression: 'Journey Rank Progression',
      reqLevel: 'REQ LVL {level}',
      journeyMotto: 'Become a Learning Warrior.',
      streakSupportNote: 'Missing a day never erases what you learned. Streak Freezes protect 1-day breaks automatically.',
      profileTitle: 'Student Profile (Optional)',
      profileSub: 'Works fully in Guest Mode — stays private on this device',
      displayNameLabel: 'Display Name',
      displayNamePlaceholder: 'e.g. Ayesha, Rafi (optional)',
      boardLabel: 'Board / Curriculum',
      gradeLabel: 'Class / Grade',
      academicYearLabel: 'Academic Year',
      academicYearPlaceholder: 'e.g. 2026 (optional)',
      saveStudentInfoBtn: 'Save Student Info Locally',
      studentInfoSaved: 'Student info saved locally on this device',
      supportDraftsTitle: 'Local Support & Aid Drafts',
      supportDraftsSub: 'Private notes saved strictly on your device',
      feedbackTab: 'Idea / Problem',
      aidTab: 'Aid Draft (Local)',
      aidWarning:
        'StudyOS runs offline with no backend connected. Aid notes are stored as a private local draft only and are never transmitted or shown publicly. Do not store phone numbers, email addresses, school names, NID, or bank details here.',
      aidTopicPlaceholder: 'Support topic (non-sensitive)...',
      feedbackTopicPlaceholder: 'Idea or problem summary...',
      aidNotePlaceholder: 'Private reminder note for yourself...',
      feedbackNotePlaceholder: 'Describe your idea or issue...',
      saveLocalDraftBtn: 'Save Local Draft',
      saveNoteLocallyBtn: 'Save Note Locally',
      contactBtn: 'Contact',
      privateDraftsCount: 'Private Local Drafts ({count})',
      savedLocallyNotSubmitted: 'Saved Locally (Not Submitted)',
      copyDraftAria: 'Copy draft',
      deleteDraftAria: 'Delete draft',
      draftEmptyError: 'Write a short topic or note first',
      draftAidSaved: 'Saved locally on this device only (not submitted online)',
      draftFeedbackSaved: 'Note saved locally. Use Contact link if you wish to share.',
      copiedDraftToast: 'Copied note to clipboard',
      copyFailedToast: 'Could not copy automatically — select text manually',
      offlinePrivacyTitle: 'Offline & Privacy',
      offlinePrivacyP1:
        'Your optional profile, study hours, syllabus, routine, quests, extracurriculars, quiz history, reflections, private donation notes, and support drafts remain exclusively on this device in studyos_user_v2.',
      offlinePrivacyP2:
        'No personal identifiers, school records, phone numbers, email addresses, or aid drafts are ever exposed or uploaded anywhere.',
      resetTitle: 'Reset Progress',
      resetSub: 'Erase all local study data on this device',
      resetWarning:
        'This permanently clears your XP, streak, subjects, routine, timers, profile, quizzes, and activities from this browser.',
      confirmResetBtn: 'Confirm Reset',
      resetDoneToast: 'Local progress has been reset',
      leaderboardConsentTitle: 'Leaderboard Consent',
      optedInSub: 'Opted in (local preference saved)',
      optedOutSub: 'Private by default (opted out)',
      optedInBtn: 'Opted In',
      optedOutBtn: 'Off (Private)',
      aliasLabel: 'Optional Public Alias (Never use real full name, phone, email, or school)',
      aliasPlaceholder: 'e.g. DhakaLearner01 (optional)',
      saveAliasBtn: 'Save Alias',
      optInToast: 'Leaderboard opt-in preference saved (still private offline)',
      optOutToast: 'Leaderboard participation turned off (private)',
      aliasSavedToast: 'Public alias preference saved locally',
      yourStandingTitle: 'Your Local Standing',
      yourStandingSub: 'Calculated solely from your real local sessions',
      totalXp: 'Total XP',
      levelLabel: 'Level',
      dayStreakLabel: 'Day Streak',
      communityStatsTitle: 'Leaderboard & Community Stats',
      offlineModeSub: 'Offline / Local-Only Mode',
      noBackendBadge: 'No Backend',
      noLiveRankingsTitle: 'Live community rankings are not active yet',
      noLiveRankingsBody:
        'StudyOS is currently running completely offline with no shared database connected, so there are no verified community totals or other student entries to display. StudyOS never displays fake or sample leaderboard rankings.',
      privacyRulesTitle: 'Privacy & Authorization Rules',
      privacyRule1: 'Guest Mode remains fully functional without creating an account or joining any leaderboard.',
      privacyRule2:
        'Private fields (student profile details, email, phone, school, quiz history, aid drafts, reflections, and donation logs) are never exposed publicly.',
      privacyRule3:
        'Community aggregates, opt-in leaderboard syncing, and administrative moderation require explicit user consent plus authenticated server/Firebase security rules and proper authorization.',
      languageCardTitle: 'App Language',
      languageCardSub: 'Switch between Bengali & English anytime',
      dayNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      ranks: {
        1: 'Learning Warrior',
        5: 'Steady Explorer',
        10: 'Goal Seeker',
        20: 'Focused Scholar',
        35: 'Habit Architect',
        50: 'Master Learning Warrior',
        75: 'Wisdom Mentor',
        100: 'Legendary Learning Warrior',
      },
      achievements: {
        first_quest: { name: 'Focused Learner', description: 'Complete your first study quest' },
        focus_hours_5: { name: 'Steady Focus', description: 'Log 5 hours of study focus time' },
        streak_7: { name: '7 Day Streak', description: 'Maintain study consistency for 7 days' },
        night_grinder: { name: 'Night Grinder', description: 'Complete a study session after 11 PM' },
        revision_king: { name: 'Revision King', description: 'Complete 10 chapters or reviews' },
        focus_hours_25: { name: 'Deep Scholar', description: 'Log 25 hours of dedicated study time' },
        streak_30: { name: '30 Day Discipline', description: 'Maintain your study streak for 30 days' },
        quiz_starter: { name: 'Curious Mind', description: 'Complete your first quiz in Quiz Zone' },
        quiz_sharp_90: { name: 'Sharp Recall', description: 'Score 90%+ on a quiz of 5+ questions' },
        quiz_daily_5: { name: 'Daily Challenger', description: 'Complete 5 Daily Quizzes' },
        quiz_explorer_5: { name: 'Knowledge Explorer', description: 'Practice across 5 different quiz categories' },
        quiz_master_10: { name: 'Quiz Builder', description: 'Complete 10 quizzes' },
        quiz_scholar_25: { name: 'Quiz Scholar', description: 'Complete 25 quizzes across subjects' },
        routine_builder: { name: 'Routine Architect', description: 'Complete at least 3 daily routine blocks' },
        reflection_7: { name: 'Mindful Journaler', description: 'Write 7 daily self-reflections' },
        skill_explorer: { name: 'Balanced Grower', description: 'Complete 3 club, sports, arts, or competition activities' },
        level_5_discipline: { name: 'Rising Disciplined', description: 'Reach Level 5 through consistent growth' },
        all_rounder: { name: 'All-Rounder Student', description: 'Combine 3h study, 3 quizzes, and 2 completed activities' },
        helping_hand: { name: 'Helping Hand', description: 'Complete 1 volunteering or leadership activity' },
        civic_learner: { name: 'Civic Aware', description: 'Answer 10 volunteering & civic quiz questions correctly' },
        community_builder: { name: 'Community Builder', description: 'Complete 3 volunteering or leadership activities' },
        social_guardian: { name: 'Social Guardian', description: 'Complete 5 volunteering or leadership activities' },
        alor_sohojatri: { name: 'আলোর সহযাত্রী (Companion of Light)', description: 'Complete 10 volunteering or leadership acts of service' },
        manobotar_feriwala: { name: 'মানবতার ফেরিওয়ালা (Torchbearer)', description: 'Complete 15 volunteering or leadership acts of service' },
      },
      boards: {
        'Dhaka Board': 'Dhaka Board',
        'Chattogram Board': 'Chattogram Board',
        'Rajshahi Board': 'Rajshahi Board',
        'Cumilla Board': 'Cumilla Board',
        'Jashore Board': 'Jashore Board',
        'Sylhet Board': 'Sylhet Board',
        'Dinajpur Board': 'Dinajpur Board',
        'Barishal Board': 'Barishal Board',
        'Mymensingh Board': 'Mymensingh Board',
        'Madrasah Board': 'Madrasah Board',
        'Technical Board': 'Technical Board',
        'English Medium / Other': 'English Medium / Other',
      },
      grades: {
        'Class 6': 'Class 6',
        'Class 7': 'Class 7',
        'Class 8': 'Class 8',
        'SSC (Class 9-10)': 'SSC (Class 9-10)',
        'HSC (Class 11-12)': 'HSC (Class 11-12)',
        'Admission / University': 'Admission / University',
        Other: 'Other',
      },
    },
    guide: {
      headerTitle: 'How to Use StudyOS',
      subtitle: 'Student Quick-Start Guide & Study Videos',
      youtubeLabel: 'YouTube',
      channelTitle: 'StudyOS Creator Channel',
      channelSubtitle: 'Study tips, exam focus strategies, and student guidance on YouTube.',
      visitChannel: 'Visit YouTube Channel',
      allCategory: 'All',
      playInApp: 'Play in App',
      youtubeLink: 'YouTube',
      curatedEmptyNote:
        'Curated video cards will appear here once specific video URLs from {handle} are added. Use the channel link above to browse videos directly on YouTube anytime.',
      closePlayerAria: 'Close video player',
      offlineEmbedHint: 'Offline or embed blocked?',
      openOnYoutube: 'Open on YouTube',
      quoteText: '“লক্ষ্য যদি স্থির থাকে, তবে পথ তোমাকে খুঁজেই নিবে।”',
      quoteSub: 'Stay Consistent',
      sections: [
        {
          id: 'dashboard',
          title: 'Dashboard, Countdown & Reflections',
          items: [
            {
              bold: 'Study Progress:',
              text: 'Home displays your Level, Rank, Day Streak, total Study Hours, Syllabus Mastery %, Quests Cleared, and Weekly Goal % (calculated against your editable weekly study goal).',
            },
            {
              bold: 'Exam Countdown:',
              text: 'Tap "+ Add Exam", pick an exam type, add an optional subject name, and pick both Date and Time. The nearest exam counts down live.',
            },
            {
              bold: 'Optional Daily Reflection:',
              text: 'Write a quick reflection or kind act anytime. It stays private on your device, is never required, and carries no XP or missed-day penalties.',
            },
          ],
        },
        {
          id: 'pomodoro',
          title: 'Pomodoro, Long Break & Stopwatch',
          items: [
            {
              bold: 'Short & Long Breaks:',
              text: 'Pick Custom (default 25m focus / 5m short break / 15m long break every 4 sessions) or Deep Focus (50m / 10m). Tap the edit icon in the top right to customize durations.',
            },
            {
              bold: 'Subject Tracking & Tab-Safe Timing:',
              text: 'Optionally link any focus or stopwatch session to a syllabus subject. Timers use real timestamps so your progress stays accurate across tabs or screen lock.',
            },
            {
              bold: 'Stopwatch & Session History:',
              text: 'Use Stopwatch for open-ended study (+2 XP/min), tap Stop to save elapsed minutes, and view your recent focus sessions right below the controls.',
            },
          ],
        },
        {
          id: 'syllabus-tasks',
          title: 'Syllabus, Routine & Quests',
          items: [
            {
              bold: 'Your Syllabus:',
              text: 'In Study → Syllabus, add your own subjects and chapters. Each chapter grants +50 XP once, and completing all chapters in a subject grants a +200 XP bonus.',
            },
            {
              bold: 'Routine & Goals:',
              text: 'In Study → Routine, set your own daily/weekly study hour targets and build daily time blocks you can check off each day.',
            },
            {
              bold: 'Active Quests & Revisions:',
              text: 'Add daily tasks on Home (+10/+25/+50 XP; +100 XP once per day when all pending quests are cleared). Completed chapters appear in Stats → Smart Revision Due at 1, 3, 7, and 30 days.',
            },
          ],
        },
        {
          id: 'quiz-zone',
          title: 'Quiz Zone (20 Categories Offline)',
          items: [
            {
              bold: 'Modes & Categories:',
              text: 'Open Study → Quiz or tap Daily Quiz on Home. Explore 20 topic categories, 4 difficulty levels (Easy to Advanced), Random Mixed sets, Wrong Answer Review, and Completed Quiz Review—100% offline.',
            },
            {
              bold: 'Verified Answers & Sources:',
              text: 'Submit each answer to immediately see the correct option, explanation, source reference, and whether the item is a verified fact or general guidance.',
            },
            {
              bold: 'Balanced XP & No Penalties:',
              text: 'Daily Quiz awards +30 XP once per day (+10 XP bonus at 80%+). Practice awards +15 XP up to 3 times daily, while Wrong Answer Review is penalty-free and never awards extra XP.',
            },
          ],
        },
        {
          id: 'gamification',
          title: 'XP, Streaks & 24 Achievements',
          items: [
            {
              bold: 'Levels & Ranks:',
              text: 'Every 1,000 XP increases your Level and unlocks higher Ranks in Stats.',
            },
            {
              bold: 'Daily Streaks:',
              text: 'Any qualifying study activity (focus session, chapter, quest, quiz, review, or completed activity) updates your local-date Day Streak once per day. An available Streak Freeze protects a 1-day gap automatically.',
            },
            {
              bold: 'Categorized Badges:',
              text: 'Unlock 24 badges across Study, Quiz, Personal Growth, and Volunteering & Social Service (including আলোর সহযাত্রী and মানবতার ফেরিওয়ালা) with live progress bars in Stats.',
            },
          ],
        },
        {
          id: 'extracurricular',
          title: 'Extracurricular & Donation Log',
          items: [
            {
              bold: 'Activities & Advisory Goals:',
              text: 'In Study → Activities, track clubs, sports, volunteering, arts, or competitions with status and optional hours. Set an advisory weekly goal; StudyOS shows gentle reminders to help balance study and activities without blocking you.',
            },
            {
              bold: 'Private Donation Log:',
              text: 'Choose the Donation category to record a private personal note (date, type, optional amount, note). StudyOS never collects or processes payments and does not award XP for donations.',
            },
          ],
        },
        {
          id: 'navigation-settings',
          title: 'Theme Studio, Stats, Privacy & Dev',
          items: [
            {
              bold: 'Student Info & Privacy (Stats Tab):',
              text: 'Open Stats → Student Info to optionally set your display name, board, class/grade, and academic year, manage private local support drafts, or reset device progress. Every feature works in Guest Mode even if left blank.',
            },
            {
              bold: 'Theme Studio & Language (Dev Tab):',
              text: 'Open Dev to customize Light/Dark/System appearance, 6 preset themes, custom Primary & Accent colors, install the offline PWA app, or switch between Bengali and English anytime.',
            },
            {
              bold: 'Community & Leaderboard Consent:',
              text: 'In Stats → Community, Leaderboard opt-in is off by default and offline-only until a verified backend is connected. No personal details, quiz history, aid drafts, or private logs are ever exposed publicly.',
            },
          ],
        },
      ],
    },
    developer: {
      headerTitle: 'Developer & Settings',
      languageTitle: 'Language / ভাষা',
      languageSub: 'Choose your preferred language (saved on this device)',
      bengaliOption: 'বাংলা (Bengali)',
      englishOption: 'English',
      languageSavedToast: 'Language changed to English',
      name: 'Abdullah Al Mamun',
      role: 'Founder & Developer · StudyOS',
      tagline:
        'Student developer from Bangladesh focused on building calm, accessible, and distraction-free study tools that work reliably even offline.',
      facebookBtn: 'Facebook',
      whatsappBtn: 'WhatsApp',
      youtubeBtn: 'YouTube',
      copiedIdBadge: 'Copied',
      bioTitle: 'Developer Biography',
      bioBody:
        'Abdullah started building StudyOS to solve a daily student challenge: keeping focus sessions, syllabus chapters, exam dates, and balanced routines together in one lightweight tool without noisy feeds, forced sign-ups, or heavy internet usage.',
      storyTitle: 'The StudyOS Story',
      storyBody:
        'Many students in Bangladesh study on limited mobile data or shared devices. StudyOS was designed from day one as an offline-first workspace so you can open it instantly, stay in Guest Mode, and focus on what actually moves your preparation forward.',
      projectDescTitle: 'About StudyOS',
      projectDescBody:
        'StudyOS is a free, technology-based educational volunteering initiative designed to help students organize their studies, build consistent learning habits and monitor their academic progress. It provides study planning, syllabus and chapter tracking, Pomodoro focus sessions, quizzes, revision support, notes and gamified achievements in both Bengali and English. The main goal is to make studying more organized, engaging and accessible, especially for students who cannot afford expensive educational tools.',
      missionTitle: 'Project Mission',
      missionBody:
        'Making organized, engaging and accessible learning support available to students through a free digital platform.',
      visionTitle: 'Vision',
      visionBody:
        'Build a trustworthy, student-first study ecosystem for Bangladesh where optional community features remain privacy-preserving, consent-driven, and transparent.',
      projectInfoTitle: 'Project Information',
      projectInfoSub: 'Category, architecture & public contact details',
      appLabel: 'Project Name',
      appValue: 'StudyOS',
      categoryLabel: 'Project Category',
      categoryValue: 'Educational Technology & Digital Volunteering',
      founderLabel: 'Founder & Developer',
      accessModeLabel: 'Access Mode',
      accessModeValue: 'Free · Guest Mode & Offline-First',
      techLabel: 'Technology',
      techValue: 'React, TypeScript & Vite',
      publicContactLabel: 'Public Contact',
      facebookLink: 'Facebook',
      whatsappLink: 'WhatsApp',
      youtubeLink: 'YouTube',
      statsRedirectNotice: 'Looking for your Student Profile, Study Stats, Local Support Drafts, or Leaderboard preferences? Open the',
      statsTabName: 'Stats',
    },
    quickTips: QUICK_TIPS_TRANSLATIONS.en,
    community: COMMUNITY_TRANSLATIONS.en,
    planner: PLANNER_TRANSLATIONS.en,
    character: CHARACTER_TRANSLATIONS.en,
  },
  bn: {
    app: {
      loading: 'StudyOS চালু হচ্ছে...',
      xpToastStreakFreeze: '+{amount} XP: {reason} • চিন্তা নেই! স্ট্রিক সুরক্ষা তোমার ধারাবাহিকতা ধরে রেখেছে।',
      xpToastStreakUpdated: '+{amount} XP: {reason} • দারুণ! তোমার শেখার যাত্রার ধারাবাহিকতা আরও এক দিন বাড়ল!',
      xpToastSimple: '+{amount} XP: {reason}',
      focusCompleteToast: '+{xp} XP: দারুণ মনোযোগ! পড়াশোনার আরেকটি চ্যালেঞ্জ জয় করেছ—এখন একটু বিরতি নাও।',
      breakCompleteToast: 'বিরতি শেষ! সতেজ মনে আবার শেখার যাত্রা শুরু করো।',
      longBreakCompleteToast: 'দীর্ঘ বিরতি শেষ! সতেজ মনে নিজের লক্ষ্য অর্জনে এগিয়ে চলো।',
      achievementUnlockedToast: '🏆 মাইলফলক অর্জিত: {name} (+{xp} XP)',
    },
    pwa: {
      offlineBanner: 'অফলাইন মোড চালু — আপনার পড়াশোনার টুল, কুইজ ও ডেটা সচল রয়েছে।',
      installedBadge: 'StudyOS অ্যাপটি এই ডিভাইসে ইনস্টল করা আছে',
      browserMenuHint: 'অফলাইনে ব্যবহারের জন্য ব্রাউজার মেনু থেকে "Install app" বা "Add to Home Screen" বেছে নিন।',
      installAction: 'অ্যাপ ইনস্টল',
      installAppButton: 'StudyOS অফলাইন অ্যাপ ইনস্টল করুন',
      iosTitle: 'iPhone / iPad-এ StudyOS ইনস্টল',
      iosStep1: 'Safari-এর Share আইকনে ট্যাপ করুন।',
      iosStep2: 'নিচে স্ক্রল করে "Add to Home Screen" বেছে নিন।',
      iosStep3: 'অফলাইনে ফুল-স্ক্রিন অ্যাপ হিসেবে ব্যবহার করতে "Add" চাপুন।',
      gotIt: 'বুঝেছি',
    },
    theme: {
      title: 'থিম স্টুডিও',
      subtitle: 'লাইট/ডার্ক মোড, প্রিসেট থিম ও পছন্দসই রঙ নির্বাচন করুন',
      reset: 'রিসেট',
      appearanceLabel: 'থিমের ধরন',
      presetsLabel: 'থিম প্রিসেট',
      primaryColorLabel: 'প্রাইমারি রঙ',
      accentColorLabel: 'অ্যাকসেন্ট রঙ',
      livePreview: 'লাইভ প্রিভিউ',
      savedOfflineNote: 'ডিভাইসে সংরক্ষিত থাকে',
      sampleButton: 'ফোকাস শুরু',
      modes: {
        light: 'লাইট',
        dark: 'ডার্ক',
        system: 'সিস্টেম',
      },
      presets: {
        ocean: 'ওশান ব্লু',
        forest: 'ফরেস্ট গ্রিন',
        royal: 'রয়্যাল পার্পল',
        sunset: 'সানসেট অরেঞ্জ',
        rose: 'রোজ পিংক',
        midnight: 'মিডনাইট ডার্ক',
      },
    },
    nav: {
      dashboard: 'হোম',
      syllabus: 'পড়াশোনা',
      focus: 'ফোকাস',
      community: 'কমিউনিটি',
      guide: 'টিপস',
      analytics: 'স্ট্যাটস',
      settings: 'ডেভ',
    },
    settings: {
      backBtn: 'পেছনে',
      headerTitle: 'অ্যাপ সেটিংস',
      headerSubtitle: 'অফলাইন স্টুডেন্ট ওএস',
      pwaSectionTitle: 'অফলাইন PWA অ্যাপ',
      pwaSectionSub: 'যেকোনো সময় ১০০% অফলাইন ব্যবহারের জন্য StudyOS ইনস্টল করুন',
      dataManageHint: 'আপনার ডেটা এই ডিভাইসেই সম্পূর্ণ সুরক্ষিত ও ব্যক্তিগত থাকে। Stats থেকে যেকোনো সময় রিসেট করতে পারেন।',
      openAria: 'অ্যাপ সেটিংস ও ভাষা',
      shortLabel: 'সেটিংস',
    },
    common: {
      save: 'সংরক্ষণ',
      cancel: 'বাতিল',
      confirm: 'নিশ্চিত করুন',
      delete: 'মুছুন',
      edit: 'সম্পাদনা',
      close: 'বন্ধ করুন',
      add: 'যোগ করুন',
      apply: 'প্রয়োগ করুন',
      optional: 'ঐচ্ছিক',
      notSet: 'সেট করা নেই',
      backToDashboard: 'ড্যাশবোর্ডে ফিরুন',
      status: 'অবস্থা',
      done: 'সম্পন্ন',
      reset: 'রিসেট',
      daysShort: 'দিন',
      hoursShort: 'ঘণ্টা',
      minsShort: 'মি.',
      secsShort: 'সে.',
    },
    levelUp: {
      title: 'অভিনন্দন! নতুন লেভেল জয়!',
      lvlPrefix: 'লেভেল',
      rankUnlocked: 'নতুন মাইলফলক অর্জিত',
      tapToContinue: 'চালিয়ে যেতে ট্যাপ করুন',
      advancing: 'পড়াশোনার চ্যালেঞ্জ জয় করো, নিজের লক্ষ্য অর্জনে এগিয়ে চলো।',
    },
    countdown: {
      removeAria: 'পরীক্ষা মুছুন',
      days: 'দিন',
      hours: 'ঘণ্টা',
      mins: 'মিনিট',
      secs: 'সেকেন্ড',
      examStarted: 'পরীক্ষা শুরু হয়েছে',
      upcomingSoon: 'খুব কাছেই পরীক্ষা',
      upcomingExam: 'আসন্ন পরীক্ষা',
      finalStretch: 'শেষ প্রস্তুতি',
      stayConsistent: 'ধারাবাহিক থাকুন ⚡',
    },
    quests: {
      activeQuests: 'আজকের শেখার লক্ষ্য',
      subtitle: 'দৈনিক লক্ষ্য, অগ্রগতি ও XP অর্জন',
      newTarget: 'নতুন লক্ষ্য',
      placeholder: 'আজকের একটি পড়ার লক্ষ্য লিখুন...',
      empty: 'এখনো কোনো লক্ষ্য বাকি নেই। আজকের ছোট একটি লক্ষ্য যোগ করো!',
      completedToday: 'আজ সম্পন্ন হয়েছে',
      doneBadge: 'সম্পন্ন',
      enterTaskError: 'আগে একটি পড়ার লক্ষ্য লিখুন',
      questAdded: 'শেখার যাত্রায় নতুন লক্ষ্য যোগ হয়েছে!',
      questReasonPrefix: 'লক্ষ্য',
      dailyClearedReason: 'আজকের সব লক্ষ্য জয় করেছ! অসাধারণ অগ্রগতি 🏆',
      deleteAriaPrefix: 'লক্ষ্য মুছুন',
      difficulty: {
        easy: 'সহজ',
        medium: 'মাঝারি',
        hard: 'কঠিন',
      },
    },
    dashboard: {
      defaultName: 'শেখার যোদ্ধা',
      activeBadge: 'শেখার যাত্রা • লক্ষ্য ও অগ্রগতি',
      welcomeBack: 'স্বাগতম,',
      lvlShort: 'লেভেল',
      toNextLevel: 'পরবর্তী লেভেলে',
      dayStreak: 'দিনের স্ট্রিক',
      xpUnit: 'XP',
      studyDuration: 'মোট পড়াশোনা',
      hoursUnit: 'ঘণ্টা',
      syllabusMastery: 'সিলেবাস অগ্রগতি',
      questsCleared: 'সম্পন্ন লক্ষ্য',
      totalUnit: 'টি',
      weeklyGoal: 'সাপ্তাহিক লক্ষ্য',
      ofTarget: 'লক্ষ্য:',
      examCountdown: 'পরীক্ষার কাউন্টডাউন',
      addExam: '+ পরীক্ষা যোগ করুন',
      examType: 'পরীক্ষার ধরন',
      selectExamType: '— পরীক্ষার ধরন বেছে নিন —',
      examGroups: {
        board: '🎓 বোর্ড পরীক্ষা',
        term: '📅 বার্ষিক ও টার্ম পরীক্ষা',
        test: '✍️ টেস্ট ও মডেল পরীক্ষা',
        other: '📝 অন্যান্য পরীক্ষা',
        custom: '✏️ কাস্টম',
      },
      examTypes: {
        'HSC Exam': 'HSC পরীক্ষা',
        'SSC Exam': 'SSC পরীক্ষা',
        'Board Exam': 'বোর্ড পরীক্ষা',
        'JSC Exam': 'JSC পরীক্ষা',
        'PEC Exam': 'PEC পরীক্ষা',
        'Half Yearly Exam': 'অর্ধবার্ষিক পরীক্ষা',
        'Year Final Exam': 'বর্ষসমাপনী পরীক্ষা',
        'Annual Exam': 'বার্ষিক পরীক্ষা',
        'First Term Exam': 'প্রথম সাময়িক পরীক্ষা',
        'Second Term Exam': 'দ্বিতীয় সাময়িক পরীক্ষা',
        'Mid Term Exam': 'মিড-টার্ম পরীক্ষা',
        'Final Term Exam': 'ফাইনাল টার্ম পরীক্ষা',
        'Third Term Exam': 'তৃতীয় সাময়িক পরীক্ষা',
        'Test Exam': 'টেস্ট পরীক্ষা',
        'Pre-Test Exam': 'প্রি-টেস্ট পরীক্ষা',
        'Model Test': 'মডেল টেস্ট',
        'Trial Test': 'ট্রায়াল টেস্ট',
        'Mock Test': 'মক টেস্ট',
        'Selection Test': 'সিলেকশন টেস্ট',
        'Class Test': 'ক্লাস টেস্ট',
        'Viva Exam': 'ভাইভা পরীক্ষা',
        'Practical Exam': 'ব্যবহারিক পরীক্ষা',
        'Oral Exam': 'মৌখিক পরীক্ষা',
        Quiz: 'কুইজ',
        custom: '✏️ নিজে লিখুন (Custom)',
      },
      examNameRequiredLabel: 'পরীক্ষার নাম লিখুন *',
      subjectOptionalLabel: 'বিষয়ের নাম (ঐচ্ছিক)',
      examNamePlaceholder: 'যেমন: পদার্থবিজ্ঞান বিশেষ টেস্ট...',
      subjectPlaceholder: 'যেমন: পদার্থবিজ্ঞান ১ম পত্র...',
      dateAndTime: 'তারিখ ও সময়',
      preview: 'প্রিভিউ',
      saveExam: 'পরীক্ষা সংরক্ষণ করুন',
      noUpcomingExams: 'কোনো আসন্ন পরীক্ষা নেই',
      tapAddExam: 'কাউন্টডাউন সেট করতে "+ পরীক্ষা যোগ করুন" ট্যাপ করুন',
      moreUpcoming: 'আরও আসন্ন পরীক্ষা',
      removeExamAria: 'মুছুন',
      selectExamTypeError: 'অনুগ্রহ করে পরীক্ষার ধরন নির্বাচন করুন',
      enterExamNameError: 'অনুগ্রহ করে পরীক্ষার নাম লিখুন',
      selectDateError: 'তারিখ নির্বাচন করুন',
      selectTimeError: 'সময় নির্বাচন করুন',
      invalidDateTimeError: 'সঠিক তারিখ ও সময় দিন',
      examScheduledReason: 'পরীক্ষা যুক্ত হয়েছে',
      examAddedSuccess: 'কাউন্টডাউনে পরীক্ষা যোগ হয়েছে!',
      dailyReflectionTitle: 'দৈনিক ভাবনা / ভালো কাজ (ঐচ্ছিক)',
      dailyReflectionSub: 'একান্ত ব্যক্তিগত নোট — কোনো পয়েন্ট বা বাধ্যবাধকতা নেই',
      reflectionPlaceholder: 'আজকের ভালো কাজ বা ছোট একটি ভাবনা লিখুন...',
      reflectionHide: 'লুকান',
      reflectionNotes: 'নোটসমূহ',
      deleteReflectionAria: 'নোট মুছুন',
      reflectionSaved: 'নোটটি শুধু আপনার ডিভাইসে সংরক্ষিত হয়েছে',
      quickRoutineTitle: 'দৈনিক রুটিন ও লক্ষ্য',
      quickRoutineEmpty: 'আপনার দৈনিক রুটিন ও পড়ার লক্ষ্য সেট করুন',
      quickRoutineCount: 'আজ {total}টির মধ্যে {done}টি রুটিন সম্পন্ন',
      quickExtraTitle: 'সহশিক্ষা কার্যক্রম ও লগ',
      quickExtraEmpty: 'ক্লাব, খেলাধুলা, স্বেচ্ছাসেবা বা ব্যক্তিগত দান রেকর্ড করুন',
      quickExtraCount: '{total}টির মধ্যে {done}টি কার্যক্রম সম্পন্ন',
      quickQuizTitle: 'কুইজ জোন (অফলাইন)',
      quickQuizDone: 'আজকের কুইজ শেষ · মোট {count}টি কুইজ সম্পন্ন',
      quickQuizReady: 'আজকের কুইজ প্রস্তুত · ইংরেজি, বাংলাদেশ, স্বেচ্ছাসেবা ও সাধারণ জ্ঞান',
      quickAnalyticsTitle: 'পড়াশোনার পরিসংখ্যান',
      quickAnalyticsSub: 'সাপ্তাহিক ঘণ্টা, অর্জন ও রিভিশন',
      visionTagline: 'পড়াশোনার চ্যালেঞ্জ জয় করো, নিজের লক্ষ্য অর্জনে এগিয়ে চলো।',
      todayOverviewTitle: 'আজকের অগ্রগতি',
      todayFocusLabel: 'আজ পড়া হয়েছে (লক্ষ্য: {goal} ঘণ্টা)',
      focusShortcut: 'ফোকাস শুরু',
      dailyQuizShortcut: 'দৈনিক কুইজ',
      revisionDueCount: '{count}টি রিভিশন বাকি',
      weakSubjectsCount: '{count}টি দুর্বল বিষয়',
      recentBadgesTitle: 'সাম্প্রতিক মাইলফলক ব্যাজ',
      noBadgesYet: 'একটি লক্ষ্য পূরণ, ফোকাস সেশন বা কুইজের মাধ্যমে তোমার প্রথম মাইলফলক ব্যাজ অর্জন করো।',
      journeyTitle: 'আমার শেখার যাত্রা',
      journeyTasksToday: 'আজ {done}টি লক্ষ্য সম্পন্ন',
      journeyStreakActive: 'টানা {streak} দিনের ধারাবাহিকতা! প্রতিটি ছোট পদক্ষেপেই চ্যালেঞ্জ জয়।',
      journeyFreshStart: 'কোনো দিন বিরতি পড়েছে? চিন্তা নেই—আজ থেকেই নতুন উদ্যমে একটি ছোট লক্ষ্য নিয়ে এগিয়ে চলো।',
      journeyFreezeProtected: '{count}টি স্ট্রিক সুরক্ষা আছে',
      journeyMilestones: '{unlocked}/{total}টি মাইলফলক',
    },
    pomodoro: {
      focusTitle: 'ফোকাস টাইমার',
      stopwatchTitle: 'স্টপওয়াচ',
      configureAria: 'টাইমার সেটিংস',
      pomodoroTab: 'পোমোডোরো',
      stopwatchTab: 'স্টপওয়াচ',
      configTitle: 'টাইমার সময় নির্ধারণ',
      studyLabel: 'পড়া (১–১৮০ মি.)',
      breakLabel: 'সংক্ষিপ্ত বিরতি (১–৬০ মি.)',
      longBreakLabel: 'দীর্ঘ বিরতি (৫–৯০ মি.)',
      longBreakIntervalLabel: 'কত সেশন পরপর দীর্ঘ বিরতি (২–৮)',
      modeStudy: 'পড়া',
      modeBreak: 'সংক্ষিপ্ত বিরতি',
      modeLongBreak: 'দীর্ঘ বিরতি',
      longBreakCounter: 'দীর্ঘ বিরতি বাকি আর {remaining}টি সেশন',
      subjectLabel: 'বিষয় নির্বাচন (ঐচ্ছিক)',
      noSubjectOption: 'সাধারণ পড়া (বিষয় ছাড়া)',
      recentSessionsTitle: 'সাম্প্রতিক ফোকাস সেশন',
      noSessionsYet: 'এখনো কোনো ফোকাস সেশন রেকর্ড করা হয়নি।',
      swRunning: 'চলছে',
      swPaused: 'বিরতিতে',
      swReady: 'প্রস্তুত',
      sessionLabel: 'সেশন #',
      perMinXp: '+২ XP / মিনিট',
      pauseTimerAria: 'টাইমার বিরতি দিন',
      startTimerAria: 'টাইমার চালু করুন',
      resetTimerAria: 'টাইমার রিসেট করুন',
      pauseSwAria: 'স্টপওয়াচ বিরতি দিন',
      startSwAria: 'স্টপওয়াচ চালু করুন',
      stopSwAria: 'স্টপওয়াচ থামিয়ে সেভ করুন',
      customPreset: 'কাস্টম',
      deepPreset: 'ডিপ ফোকাস',
      breakChecklist: 'বিরতির পরামর্শ',
      hydrateTitle: 'পানি পান করুন',
      hydrateDesc: 'এক গ্লাস পানি পান করে সতেজ থাকুন',
      breatheTitle: 'চোখ ও মনের বিশ্রাম',
      breatheDesc: 'কিছুক্ষণ স্ক্রিন থেকে দূরে তাকান ও গভীর শ্বাস নিন',
      studyDurationError: 'পড়ার সময় ১ থেকে ১৮০ মিনিটের মধ্যে হতে হবে',
      breakDurationError: 'সংক্ষিপ্ত বিরতি ১ থেকে ৬০ মিনিটের মধ্যে হতে হবে',
      longBreakDurationError: 'দীর্ঘ বিরতি ৫ থেকে ৯০ মিনিটের মধ্যে হতে হবে',
      settingsSaved: 'টাইমার সেটিংস সংরক্ষিত হয়েছে',
      savedSessionToast: 'চমৎকার অগ্রগতি! {duration} সময়ের পড়া শেখার যাত্রায় যুক্ত হয়েছে।',
      swPersistenceReason: 'স্টপওয়াচ ফোকাস',
      swMinutesReason: 'স্টপওয়াচ ({minutes} মি.)',
      swLoggedReason: 'স্টপওয়াচ সেশন সংরক্ষিত',
      alarmTitle: 'সময় শেষ!',
      focusAlarmDesc: 'পড়ার সময় শেষ! এখন একটি সতেজ বিরতি নিন।',
      breakAlarmDesc: 'বিরতি শেষ! সতেজ মনে আবার পড়া শুরু করুন।',
      breakActivitiesGuideTitle: 'বিরতিতে যা যা করবেন',
      breakActivitiesGuideSub: 'শরীর ও মন সতেজ রাখতে এই স্বাস্থ্যকর অভ্যাসগুলো অনুসরণ করুন:',
      breakStepWater: 'এক গ্লাস পানি পান করুন',
      breakStepWaterDesc: 'পানি পান করলে মস্তিষ্কের ক্লান্তি দূর হয় ও মনোযোগ দ্রুত ফিরে আসে।',
      breakStepEyes: 'চোখ বিশ্রাম দিন (২০-২০-২০ নিয়ম)',
      breakStepEyesDesc: 'বই বা স্ক্রিন থেকে চোখ সরিয়ে ২০ ফুট দূরে ২০ সেকেন্ড তাকিয়ে থাকুন।',
      breakStepStretch: 'হালকা স্ট্রেচিং ও সোজা হয়ে দাঁড়ান',
      breakStepStretchDesc: 'ঘাড়, পিঠ ও হাত প্রসারিত করে জড়তা ও ক্লান্তি দূর করুন।',
      breakStepBreathe: '৫টি গভীর শ্বাস নিন',
      breakStepBreatheDesc: 'ধীরে ধীরে ৪ সেকেন্ড শ্বাস নিন, ৪ সেকেন্ড ধরে রাখুন এবং ধীরে ধীরে ছাড়ুন।',
      breakStepWalk: '১-২ মিনিট একটু হেঁটে আসুন',
      breakStepWalkDesc: 'ঘরে বা বারান্দায় কিছুক্ষণ হাঁটাহাঁটি করলে রক্ত সঞ্চালন বাড়ে ও অলসতা দূর হয়।',
      breakStepNoScreen: 'সোশ্যাল মিডিয়া স্ক্রোল এড়িয়ে চলুন',
      breakStepNoScreenDesc: 'বিরতির সময় সোশ্যাল মিডিয়া স্ক্রোল না করে চোখ ও মনকে শান্ত রাখুন।',
      testAlarmBtn: 'অ্যালার্ম বেল শুনুন',
    },
    study: {
      headers: {
        planner: 'পড়ার প্ল্যানার',
        syllabus: 'পড়ার সিলেবাস',
        routine: 'দৈনিক রুটিন',
        activities: 'সহশিক্ষা কার্যক্রম',
        quiz: 'কুইজ জোন',
      },
      addItemAria: 'নতুন আইটেম যোগ করুন',
      tabs: {
        planner: 'প্ল্যানার',
        syllabus: 'সিলেবাস',
        routine: 'রুটিন',
        activities: 'কার্যক্রম',
        quiz: 'কুইজ',
      },
      syllabus: {
        addNewSubject: 'নতুন বিষয় যোগ করুন',
        subjectPlaceholder: 'বিষয়ের নাম (যেমন: পদার্থবিজ্ঞান)',
        themeColor: 'থিমের রঙ',
        addSubjectBtn: 'বিষয় যোগ করুন',
        helperNote: 'আপনার শ্রেণি বা বোর্ডের সিলেবাস অনুযায়ী নিজের বিষয় ও অধ্যায় যোগ করুন।',
        emptyTitle: 'কোনো বিষয় যোগ করা নেই',
        emptySub: 'অধ্যায় ট্র্যাক করতে একটি নতুন বিষয় যোগ করুন',
        emptyBtn: 'বিষয় যোগ করুন',
        chaptersCount: 'টি অধ্যায়',
        addChapterPlaceholder: 'নতুন অধ্যায় লিখুন...',
        addChapterAria: 'অধ্যায় যোগ করুন',
        deleteChapterAria: 'অধ্যায় মুছুন',
        batchAddTab: 'সংখ্যা দিয়ে যোগ',
        singleAddTab: 'একটি একটি করে',
        batchCountPlaceholder: 'কয়টি অধ্যায় যোগ করবেন? (যেমন: ৫ বা ১০)',
        batchAddBtn: 'অধ্যায়গুলো যোগ করুন',
        editChapterBtn: 'সম্পাদনা',
        saveChapterBtn: 'সংরক্ষণ',
        cancelEditBtn: 'বাতিল',
        completedBadge: 'সম্পন্ন',
        markCompleteAria: 'অধ্যায় সম্পন্ন হিসেবে চিহ্নিত করুন',
        markIncompleteAria: 'অধ্যায় অসম্পূর্ণ করুন',
        batchAddedToast: 'ধারাবাহিকভাবে {count}টি অধ্যায় যোগ করা হয়েছে।',
        deleteSubject: 'বিষয়টি মুছুন',
        deleteSubjectConfirm: '{name} মুছে ফেলবেন?',
        enterSubjectError: 'অনুগ্রহ করে বিষয়ের নাম লিখুন',
        subjectAddedReason: 'নতুন বিষয় যোগ হয়েছে',
        subjectAddedToast: 'নতুন বিষয় যোগ করা হয়েছে!',
        subjectRemovedToast: 'বিষয়টি মুছে ফেলা হয়েছে',
        chapterReasonPrefix: 'অধ্যায় সম্পন্ন',
        subjectMasteredSuffix: '১০০% জয় সম্পন্ন! দারুণ অগ্রগতি!',
        subjectTimeLabel: '{mins} মি. পড়া হয়েছে',
        reviewedCountBadge: 'রিভিশন {count} বার',
        testChapterBtn: 'অধ্যায় পরীক্ষা',
        testChapterTitle: 'অধ্যায়ভিত্তিক অনুশীলন পরীক্ষা',
        noChapterQuestionsTitle: 'এই অধ্যায়ের জন্য এখনো প্রশ্ন যোগ করা হয়নি',
        noChapterQuestionsDesc: 'এই অধ্যায়ের সাথে হুবহু মিল থাকা কোনো প্রশ্ন এখনো অফলাইন প্রশ্নব্যাংকে যুক্ত করা হয়নি। আপনি চাইলে অধ্যায়ের নোট ও সূত্র লিখে পড়াশোনা চালিয়ে যেতে পারেন।',
        chapterTestScore: 'স্কোর: {score}/{total} ({accuracy}%)',
        chapterPassed: 'অধ্যায় পরীক্ষা সম্পন্ন হয়েছে!',
        notesBtn: 'নোট',
        notesTitle: 'অধ্যায়ের নোট ও সূত্র',
        notesPlaceholder: 'এই অধ্যায়ের গুরুত্বপূর্ণ সূত্র, সারসংক্ষেপ, সংজ্ঞা বা পরীক্ষার টিপস লিখে রাখুন...',
        notesSaved: 'অধ্যায়ের নোট ডিভাইসে সংরক্ষিত হয়েছে',
        notesEmpty: 'এখনো কোনো নোট নেই। গুরুত্বপূর্ণ সূত্র বা পয়েন্ট লিখতে ট্যাপ করুন।',
        saveNotes: 'নোট সংরক্ষণ',
        closeNotes: 'বন্ধ করুন',
        questionsMatchedCount: '{count}টি প্রশ্ন পাওয়া গেছে',
      },
      routine: {
        goalsTitle: 'ব্যক্তিগত পড়ার লক্ষ্য',
        goalsSub: 'আপনার সময়সূচি অনুযায়ী যেকোনো সময় পরিবর্তন করুন',
        dailyTarget: 'দৈনিক লক্ষ্য',
        weeklyTarget: 'সাপ্তাহিক লক্ষ্য',
        perDay: 'দিন',
        perWeek: 'সপ্তাহ',
        dailyHoursLabel: 'দৈনিক (ঘণ্টা)',
        weeklyHoursLabel: 'সাপ্তাহিক (ঘণ্টা)',
        saveGoals: 'লক্ষ্য সংরক্ষণ',
        newBlock: 'নতুন রুটিন সময়',
        timeLabel: 'সময়',
        activityLabel: 'কাজ / পড়ার স্লট',
        activityPlaceholder: 'যেমন: সকালের রিভিশন',
        subjectOptionalPlaceholder: 'বিষয় (ঐচ্ছিক)',
        addSlot: 'সময় যোগ করুন',
        emptyTitle: 'এখনো কোনো দৈনিক রুটিন নেই',
        emptySub: 'স্কুল বা কলেজের সময়ের সাথে মিলিয়ে নিজের পড়ার রুটিন তৈরি করুন।',
        emptyBtn: '+ রুটিন যোগ করুন',
        deleteRoutineAria: 'রুটিন মুছুন',
        dailyGoalError: 'দৈনিক লক্ষ্য ০.৫ থেকে ১৬ ঘণ্টার মধ্যে হতে হবে',
        weeklyGoalError: 'সাপ্তাহিক লক্ষ্য ১ থেকে ১১২ ঘণ্টার মধ্যে হতে হবে',
        goalsUpdated: 'পড়ার লক্ষ্য আপডেট হয়েছে',
        routineTitleError: 'রুটিনের কাজের নাম লিখুন',
        routineAdded: 'রুটিন স্লট যোগ হয়েছে',
        routineProgressLabel: 'আজ {total}টির মধ্যে {done}টি সম্পন্ন',
        routineCompletedToast: 'দারুণ! রুটিনের "{title}" সম্পন্ন করেছ—শেখার যাত্রায় আরও এক ধাপ অগ্রগতি!',
      },
      activities: {
        advisoryTitle: 'সাপ্তাহিক সহশিক্ষা লক্ষ্য (পরামর্শমূলক)',
        thisWeek: 'এই সপ্তাহে:',
        suggested: 'প্রস্তাবিত',
        useSuggestedFor: '{grade}-এর জন্য প্রস্তাবিত লক্ষ্য ব্যবহার করুন ({hours} ঘণ্টা/সপ্তাহ)',
        advisoryOverGoal:
          'আপনি এই সপ্তাহে {hours} ঘণ্টা সহশিক্ষা কার্যক্রম লগ করেছেন (যা আপনার {goal} ঘণ্টার পরামর্শমূলক লক্ষ্যের চেয়ে বেশি)। দারুণ আগ্রহ—পড়ার লক্ষ্যের দিকেও খেয়াল রাখুন।',
        advisoryLowStudy:
          'এই সপ্তাহে আপনার পড়াশোনার সময় ({study} ঘণ্টা / {goal} ঘণ্টা) কিছুটা কম। ছোট একটি পোমোডোরো সেশন ভারসাম্য ফিরিয়ে আনতে সাহায্য করবে।',
        advisoryGoalError: 'পরামর্শমূলক লক্ষ্য সপ্তাহে ০.৫ থেকে ৪০ ঘণ্টার মধ্যে হতে হবে',
        advisoryGoalUpdated: 'সহশিক্ষা লক্ষ্য আপডেট হয়েছে',
        recordsLabel: 'মোট রেকর্ড',
        completedLabel: 'সম্পন্ন',
        hoursLabel: 'মোট ঘণ্টা',
        updateRecord: 'রেকর্ড আপডেট করুন',
        logRecord: 'কার্যক্রম বা ব্যক্তিগত দান লগ করুন',
        categoryLabel: 'বিভাগ',
        dateLabel: 'তারিখ',
        donationNotice: 'এটি শুধুই ব্যক্তিগত নোট। StudyOS কোনো টাকা সংগ্রহ বা লেনদেন করে না।',
        donationTypeLabel: 'দানের ধরন',
        titleOptionalLabel: 'শিরোনাম (ঐচ্ছিক)',
        titleOptionalPlaceholder: 'যেমন: পুরোনো পাঠ্যবই',
        amountOptionalLabel: 'পরিমাণ (ঐচ্ছিক)',
        amountOptionalPlaceholder: 'ঐচ্ছিক',
        noteOptionalLabel: 'নোট (ঐচ্ছিক)',
        noteOptionalPlaceholder: 'ব্যক্তিগত নোট...',
        activityNameLabel: 'কার্যক্রমের নাম',
        activityNamePlaceholder: 'যেমন: সায়েন্স ক্লাব বিতর্ক, ফুটবল অনুশীলন',
        statusLabel: 'অবস্থা',
        hoursOptionalLabel: 'সময় (ঘণ্টা, ঐচ্ছিক)',
        hoursOptionalPlaceholder: 'যেমন: ১.৫',
        saveChanges: 'পরিবর্তন সেভ করুন',
        saveRecord: 'রেকর্ড সেভ করুন',
        emptyTitle: 'এখনো কোনো সহশিক্ষা রেকর্ড নেই',
        emptySub: 'ক্লাব, খেলাধুলা, স্বেচ্ছাসেবা বা ব্যক্তিগত দান নোট করুন',
        emptyBtn: '+ কার্যক্রম যোগ করুন',
        privateLogBadge: 'ব্যক্তিগত লগ',
        amountNotePrefix: 'পরিমাণ নোট:',
        removeConfirm: 'এই রেকর্ডটি মুছে ফেলবেন?',
        editAria: 'সম্পাদনা',
        deleteAria: 'মুছুন',
        enterTitleError: 'অনুগ্রহ করে কার্যক্রমের নাম লিখুন',
        selectDateError: 'অনুগ্রহ করে তারিখ নির্বাচন করুন',
        hoursRangeError: 'সময় ০ থেকে ৫০০ ঘণ্টার মধ্যে হতে হবে',
        amountError: 'পরিমাণ ০ বা তার বেশি হতে হবে',
        activityCompletedReason: 'কার্যক্রম সম্পন্ন',
        recordUpdated: 'রেকর্ড আপডেট হয়েছে',
        donationSaved: 'ব্যক্তিগত দান লগ ডিভাইসে সংরক্ষিত হয়েছে',
        activityLogged: 'কার্যক্রম সংরক্ষিত হয়েছে',
        statusUpdated: 'অবস্থা "{status}" করা হয়েছে',
        recordRemoved: 'রেকর্ড মুছে ফেলা হয়েছে',
        categories: {
          Club: 'ক্লাব',
          Sports: 'খেলাধুলা',
          Volunteering: 'স্বেচ্ছাসেবা',
          Competition: 'প্রতিযোগিতা',
          Arts: 'শিল্প ও সংস্কৃতি',
          Leadership: 'নেতৃত্ব',
          Donation: 'দান / সহায়তা',
          Other: 'অন্যান্য',
        },
        statuses: {
          Planned: 'পরিকল্পিত',
          'In Progress': 'চলমান',
          Completed: 'সম্পন্ন',
        },
        donationTypes: {
          'Books / Study Supplies': 'বই / পড়াশোনার সামগ্রী',
          'Charity / Zakat / Sadaqah': 'দান / যাকাত / সাদাকা',
          'Food / Essentials': 'খাবার / নিত্যপ্রয়োজনীয় সামগ্রী',
          'Community Help': 'সমাজসেবায় সহায়তা',
          Other: 'অন্যান্য',
        },
      },
    },
    quiz: {
      quizzesLabel: 'কুইজ',
      accuracyLabel: 'সঠিকতার হার',
      dailyQuizLabel: 'দৈনিক কুইজ',
      doneToday: 'আজ সম্পন্ন',
      ready: 'প্রস্তুত',
      dailyMixHeader: 'দৈনিক কুইজ',
      dailyMixTitle: '৫টি প্রশ্নের মিশ্র চ্যালেঞ্জ',
      dailyMixDesc:
        '২০টি বিষয়ভিত্তিক বিভাগ থেকে ঘুরিয়ে ফিরিয়ে অফলাইন কুইজ। সম্পূর্ণ ঐচ্ছিক ও কোনো শাস্তি নেই — দিনে একবার +৩০ XP (৮০%+ হলে আরও +১০ XP)।',
      startDaily: 'দৈনিক কুইজ শুরু করুন',
      replayDaily: 'দৈনিক কুইজ আবার অনুশীলন করুন',
      categoryPracticeTitle: 'বিষয় ও ধরনভিত্তিক অনুশীলন',
      rewardedLeft: 'অফলাইন কুইজ · আজ আরও {count}টি সেটে XP মিলবে',
      difficultyLabel: 'কঠিনতার স্তর',
      allDifficulty: 'সব স্তর',
      quizLengthLabel: 'প্রশ্নের সংখ্যা',
      questionsReady: '{count}টি প্রশ্ন প্রস্তুত',
      fiveQuestions: '৫টি প্রশ্ন',
      tenQuestionsMixed: '১০টি প্রশ্ন (মিশ্র)',
      startCategoryBtn: '{category} কুইজ শুরু করুন',
      recentQuizzesTitle: 'সাম্প্রতিক স্থানীয় কুইজ',
      storedOnDevice: 'ডিভাইসে সংরক্ষিত · রিভিউ করতে ট্যাপ করুন',
      dailyMixName: 'দৈনিক মিশ্র কুইজ',
      exitBtn: 'বের হন',
      questionProgress: 'প্রশ্ন {current} / {total}',
      submitAnswer: 'উত্তর জমা দিন',
      nextQuestion: 'পরবর্তী প্রশ্ন',
      viewSummary: 'ফলাফল দেখুন',
      correctBadge: 'সঠিক',
      yourPickBadge: 'আপনার উত্তর',
      correctAnswerTitle: 'সঠিক উত্তর!',
      correctOptionWas: 'সঠিক বিকল্প: {letter}',
      verifiedFact: 'যাচাইকৃত তথ্য',
      generalGuidance: 'সাধারণ পরামর্শ',
      sourceLabel: 'সূত্র:',
      dailyCompleteTitle: 'দৈনিক কুইজ সম্পন্ন',
      categoryCompleteTitle: '{category} সম্পন্ন',
      scoreLine: '{total}টির মধ্যে {score}টি সঠিক ({accuracy}%)',
      highAccuracyPraise: 'চমৎকার সঠিকতা — বিষয়গুলো খুব ভালোভাবে মনে রেখেছেন।',
      gentleReviewPraise: 'কোনো পয়েন্ট কাটা যায়নি — নিচের ব্যাখ্যাগুলো দেখে তথ্যগুলো আরও ঝালিয়ে নিন।',
      xpEarnedLine: '+{xp} XP · {reason}',
      tryAnotherSet: 'আরেকটি সেট দিন',
      quizHomeBtn: 'কুইজ হোমে ফিরুন',
      answerReviewTitle: 'উত্তর পর্যালোচনা ও তথ্যসূত্র',
      reviewBadge: 'পুনরায় দেখুন',
      answerLabel: 'সঠিক উত্তর:',
      yourPickLabel: 'আপনার উত্তর:',
      selectOptionError: 'আগে একটি উত্তর বেছে নিন',
      noQuestionsError: 'কোনো কুইজ প্রশ্ন পাওয়া যায়নি',
      noMatchingFilter: 'এই ফিল্টারে এখনো কোনো প্রশ্ন নেই',
      verifiedQuestionsCount: '{count}টি যাচাইকৃত প্রশ্ন',
      accuracySetsLine: '{accuracy}% সঠিক · {sets} সেট',
      dailyRewardedAlreadyReason: 'আজকের দৈনিক কুইজের XP ইতিমধ্যে পাওয়া হয়েছে — ফ্রি অনুশীলন সম্পন্ন',
      dailyCompletedBonusReason: 'দৈনিক কুইজ সম্পন্ন (৮০%+ সঠিকতা বোনাস)',
      dailyCompletedReason: 'দৈনিক কুইজ সম্পন্ন',
      shortPracticeReason: 'সংক্ষিপ্ত অনুশীলন সম্পন্ন',
      practiceCapReachedReason: 'আজকের অনুশীলন XP সীমা (দিনে {cap}বার) পূর্ণ হয়েছে — ফ্রি অনুশীলন চলবে',
      practiceCompletedReason: 'কুইজ অনুশীলন সম্পন্ন',
      wrongReviewCompletedReason: 'ভুল উত্তর পুনরালোচনা সম্পন্ন — প্রস্তুতি আরও শক্তিশালী হয়েছে',
      fifteenQuestions: '১৫টি প্রশ্ন',
      twentyQuestions: '২০টি প্রশ্ন',
      randomMixBtn: 'র‍্যান্ডম মিশ্র কুইজ',
      difficultyModeBtn: 'কঠিনতা অনুযায়ী অনুশীলন',
      wrongReviewBtn: 'ভুল উত্তর রিভিউ ({count})',
      wrongReviewSub: 'আগে যে প্রশ্নগুলো ভুল হয়েছে সেগুলো আবার অনুশীলন করুন (শাস্তি ছাড়া)',
      wrongReviewEmpty: 'এই মুহূর্তে কোনো ভুল প্রশ্ন জমা নেই — দারুণ!',
      questionNavigator: 'প্রশ্ন ন্যাভিগেটর',
      timeTakenLabel: 'সময় লেগেছে: {time}',
      learningTipLabel: 'পড়ার টিপস:',
      recommendationTitle: 'পরবর্তী প্রস্তুতির পরামর্শ',
      recommendationText: '"{category}" বিভাগে (বর্তমান সঠিকতা {accuracy}%) আরও একটি ছোট সেট অনুশীলন করলে দক্ষতা দ্রুত বাড়বে।',
      reviewPastQuizBtn: 'রিভিউ',
      pastQuizTitle: 'সম্পন্ন কুইজের পর্যালোচনা',
      allCategoriesName: 'সব বিভাগ',
      wrongReviewName: 'ভুল উত্তর রিভিউ',
      modeLabels: {
        daily: 'দৈনিক কুইজ',
        practice: 'বিষয়ভিত্তিক অনুশীলন',
        chapter_practice: 'অধ্যায় অনুশীলন',
        difficulty: 'কঠিনতা অনুযায়ী',
        random: 'র‍্যান্ডম মিশ্র',
        wrong_review: 'ভুল উত্তর রিভিউ',
      },
      categories: {
        English: { shortTitle: 'ইংরেজি', subtitle: 'শব্দভান্ডার, গ্রামার ও ভাষা দক্ষতা' },
        'Mathematics & Logic': { shortTitle: 'গণিত ও যুক্তি', subtitle: 'গণিত, যৌক্তিক বিশ্লেষণ ও সমস্যা সমাধান' },
        'Bangladesh & World General Knowledge': { shortTitle: 'বাংলাদেশ ও বিশ্ব সাধারণ জ্ঞান', subtitle: 'ইতিহাস, ভূগোল, ঐতিহ্য ও আন্তর্জাতিক বিষয়াবলি' },
        'ICT & Technology': { shortTitle: 'আইসিটি ও প্রযুক্তি', subtitle: 'কম্পিউটিং, কৃত্রিম বুদ্ধিমত্তা ও সাইবার সুরক্ষা' },
        'Life Skills & Social Responsibility': { shortTitle: 'জীবন দক্ষতা ও নাগরিক দায়িত্ব', subtitle: 'নেতৃত্ব, স্বেচ্ছাসেবা ও আর্থিক সাক্ষরতা' },
        'English Vocabulary and Grammar': { shortTitle: 'ইংরেজি শব্দভান্ডার ও গ্রামার', subtitle: 'সমার্থক, বিপরীত ও ইংরেজি ব্যাকরণ' },
        'Bangladesh General Knowledge': { shortTitle: 'বাংলাদেশ সাধারণ জ্ঞান', subtitle: 'ইতিহাস, সংবিধান, ঐতিহ্য ও নদী' },
        'World General Knowledge': { shortTitle: 'বিশ্ব সাধারণ জ্ঞান', subtitle: 'মহাদেশ, জাতিসংঘ ও বিশ্ব ভূগোল' },
        Science: { shortTitle: 'সাধারণ বিজ্ঞান', subtitle: 'বৈজ্ঞানিক নীতি ও মহাকাশ বিজ্ঞান' },
        Physics: { shortTitle: 'পদার্থবিজ্ঞান', subtitle: 'বল, বিদ্যুৎ, তাপগতি ও আধুনিক পদার্থ' },
        Chemistry: { shortTitle: 'রসায়ন', subtitle: 'পর্যায় সারণি, বন্ধন ও সাম্যাবস্থা' },
        Biology: { shortTitle: 'জীববিজ্ঞান', subtitle: 'কোষ, জিনতত্ত্ব, উদ্ভিদ ও মানবদেহ' },
        Mathematics: { shortTitle: 'গণিত', subtitle: 'বীজগণিত, জ্যামিতি, সমাবেশ ও ক্যালকুলাস' },
        'Technology and Computing': { shortTitle: 'প্রযুক্তি ও কম্পিউটিং', subtitle: 'হার্ডওয়্যার, নেটওয়ার্ক, অ্যালগরিদম ও PWA' },
        'Artificial Intelligence': { shortTitle: 'কৃত্রিম বুদ্ধিমত্তা (AI)', subtitle: 'মেশিন লার্নিং, ট্রান্সফরমার ও মূল্যায়ন' },
        'Cybersecurity and Digital Safety': { shortTitle: 'সাইবার নিরাপত্তা ও সুরক্ষা', subtitle: '2FA, ফিশিং প্রতিরোধ, HTTPS ও OWASP' },
        'Environment and Climate': { shortTitle: 'পরিবেশ ও জলবায়ু', subtitle: 'বায়ুমণ্ডল, সুন্দরবন ও জলবায়ু চুক্তি' },
        'Logical Reasoning': { shortTitle: 'যৌক্তিক বিশ্লেষণ', subtitle: 'প্যাটার্ন, যুক্তিবিদ্যা ও সেট তত্ত্ব' },
        'Problem Solving': { shortTitle: 'সমস্যা সমাধান', subtitle: 'ডিবাগিং, কাজ-সময় ও অগ্রাধিকার নির্ণয়' },
        Leadership: { shortTitle: 'নেতৃত্ব ও দলগঠন', subtitle: 'দলগত কাজ, সেবামূলক নেতৃত্ব ও আস্থা' },
        'Communication Skills': { shortTitle: 'যোগাযোগ দক্ষতা', subtitle: 'মনোযোগী শ্রবণ, স্পষ্টতা ও উপস্থাপনা' },
        'Volunteering and Social Service': { shortTitle: 'স্বেচ্ছাসেবা ও সমাজসেবা', subtitle: 'হেল্পলাইন, রেড ক্রিসেন্ট, স্কাউট ও Sphere' },
        'Human Values and Civic Responsibility': { shortTitle: 'মানবিক মূল্যবোধ ও নাগরিক জ্ঞান', subtitle: 'সততা, সহমর্মিতা ও সাংবিধানিক অধিকার' },
        'Financial Literacy': { shortTitle: 'আর্থিক সাক্ষরতা', subtitle: 'বাজেট, চক্রবৃদ্ধি ও মোবাইল ব্যাংকিং সুরক্ষা' },
        'Entrepreneurship and Innovation': { shortTitle: 'উদ্যোক্তা ও উদ্ভাবন', subtitle: 'সমস্যা শনাক্তকরণ, MVP ও ইউনিট ইকোনমিক্স' },
      },
      difficulties: {
        All: 'সব',
        Easy: 'সহজ',
        Medium: 'মাঝারি',
        Hard: 'কঠিন',
        Advanced: 'উচ্চতর',
      },
    },
    analytics: {
      headerTitle: 'শিক্ষার্থী পরিসংখ্যান',
      tabs: {
        overview: 'একনজরে',
        student: 'শিক্ষার্থী তথ্য',
        community: 'কমিউনিটি',
      },
      currentRank: 'বর্তমান র‍্যাংক',
      levelProgress: 'লেভেল {level} অগ্রগতি',
      studySummaryTitle: 'আপনার পড়াশোনার সারসংক্ষেপ',
      studySummarySub: 'শুধুমাত্র এই ডিভাইসে সংরক্ষিত',
      studyHours: 'পড়ার সময়',
      todayHoursLabel: 'আজ পড়া হয়েছে',
      subjects: 'বিষয়',
      activities: 'কার্যক্রম',
      streakFreezes: 'স্ট্রিক ফ্রিজ',
      subjectBreakdownTitle: 'বিষয়ভিত্তিক অগ্রগতি ও সময়',
      subjectBreakdownEmpty: 'বিষয় যোগ করুন অথবা টাইমারে বিষয় নির্বাচন করে পড়ুন।',
      hoursLoggedShort: '{hours} ঘণ্টা ফোকাস',
      chaptersDoneShort: '{done}/{total} অধ্যায়',
      smartRevisionDue: 'রিভিশনের সময় হয়েছে',
      revisionSchedule: '১দিন • ৩দিন • ৭দিন • ৩০দিন',
      noRevisionsDue: 'আজ রিভিশনের জন্য কোনো অধ্যায় বাকি নেই।',
      daysSinceStudy: '{subject} • {days} দিন আগে পড়া হয়েছিল',
      reviewedBtn: 'রিভিশন শেষ',
      reviewedReason: 'রিভিশন: {chapter}',
      reviewedToast: '"{chapter}" রিভিশন সম্পন্ন হয়েছে',
      needsAttention: 'বেশি মনোযোগ প্রয়োজন',
      allSubjectsGood: 'সব বিষয় ৫০%-এর উপরে (অথবা এখনো বিষয় যোগ করা হয়নি)',
      masteryPercent: '{percent}% সম্পন্ন',
      weeklyStudyHours: 'সাপ্তাহিক পড়ার ঘণ্টা',
      last7Days: 'গত ৭ দিন',
      noWeeklyChart: 'সাপ্তাহিক গ্রাফ দেখতে একটি পোমোডোরো বা স্টপওয়াচ সেশন সম্পন্ন করুন।',
      achievementsTitle: 'অর্জনসমূহ ({unlocked}/{total})',
      achievementCategories: {
        all: 'সব',
        study: 'পড়াশোনা',
        quiz: 'কুইজ',
        personal: 'ব্যক্তিগত',
        volunteering: 'স্বেচ্ছাসেবা',
      },
      rarities: {
        common: 'সাধারণ',
        rare: 'বিরল',
        epic: 'অসাধারণ',
        milestone: 'মাইলফলক',
      },
      unlockedOn: 'অর্জিত: {date}',
      selfReportedNote: 'স্ব-নথিভুক্ত রেকর্ড — স্বাধীনভাবে যাচাইকৃত নয়',
      rankProgression: 'শেখার যাত্রার র‍্যাংক ধাপসমূহ',
      reqLevel: 'প্রয়োজনীয় লেভেল {level}',
      journeyMotto: 'পড়াশোনার চ্যালেঞ্জ জয় করো, নিজের লক্ষ্য অর্জনে এগিয়ে চলো।',
      streakSupportNote: 'একদিন বিরতি পড়লে শেখা হারিয়ে যায় না। স্ট্রিক ফ্রিজ ১ দিনের বিরতি স্বয়ংক্রিয়ভাবে রক্ষা করে।',
      profileTitle: 'শিক্ষার্থীর প্রোফাইল (ঐচ্ছিক)',
      profileSub: 'গেস্ট মোডেই সব কাজ করে — তথ্য শুধু আপনার ডিভাইসে থাকে',
      displayNameLabel: 'প্রদর্শনের নাম',
      displayNamePlaceholder: 'যেমন: আয়েশা, রাফি (ঐচ্ছিক)',
      boardLabel: 'বোর্ড / কারিকুলাম',
      gradeLabel: 'শ্রেণি / স্তর',
      academicYearLabel: 'শিক্ষাবর্ষ',
      academicYearPlaceholder: 'যেমন: ২০২৬ (ঐচ্ছিক)',
      saveStudentInfoBtn: 'শিক্ষার্থীর তথ্য ডিভাইসে সেভ করুন',
      studentInfoSaved: 'শিক্ষার্থীর তথ্য ডিভাইসে সংরক্ষিত হয়েছে',
      supportDraftsTitle: 'স্থানীয় সহায়তা ও মতামত খসড়া',
      supportDraftsSub: 'ব্যক্তিগত নোট — শুধু আপনার ডিভাইসেই থাকে',
      feedbackTab: 'মতামত / সমস্যা',
      aidTab: 'সহায়তা খসড়া (স্থানীয়)',
      aidWarning:
        'StudyOS অফলাইনে চলে এবং কোনো সার্ভারে সংযুক্ত নয়। সহায়তার নোটগুলো শুধু আপনার ডিভাইসে ব্যক্তিগত খসড়া হিসেবে থাকে এবং কোথাও পাঠানো বা প্রকাশ করা হয় না। এখানে ফোন নম্বর, ইমেইল, স্কুলের তথ্য, এনআইডি বা ব্যাংক তথ্য লিখবেন না।',
      aidTopicPlaceholder: 'সহায়তার বিষয় (সংবেদনশীল তথ্য ছাড়া)...',
      feedbackTopicPlaceholder: 'মতামত বা সমস্যার সংক্ষিপ্ত শিরোনাম...',
      aidNotePlaceholder: 'নিজের মনে রাখার জন্য ব্যক্তিগত নোট...',
      feedbackNotePlaceholder: 'আপনার মতামত বা সমস্যার বিবরণ লিখুন...',
      saveLocalDraftBtn: 'স্থানীয় খসড়া সেভ করুন',
      saveNoteLocallyBtn: 'নোট সেভ করুন',
      contactBtn: 'যোগাযোগ',
      privateDraftsCount: 'ব্যক্তিগত খসড়া ({count})',
      savedLocallyNotSubmitted: 'ডিভাইসে সংরক্ষিত (অনলাইনে পাঠানো হয়নি)',
      copyDraftAria: 'খসড়া কপি করুন',
      deleteDraftAria: 'খসড়া মুছুন',
      draftEmptyError: 'আগে একটি বিষয় বা নোট লিখুন',
      draftAidSaved: 'শুধুমাত্র এই ডিভাইসে সংরক্ষিত হয়েছে (অনলাইনে পাঠানো হয়নি)',
      draftFeedbackSaved: 'নোট ডিভাইসে সেভ হয়েছে। পাঠাতে চাইলে যোগাযোগ লিংক ব্যবহার করুন।',
      copiedDraftToast: 'নোট ক্লিপবোর্ডে কপি হয়েছে',
      copyFailedToast: 'স্বয়ংক্রিয়ভাবে কপি হয়নি — ম্যানুয়ালি কপি করুন',
      offlinePrivacyTitle: 'অফলাইন ও গোপনীয়তা',
      offlinePrivacyP1:
        'আপনার ঐচ্ছিক প্রোফাইল, পড়ার সময়, সিলেবাস, রুটিন, লক্ষ্য, সহশিক্ষা, কুইজ ইতিহাস, দৈনিক ভাবনা, ব্যক্তিগত দান লগ ও খসড়া শুধুমাত্র এই ডিভাইসের studyos_user_v2 স্টোরেজে থাকে।',
      offlinePrivacyP2:
        'আপনার ব্যক্তিগত পরিচয়, স্কুলের তথ্য, ফোন নম্বর, ইমেইল বা কোনো খসড়া কখনোই কোথাও প্রকাশ বা আপলোড করা হয় না।',
      resetTitle: 'অগ্রগতি রিসেট',
      resetSub: 'এই ডিভাইস থেকে সব স্থানীয় পড়ার তথ্য মুছুন',
      resetWarning:
        'এটি করলে আপনার XP, স্ট্রিক, বিষয়, রুটিন, টাইমার, প্রোফাইল, কুইজ ও কার্যক্রম ব্রাউজার থেকে স্থায়ীভাবে মুছে যাবে।',
      confirmResetBtn: 'নিশ্চিত রিসেট করুন',
      resetDoneToast: 'স্থানীয় তথ্য রিসেট করা হয়েছে',
      leaderboardConsentTitle: 'লিডারবোর্ড সম্মতি',
      optedInSub: 'অংশগ্রহণে সম্মত (স্থানীয় পছন্দ সংরক্ষিত)',
      optedOutSub: 'ডিফল্টভাবে ব্যক্তিগত (বন্ধ আছে)',
      optedInBtn: 'চালু (সম্মত)',
      optedOutBtn: 'বন্ধ (ব্যক্তিগত)',
      aliasLabel: 'ঐচ্ছিক ছদ্মনাম (কখনো আসল পূর্ণ নাম, ফোন, ইমেইল বা স্কুল দেবেন না)',
      aliasPlaceholder: 'যেমন: DhakaLearner01 (ঐচ্ছিক)',
      saveAliasBtn: 'ছদ্মনাম সেভ করুন',
      optInToast: 'লিডারবোর্ড সম্মতি সংরক্ষিত হয়েছে (অফলাইনে এখনো ব্যক্তিগত)',
      optOutToast: 'লিডারবোর্ড অংশগ্রহণ বন্ধ করা হয়েছে (ব্যক্তিগত)',
      aliasSavedToast: 'ছদ্মনাম ডিভাইসে সংরক্ষিত হয়েছে',
      yourStandingTitle: 'আপনার স্থানীয় অবস্থান',
      yourStandingSub: 'শুধুমাত্র আপনার প্রকৃত স্থানীয় সেশন থেকে হিসাবকৃত',
      totalXp: 'মোট XP',
      levelLabel: 'লেভেল',
      dayStreakLabel: 'দিনের স্ট্রিক',
      communityStatsTitle: 'লিডারবোর্ড ও কমিউনিটি পরিসংখ্যান',
      offlineModeSub: 'অফলাইন / স্থানীয় মোড',
      noBackendBadge: 'সার্ভার সংযুক্ত নয়',
      noLiveRankingsTitle: 'লাইভ কমিউনিটি র‍্যাংকিং এখনো চালু নয়',
      noLiveRankingsBody:
        'StudyOS বর্তমানে সম্পূর্ণ অফলাইনে চলছে এবং কোনো শেয়ার্ড ডাটাবেস যুক্ত নেই। তাই দেখানোর মতো যাচাইকৃত কমিউনিটি পরিসংখ্যান বা অন্য শিক্ষার্থীর তথ্য নেই। StudyOS কখনোই ভুয়া বা নকল র‍্যাংকিং দেখায় না।',
      privacyRulesTitle: 'গোপনীয়তা ও অনুমোদন নীতিমালা',
      privacyRule1: 'অ্যাকাউন্ট ছাড়াই বা লিডারবোর্ডে যুক্ত না হয়েও গেস্ট মোডে সব ফিচার ব্যবহার করা যাবে।',
      privacyRule2:
        'ব্যক্তিগত তথ্য (প্রোফাইল, ইমেইল, ফোন, স্কুল, কুইজ ইতিহাস, খসড়া, ভাবনা ও দান লগ) কখনোই জনসমক্ষে প্রকাশ করা হয় না।',
      privacyRule3:
        'ভবিষ্যতে কমিউনিটি পরিসংখ্যান, লিডারবোর্ড বা অ্যাডমিন পরিচালনা চালু হলে তার জন্য ব্যবহারকারীর স্পষ্ট সম্মতি এবং সুরক্ষিত সার্ভার/ফায়ারবেস অনুমোদন প্রয়োজন হবে।',
      languageCardTitle: 'অ্যাপের ভাষা',
      languageCardSub: 'যেকোনো সময় বাংলা ও ইংরেজি পরিবর্তন করুন',
      dayNames: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
      ranks: {
        1: 'শেখার যাত্রা শুরু',
        5: 'নিয়মিত অভিযাত্রী',
        10: 'লক্ষ্য সন্ধানী',
        20: 'মনোযোগী সাধক',
        35: 'অভ্যাস নির্মাতা',
        50: 'চ্যালেঞ্জ জয়ী',
        75: 'জ্ঞান পথিক',
        100: 'আদর্শ শেখার যোদ্ধা',
      },
      achievements: {
        first_quest: { name: 'মনোযোগী শিক্ষার্থী', description: 'প্রথম পড়ার লক্ষ্য সম্পন্ন করুন' },
        focus_hours_5: { name: 'স্থির মনোযোগ', description: 'মোট ৫ ঘণ্টা ফোকাস পড়াশোনা সম্পন্ন করুন' },
        streak_7: { name: '৭ দিনের ধারাবাহিকতা', description: 'টানা ৭ দিন পড়াশোনা চালিয়ে যান' },
        night_grinder: { name: 'রাতজাগা পড়ুয়া', description: 'রাত ১১টার পর একটি সেশন শেষ করুন' },
        revision_king: { name: 'রিভিশন চ্যাম্পিয়ন', description: '১০টি অধ্যায় বা রিভিশন সম্পন্ন করুন' },
        focus_hours_25: { name: 'গভীর সাধক', description: 'মোট ২৫ ঘণ্টা ফোকাস পড়াশোনা সম্পন্ন করুন' },
        streak_30: { name: '৩০ দিনের শৃঙ্খলা', description: 'টানা ৩০ দিন পড়ার ধারাবাহিকতা বজায় রাখুন' },
        quiz_starter: { name: 'জিজ্ঞাসু মন', description: 'কুইজ জোনে প্রথম কুইজ সম্পন্ন করুন' },
        quiz_sharp_90: { name: 'তীক্ষ্ণ স্মৃতি', description: '৫+ প্রশ্নের কুইজে ৯০%+ সঠিক উত্তর দিন' },
        quiz_daily_5: { name: 'দৈনিক চ্যালেঞ্জার', description: '৫টি দৈনিক কুইজ সম্পন্ন করুন' },
        quiz_explorer_5: { name: 'জ্ঞান অনুসন্ধানী', description: '৫টি ভিন্ন বিভাগে কুইজ অনুশীলন করুন' },
        quiz_master_10: { name: 'কুইজ নির্মাতা', description: 'মোট ১০টি কুইজ সম্পন্ন করুন' },
        quiz_scholar_25: { name: 'কুইজ স্কলার', description: 'বিভিন্ন বিষয়ে মোট ২৫টি কুইজ সম্পন্ন করুন' },
        routine_builder: { name: 'রুটিন স্থপতি', description: 'দৈনিক রুটিনে কমপক্ষে ৩টি স্লট সম্পন্ন করুন' },
        reflection_7: { name: 'সচেতন চিন্তক', description: '৭টি দৈনিক ভাবনা বা নোট লিখুন' },
        skill_explorer: { name: 'সমন্বিত বিকাশ', description: 'ক্লাব, খেলাধুলা, শিল্প বা প্রতিযোগিতায় ৩টি কাজ সম্পন্ন করুন' },
        level_5_discipline: { name: 'উদীয়মান শৃঙ্খলিত', description: 'ধারাবাহিক চর্চায় লেভেল ৫-এ পৌঁছান' },
        all_rounder: { name: 'অলরাউন্ডার শিক্ষার্থী', description: '৩ ঘণ্টা পড়া, ৩টি কুইজ ও ২টি কার্যক্রম সম্পন্ন করুন' },
        helping_hand: { name: 'সহযোগীর হাত', description: 'স্বেচ্ছাসেবা বা নেতৃত্বে ১টি কাজ সম্পন্ন করুন' },
        civic_learner: { name: 'সচেতন নাগরিক', description: 'স্বেচ্ছাসেবা ও নাগরিক জ্ঞানে ১০টি সঠিক উত্তর দিন' },
        community_builder: { name: 'সমাজ গড়ার কারিগর', description: 'স্বেচ্ছাসেবা বা নেতৃত্বে ৩টি কাজ সম্পন্ন করুন' },
        social_guardian: { name: 'সামাজিক অভিভাবক', description: 'স্বেচ্ছাসেবা বা নেতৃত্বে ৫টি কাজ সম্পন্ন করুন' },
        alor_sohojatri: { name: 'আলোর সহযাত্রী', description: 'স্বেচ্ছাসেবা বা নেতৃত্বে ১০টি মানবিক কাজ সম্পন্ন করুন' },
        manobotar_feriwala: { name: 'মানবতার ফেরিওয়ালা', description: 'স্বেচ্ছাসেবা বা নেতৃত্বে ১৫টি মানবিক কাজ সম্পন্ন করুন' },
      },
      boards: {
        'Dhaka Board': 'ঢাকা বোর্ড',
        'Chattogram Board': 'চট্টগ্রাম বোর্ড',
        'Rajshahi Board': 'রাজশাহী বোর্ড',
        'Cumilla Board': 'কুমিল্লা বোর্ড',
        'Jashore Board': 'যশোর বোর্ড',
        'Sylhet Board': 'সিলেট বোর্ড',
        'Dinajpur Board': 'দিনাজপুর বোর্ড',
        'Barishal Board': 'বরিশাল বোর্ড',
        'Mymensingh Board': 'ময়মনসিংহ বোর্ড',
        'Madrasah Board': 'মাদ্রাসা বোর্ড',
        'Technical Board': 'কারিগরি বোর্ড',
        'English Medium / Other': 'ইংলিশ মিডিয়াম / অন্যান্য',
      },
      grades: {
        'Class 6': '৬ষ্ঠ শ্রেণি',
        'Class 7': '৭ম শ্রেণি',
        'Class 8': '৮ম শ্রেণি',
        'SSC (Class 9-10)': 'এসএসসি (৯ম–১০ম শ্রেণি)',
        'HSC (Class 11-12)': 'এইচএসসি (১১শ–১২শ শ্রেণি)',
        'Admission / University': 'ভর্তি পরীক্ষা / বিশ্ববিদ্যালয়',
        Other: 'অন্যান্য',
      },
    },
    guide: {
      headerTitle: 'StudyOS ব্যবহার নির্দেশিকা',
      subtitle: 'শিক্ষার্থীদের সহজ নির্দেশিকা ও শিক্ষামূলক ভিডিও',
      youtubeLabel: 'ইউটিউব',
      channelTitle: 'StudyOS ক্রিয়েটর চ্যানেল',
      channelSubtitle: 'পড়াশোনার টিপস, ফোকাস কৌশল ও শিক্ষার্থীদের জন্য দিকনির্দেশনা।',
      visitChannel: 'ইউটিউব চ্যানেল দেখুন',
      allCategory: 'সবগুলো',
      playInApp: 'অ্যাপেই দেখুন',
      youtubeLink: 'ইউটিউব',
      curatedEmptyNote:
        '{handle} চ্যানেলের নির্দিষ্ট ভিডিও লিংক যোগ করা হলে এখানে ভিডিও কার্ডগুলো দেখা যাবে। আপাতত উপরের লিংকে ক্লিক করে সরাসরি ইউটিউবে ভিডিও দেখতে পারেন।',
      closePlayerAria: 'ভিডিও প্লেয়ার বন্ধ করুন',
      offlineEmbedHint: 'অফলাইন বা প্লেয়ার লোড না হলে?',
      openOnYoutube: 'ইউটিউবে খুলুন',
      quoteText: '“লক্ষ্য যদি স্থির থাকে, তবে পথ তোমাকে খুঁজেই নিবে।”',
      quoteSub: 'ধারাবাহিক থাকুন',
      sections: [
        {
          id: 'dashboard',
          title: 'ড্যাশবোর্ড, কাউন্টডাউন ও দৈনিক ভাবনা',
          items: [
            {
              bold: 'পড়াশোনার অগ্রগতি:',
              text: 'হোম পেজে আপনার লেভেল, র‍্যাংক, দিনের স্ট্রিক, মোট পড়ার ঘণ্টা, সিলেবাস অগ্রগতি %, সম্পন্ন লক্ষ্য এবং সাপ্তাহিক লক্ষ্যের অগ্রগতি দেখা যায়।',
            },
            {
              bold: 'পরীক্ষার কাউন্টডাউন:',
              text: '"+ পরীক্ষা যোগ করুন" ট্যাপ করে পরীক্ষার ধরন, ঐচ্ছিক বিষয়, তারিখ ও সময় দিন। সবচেয়ে কাছের পরীক্ষাটির লাইভ কাউন্টডাউন শুরু হবে।',
            },
            {
              bold: 'ঐচ্ছিক দৈনিক ভাবনা:',
              text: 'যেকোনো সময় একটি ভালো কাজ বা ভাবনা লিখে রাখতে পারেন। এটি শুধু আপনার ডিভাইসে থাকে এবং এতে কোনো বাধ্যবাধকতা বা নম্বর কাটা নেই।',
            },
          ],
        },
        {
          id: 'pomodoro',
          title: 'পোমোডোরো, দীর্ঘ বিরতি ও স্টপওয়াচ',
          items: [
            {
              bold: 'সংক্ষিপ্ত ও দীর্ঘ বিরতি:',
              text: 'কাস্টম (ডিফল্ট ২৫ মি. পড়া / ৫ মি. সংক্ষিপ্ত বিরতি / ৪ সেশন পরপর ১৫ মি. দীর্ঘ বিরতি) অথবা ডিপ ফোকাস (৫০ মি. / ১০ মি.) বেছে নিন। উপরের এডিট আইকন থেকে নিজের মতো সময় সেট করা যায়।',
            },
            {
              bold: 'বিষয় নির্বাচন ও ট্যাব-সুরক্ষিত সময়:',
              text: 'যেকোনো সেশনের আগে সিলেবাসের বিষয় নির্বাচন করে পড়তে পারেন। টাইমার রিয়েল টাইমস্ট্যাম্প ব্যবহার করে, তাই ট্যাব পাল্টালেও সঠিক হিসাব থাকে।',
            },
            {
              bold: 'স্টপওয়াচ ও সেশন ইতিহাস:',
              text: 'খোলা সময়ের পড়ার জন্য স্টপওয়াচ ব্যবহার করুন (প্রতি মিনিটে +২ XP), লাল স্টপ বাটনে সেভ করুন এবং নিচে সাম্প্রতিক ফোকাস সেশনের তালিকা দেখুন।',
            },
          ],
        },
        {
          id: 'syllabus-tasks',
          title: 'সিলেবাস, রুটিন ও দৈনিক লক্ষ্য',
          items: [
            {
              bold: 'আপনার সিলেবাস:',
              text: 'পড়াশোনা → সিলেবাসে নিজের বিষয় ও অধ্যায় যোগ করুন। প্রতিটি অধ্যায় শেষ করলে একবার +৫০ XP এবং পুরো বিষয় শেষ হলে +২০০ XP বোনাস পাওয়া যায়।',
            },
            {
              bold: 'রুটিন ও লক্ষ্য:',
              text: 'পড়াশোনা → রুটিনে দৈনিক ও সাপ্তাহিক পড়ার লক্ষ্য নির্ধারণ করুন এবং প্রতিদিনের সময়সূচি টিক দিয়ে অনুসরণ করুন।',
            },
            {
              bold: 'সক্রিয় লক্ষ্য ও স্মার্ট রিভিশন:',
              text: 'হোম পেজে দৈনিক লক্ষ্য যোগ করুন (+১০/+২৫/+৫০ XP; সব কাজ শেষ করলে দিনে একবার +১০০ XP)। শেষ করা অধ্যায়গুলো স্ট্যাটস → রিভিশনে ১, ৩, ৭ ও ৩০ দিন পর দেখায়।',
            },
          ],
        },
        {
          id: 'quiz-zone',
          title: 'কুইজ জোন (২০টি বিভাগ — সম্পূর্ণ অফলাইন)',
          items: [
            {
              bold: 'কুইজের ধরন ও বিভাগ:',
              text: 'পড়াশোনা → কুইজ অথবা হোম পেজের দৈনিক কুইজ শর্টকাট খুলুন। ২০টি বিভাগ, ৪টি কঠিনতার স্তর, র‍্যান্ডম কুইজ, ভুল উত্তর রিভিউ এবং আগের কুইজ রিভিউ সবই অফলাইনে চলে।',
            },
            {
              bold: 'ব্যাখ্যা ও তথ্যসূত্র:',
              text: 'উত্তর জমা দেওয়ার সাথে সাথেই সঠিক উত্তর, সংক্ষিপ্ত ব্যাখ্যা, তথ্যসূত্র এবং সেটি যাচাইকৃত তথ্য নাকি সাধারণ পরামর্শ তা দেখা যায়।',
            },
            {
              bold: 'সুষম XP ও শাস্তিহীন অনুশীলন:',
              text: 'দৈনিক কুইজে দিনে একবার +৩০ XP (৮০%+ হলে আরও +১০ XP) এবং অনুশীলনে দিনে সর্বোচ্চ ৩ বার +১৫ XP পাওয়া যায়। ভুল উত্তর রিভিউতে বাড়তি XP বা শাস্তি নেই।',
            },
          ],
        },
        {
          id: 'gamification',
          title: 'XP, স্ট্রিক ও ২৪টি অর্জন',
          items: [
            {
              bold: 'লেভেল ও র‍্যাংক:',
              text: 'প্রতি ১,০০০ XP-তে আপনার লেভেল বাড়ে এবং স্ট্যাটস ট্যাবে নতুন র‍্যাংক আনলক হয়।',
            },
            {
              bold: 'দৈনিক স্ট্রিক:',
              text: 'পড়াশোনা সম্পর্কিত যেকোনো কাজ (ফোকাস সেশন, অধ্যায়, লক্ষ্য, কুইজ, রিভিশন বা সম্পন্ন কার্যক্রম) দিনে একবার স্ট্রিক বাড়ায়। স্ট্রিক ফ্রিজ থাকলে ১ দিনের বিরতি স্বয়ংক্রিয়ভাবে রক্ষা পায়।',
            },
            {
              bold: 'বিভাগভিত্তিক ব্যাজ:',
              text: 'পড়াশোনা, কুইজ, ব্যক্তিগত উন্নয়ন এবং স্বেচ্ছাসেবা ও সমাজসেবায় ("আলোর সহযাত্রী" ও "মানবতার ফেরিওয়ালা"-সহ) মোট ২৪টি ব্যাজ ও লাইভ অগ্রগতি স্ট্যাটস ট্যাবে দেখুন।',
            },
          ],
        },
        {
          id: 'extracurricular',
          title: 'সহশিক্ষা কার্যক্রম ও ব্যক্তিগত দান লগ',
          items: [
            {
              bold: 'কার্যক্রম ও পরামর্শমূলক লক্ষ্য:',
              text: 'পড়াশোনা → কার্যক্রমে ক্লাব, খেলাধুলা, স্বেচ্ছাসেবা, শিল্প বা প্রতিযোগিতার সময় ও অবস্থা লিখুন। অতিরিক্ত চাপ কমাতে StudyOS হালকা পরামর্শ দেখায়, তবে কোনো কাজ আটকায় না।',
            },
            {
              bold: 'ব্যক্তিগত দান লগ:',
              text: 'দান / সহায়তা বিভাগ বেছে নিলে একটি একান্ত ব্যক্তিগত নোট সংরক্ষণ হয়। StudyOS কোনো অর্থ সংগ্রহ করে না এবং দানের জন্য XP দেয় না।',
            },
          ],
        },
        {
          id: 'navigation-settings',
          title: 'থিম স্টুডিও, স্ট্যাটস, গোপনীয়তা ও ডেভ',
          items: [
            {
              bold: 'শিক্ষার্থী তথ্য ও গোপনীয়তা (স্ট্যাটস ট্যাব):',
              text: 'স্ট্যাটস → শিক্ষার্থী তথ্যে গিয়ে ঐচ্ছিক নাম, বোর্ড, শ্রেণি, শিক্ষাবর্ষ, স্থানীয় খসড়া ও রিসেট পরিচালনা করতে পারেন। কোনো তথ্য না দিয়েও গেস্ট মোডে সব ফিচার চলে।',
            },
            {
              bold: 'থিম স্টুডিও ও ভাষা (ডেভ ট্যাব):',
              text: 'ডেভ ট্যাবে গিয়ে লাইট/ডার্ক/সিস্টেম থিম, ৬টি প্রিসেট, নিজের পছন্দের রঙ, অফলাইন PWA ইনস্টল এবং বাংলা-ইংরেজি ভাষা পরিবর্তন করতে পারবেন।',
            },
            {
              bold: 'কমিউনিটি ও লিডারবোর্ড সম্মতি:',
              text: 'স্ট্যাটস → কমিউনিটিতে লিডারবোর্ড সম্মতি ডিফল্টভাবে বন্ধ থাকে। ব্যক্তিগত তথ্য, কুইজ ইতিহাস, খসড়া বা ব্যক্তিগত লগ কখনোই জনসমক্ষে প্রকাশ করা হয় না।',
            },
          ],
        },
      ],
    },
    developer: {
      headerTitle: 'ডেভেলপার ও সেটিংস',
      languageTitle: 'ভাষা / Language',
      languageSub: 'আপনার পছন্দের ভাষা নির্বাচন করুন (ডিভাইসে সংরক্ষিত থাকবে)',
      bengaliOption: 'বাংলা',
      englishOption: 'English (ইংরেজি)',
      languageSavedToast: 'অ্যাপের ভাষা বাংলা করা হয়েছে',
      name: 'আব্দুল্লাহ আল মামুন',
      role: 'প্রতিষ্ঠাতা ও ডেভেলপার · StudyOS',
      tagline:
        'বাংলাদেশের একজন শিক্ষার্থী ডেভেলপার—যিনি সহজ, মনোযোগবান্ধব ও অফলাইন-সক্ষম পড়াশোনার টুল তৈরি করতে কাজ করছেন।',
      facebookBtn: 'ফেসবুক',
      whatsappBtn: 'হোয়াটসঅ্যাপ',
      youtubeBtn: 'ইউটিউব',
      copiedIdBadge: 'কপি হয়েছে',
      bioTitle: 'ডেভেলপার পরিচিতি',
      bioBody:
        'শিক্ষার্থীদের দৈনন্দিন একটি বাস্তব সমস্যা সমাধানের জন্য আব্দুল্লাহ StudyOS তৈরি শুরু করেন—যেন অপ্রয়োজনীয় ফিড, বাধ্যতামূলক সাইন-আপ বা বেশি ইন্টারনেট খরচ ছাড়াই ফোকাস টাইমার, সিলেবাস, পরীক্ষার সময় ও রুটিন একসাথে রাখা যায়।',
      storyTitle: 'StudyOS-এর গল্প',
      storyBody:
        'বাংলাদেশের অনেক শিক্ষার্থী সীমিত মোবাইল ডেটা বা শেয়ার্ড ডিভাইসে পড়াশোনা করে। তাই প্রথম দিন থেকেই StudyOS অফলাইন-ফার্স্ট হিসেবে তৈরি করা হয়েছে, যেন গেস্ট মোডেই যেকোনো সময় খুলে নিরিবিলি পড়াশোনা করা যায়।',
      projectDescTitle: 'StudyOS পরিচিতি',
      projectDescBody:
        'StudyOS হলো একটি সম্পূর্ণ ফ্রি, প্রযুক্তিনির্ভর শিক্ষামূলক স্বেচ্ছাসেবী উদ্যোগ—যা শিক্ষার্থীদের পড়াশোনা গুছিয়ে নিতে, নিয়মিত শেখার অভ্যাস গড়ে তুলতে এবং নিজেদের একাডেমিক অগ্রগতি পর্যবেক্ষণ করতে সাহায্য করে। এতে বাংলা ও ইংরেজি উভয় ভাষায় স্টাডি প্ল্যানিং, সিলেবাস ও অধ্যায় ট্র্যাকিং, পোমোডোরো ফোকাস সেশন, কুইজ, রিভিশন সহায়তা, ব্যক্তিগত নোট এবং গেমিফায়েড অর্জন রয়েছে। এর মূল উদ্দেশ্য হলো পড়াশোনাকে আরও গোছানো, আনন্দদায়ক ও সহজলভ্য করা—বিশেষ করে সেইসব শিক্ষার্থীদের জন্য যারা ব্যয়বহুল শিক্ষামূলক টুল ব্যবহার করতে পারেন না।',
      missionTitle: 'প্রজেক্টের লক্ষ্য (Project Mission)',
      missionBody:
        'একটি সম্পূর্ণ ফ্রি ডিজিটাল প্ল্যাটফর্মের মাধ্যমে শিক্ষার্থীদের জন্য গোছানো, আকর্ষণীয় ও সহজলভ্য শিক্ষাসহায়তা পৌঁছে দেওয়া।',
      visionTitle: 'ভবিষ্যৎ পরিকল্পনা (Vision)',
      visionBody:
        'বাংলাদেশের শিক্ষার্থীদের জন্য একটি নির্ভরযোগ্য ও গোপনীয়তা-সুরক্ষিত শিক্ষাসহায়ক প্ল্যাটফর্ম গড়ে তোলা, যেখানে যেকোনো কমিউনিটি ফিচার থাকবে সম্পূর্ণ সম্মতি-ভিত্তিক ও স্বচ্ছ।',
      projectInfoTitle: 'প্রজেক্ট সম্পর্কিত তথ্য',
      projectInfoSub: 'ক্যাটাগরি, প্রযুক্তিগত কাঠামো ও প্রকাশ্য যোগাযোগের মাধ্যম',
      appLabel: 'প্রজেক্টের নাম',
      appValue: 'StudyOS',
      categoryLabel: 'প্রজেক্ট ক্যাটাগরি',
      categoryValue: 'এডুকেশনাল টেকনোলজি ও ডিজিটাল ভলান্টিয়ারিং',
      founderLabel: 'প্রতিষ্ঠাতা ও ডেভেলপার',
      accessModeLabel: 'ব্যবহারের ধরন',
      accessModeValue: 'সম্পূর্ণ ফ্রি · গেস্ট মোড ও অফলাইন-ফার্স্ট',
      techLabel: 'প্রযুক্তি',
      techValue: 'React, TypeScript ও Vite',
      publicContactLabel: 'প্রকাশ্য যোগাযোগ',
      facebookLink: 'ফেসবুক',
      whatsappLink: 'হোয়াটসঅ্যাপ',
      youtubeLink: 'ইউটিউব',
      statsRedirectNotice: 'আপনার শিক্ষার্থী প্রোফাইল, পড়াশোনার পরিসংখ্যান, স্থানীয় সহায়তা খসড়া বা লিডারবোর্ড সেটিংস খুঁজছেন? অনুগ্রহ করে খুলুন',
      statsTabName: 'স্ট্যাটস ট্যাব',
    },
    quickTips: QUICK_TIPS_TRANSLATIONS.bn,
    community: COMMUNITY_TRANSLATIONS.bn,
    planner: PLANNER_TRANSLATIONS.bn,
    character: CHARACTER_TRANSLATIONS.bn,
  },
};

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : `{${key}}`
  );
}
