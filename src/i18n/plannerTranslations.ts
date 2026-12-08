import { Language } from './types';
import { RecommendedWeekDay, StudyTaskPriority } from '@/types';

export interface PlannerTranslation {
  motto: string;
  subTabs: {
    today: string;
    weekly: string;
    exam: string;
  };
  classSelectorLabel: string;
  classUnsetPrompt: string;
  dailyTimeLabel: string;
  dailyMinutesOption: string;
  customMinutesPlaceholder: string;
  refreshBtn: string;
  sourceBadges: {
    firebase: string;
    offline_cache: string;
    local_preview: string;
  };
  weekdays: Record<RecommendedWeekDay, string>;
  priorities: Record<StudyTaskPriority, string>;
  cardLabels: {
    whenToStudy: string;
    whatToStudy: string;
    howMuchToStudy: string;
    howToComplete: string;
    estimatedTime: string;
    minutesUnit: string;
    stepsTitle: string;
    noStepsFallback: string;
    noTargetAmountFallback: string;
    anytimeHint: string;
  };
  today: {
    title: string;
    subtitle: string;
    dailyLoadLine: string;
    overLimitNotice: string;
    emptyTitle: string;
    emptySub: string;
    emptyLocalPreviewHint: string;
    openPlannerBtn: string;
    completedCountLine: string;
    markDoneBtn: string;
    completedBadge: string;
    taskCompletedReason: string;
    dailyBonusReason: string;
    missedTitle: string;
    missedDesc: string;
    rescheduleMissedBtn: string;
    rescheduledToast: string;
    examItemBadge: string;
  };
  dashboardCard: {
    title: string;
    subtitle: string;
    selectClassPrompt: string;
    viewAllBtn: string;
    emptyForClass: string;
    moreTasksLine: string;
  };
  weekly: {
    title: string;
    subtitle: string;
    weeklyProgressLabel: string;
    tasksProgressCount: string;
    minutesProgressCount: string;
    todayTag: string;
    dayMinutesLine: string;
    overCapacityTag: string;
    noTasksDay: string;
    moveDayLabel: string;
    changeTimeLabel: string;
    moveUpAria: string;
    moveDownAria: string;
    placedUpdatedToast: string;
  };
  exam: {
    title: string;
    subtitle: string;
    honestyDisclaimer: string;
    examTitleLabel: string;
    examTitlePlaceholder: string;
    examDateLabel: string;
    selectTopicsTitle: string;
    selectAllBtn: string;
    clearAllBtn: string;
    noPublishedTopicsHint: string;
    generateBtn: string;
    regenerateBtn: string;
    clearPlanBtn: string;
    clearPlanConfirm: string;
    errMissingDate: string;
    errPastDate: string;
    errNoTopics: string;
    planGeneratedToast: string;
    planClearedToast: string;
    daysLeftLabel: string;
    remainingWorkloadLabel: string;
    completedProgressLabel: string;
    statuses: {
      on_track: string;
      tight: string;
      missed_recovery: string;
      completed: string;
    };
    tightAdvice: string;
    missedBanner: string;
    rescheduleExamMissedBtn: string;
    examRescheduledToast: string;
    todayExamTasksTitle: string;
    noTodayExamTasks: string;
    fullScheduleTitle: string;
    studyKindBadge: string;
    revisionKindBadge: string;
    partBadge: string;
    examTaskDoneReason: string;
  };
  admin: {
    tabLabel: string;
    formTitle: string;
    editTitle: string;
    subtitle: string;
    localSandboxNotice: string;
    classLabel: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    topicLabel: string;
    topicPlaceholder: string;
    titleLabel: string;
    titlePlaceholder: string;
    targetAmountLabel: string;
    targetAmountPlaceholder: string;
    instructionsLabel: string;
    instructionsPlaceholder: string;
    recommendedDayLabel: string;
    recommendedDateLabel: string;
    estimatedMinutesLabel: string;
    priorityLabel: string;
    priorityOptionalNone: string;
    stepsLabel: string;
    stepsPlaceholder: string;
    stepsHint: string;
    publishToggleLabel: string;
    saveTaskBtn: string;
    updateTaskBtn: string;
    resetFormBtn: string;
    filterAllClasses: string;
    emptyList: string;
    publishedBadge: string;
    draftBadge: string;
    publishBtn: string;
    unpublishBtn: string;
    editBtn: string;
    deleteBtn: string;
    deleteConfirm: string;
    savedToast: string;
    publishedToast: string;
    unpublishedToast: string;
    deletedToast: string;
    errRequiredFields: string;
    errPermission: string;
  };
  focusMission: {
    startFocusBtn: string;
    focusNowShort: string;
    activeMissionBadge: string;
    pickMissionLabel: string;
    noMissionOption: string;
    clearMissionBtn: string;
    calmModeNote: string;
    stepsProgress: string;
    targetLabel: string;
    instructionsLabel: string;
    preset10Title: string;
    preset10Sub: string;
    preset15Title: string;
    preset15Sub: string;
    distractedBtn: string;
    distractionTitle: string;
    distractionSub: string;
    distractionReasons: {
      phone: string;
      hard_or_boring: string;
      tired: string;
      noise: string;
      other: string;
    };
    distractionNotePlaceholder: string;
    saveDistractionBtn: string;
    distractionSavedToast: string;
    completeMissionBtn: string;
    honestConfirmTitle: string;
    honestConfirmDesc: string;
    confirmFinishedBtn: string;
    needMoreTimeBtn: string;
    missionCompletedToast: string;
    missionAlreadyDoneBadge: string;
    timerDoneNotice: string;
  };
}

export const PLANNER_TRANSLATIONS: Record<Language, PlannerTranslation> = {
  en: {
    motto: 'Become a Learning Warrior.',
    subTabs: {
      today: 'Today Focus',
      weekly: 'Weekly Plan',
      exam: 'Exam Planner',
    },
    classSelectorLabel: 'Your Class / Grade',
    classUnsetPrompt: 'Select your class to load published study tasks:',
    dailyTimeLabel: 'Daily Study Time',
    dailyMinutesOption: '{mins} min/day',
    customMinutesPlaceholder: 'Custom mins',
    refreshBtn: 'Refresh',
    sourceBadges: {
      firebase: 'Live Class Tasks',
      offline_cache: 'Offline Saved Tasks',
      local_preview: 'Local Preview Only',
    },
    weekdays: {
      any: 'Flexible Day',
      sat: 'Saturday',
      sun: 'Sunday',
      mon: 'Monday',
      tue: 'Tuesday',
      wed: 'Wednesday',
      thu: 'Thursday',
      fri: 'Friday',
    },
    priorities: {
      high: 'High Priority',
      medium: 'Medium Priority',
      low: 'Light Priority',
    },
    cardLabels: {
      whenToStudy: 'When to study',
      whatToStudy: 'What to study',
      howMuchToStudy: 'How much to cover',
      howToComplete: 'How to complete',
      estimatedTime: 'Estimated time',
      minutesUnit: 'mins',
      stepsTitle: 'Steps',
      noStepsFallback: 'Follow the task guidance carefully and check it off once finished.',
      noTargetAmountFallback: 'Complete the assigned chapter or topic portion steadily.',
      anytimeHint: 'Preferred study slot',
    },
    today: {
      title: 'What Should I Study Today?',
      subtitle: 'Step-by-step guidance matched to your class and daily available time.',
      dailyLoadLine: 'Today planned: {planned}m / {limit}m available',
      overLimitNotice: 'Today looks slightly heavy—feel free to move one task to another day in Weekly Plan.',
      emptyTitle: 'No published study tasks for your class today yet',
      emptySub: 'Published admin study tasks for your selected class will appear here automatically. Meanwhile, you can use Syllabus, Focus Timer, or Quizzes.',
      emptyLocalPreviewHint: 'Firebase is not connected on this preview. Published tasks only appear after Firebase setup or local admin preview.',
      openPlannerBtn: 'Open Weekly & Exam Planner',
      completedCountLine: '{done} / {total} completed today',
      markDoneBtn: 'Mark Done',
      completedBadge: 'Completed',
      taskCompletedReason: 'Study Task Completed',
      dailyBonusReason: 'All Today Study Tasks Completed!',
      missedTitle: 'Friendly Catch-Up ({count} missed)',
      missedDesc: 'No worries at all—missing a day happens. Your completed work is safe, and you can reschedule pending tasks smoothly.',
      rescheduleMissedBtn: 'Reschedule Kindly',
      rescheduledToast: 'Moved {count} pending task(s) into your upcoming days!',
      examItemBadge: 'Exam Plan',
    },
    dashboardCard: {
      title: 'What Should I Study Today?',
      subtitle: 'Become a Learning Warrior.',
      selectClassPrompt: 'Choose your class/grade to see published study tasks:',
      viewAllBtn: 'Open Planner',
      emptyForClass: 'No published tasks for {grade} yet. Check your Syllabus or Start Focus!',
      moreTasksLine: '+{count} more tasks in Weekly & Exam Planner',
    },
    weekly: {
      title: '7-Day Weekly Study Plan',
      subtitle: 'Balanced across the week within your daily available time. Reorder or adjust anytime.',
      weeklyProgressLabel: 'Weekly Progress',
      tasksProgressCount: '{done}/{total} tasks',
      minutesProgressCount: '{done}/{total} mins',
      todayTag: 'Today',
      dayMinutesLine: '{planned}m / {limit}m',
      overCapacityTag: 'Slightly tight',
      noTasksDay: 'Light / rest day—or move a task here if needed.',
      moveDayLabel: 'Day',
      changeTimeLabel: 'Time',
      moveUpAria: 'Move task up',
      moveDownAria: 'Move task down',
      placedUpdatedToast: 'Schedule adjusted',
    },
    exam: {
      title: 'Exam Deadline Planner',
      subtitle: 'Pick your exam date and published topics to build a realistic day-by-day prep plan with revision.',
      honestyDisclaimer: 'This planner organizes your study time and revision schedule realistically—it does not predict or guarantee exam marks or results.',
      examTitleLabel: 'Exam Name',
      examTitlePlaceholder: 'e.g. Half-Yearly / SSC Model Test',
      examDateLabel: 'Exam Date',
      selectTopicsTitle: 'Select Admin-Published Topics for {grade}',
      selectAllBtn: 'Select All',
      clearAllBtn: 'Clear',
      noPublishedTopicsHint: 'No published topics are available for {grade} yet. Once tasks are published for this class, you can select them here.',
      generateBtn: 'Build Exam Plan',
      regenerateBtn: 'Update Plan (Keep Completed)',
      clearPlanBtn: 'Clear Plan',
      clearPlanConfirm: 'Clear your current exam schedule?',
      errMissingDate: 'Please select an exam date.',
      errPastDate: 'Please select today or a future exam date.',
      errNoTopics: 'Please select at least one published topic.',
      planGeneratedToast: 'Exam study schedule built! Keep going, Learning Warrior.',
      planClearedToast: 'Exam schedule cleared.',
      daysLeftLabel: '{days} days left',
      remainingWorkloadLabel: '{items} tasks ({mins}m) left',
      completedProgressLabel: '{done}/{total} done',
      statuses: {
        on_track: 'On Track',
        tight: 'Tight Schedule',
        missed_recovery: 'Catch-Up Needed',
        completed: 'All Planned Tasks Done',
      },
      tightAdvice: 'Your remaining workload slightly exceeds your daily minutes before the exam. Consider increasing daily study time or trimming optional topics.',
      missedBanner: '{count} planned item(s) from earlier days are still pending. Your completed progress is preserved—reschedule them forward in one tap.',
      rescheduleExamMissedBtn: 'Reschedule Missed Items',
      examRescheduledToast: 'Rescheduled {count} missed exam item(s) across remaining days.',
      todayExamTasksTitle: "Today's Exam Tasks",
      noTodayExamTasks: 'No exam items scheduled for today.',
      fullScheduleTitle: 'Full Preparation & Revision Schedule',
      studyKindBadge: 'Study',
      revisionKindBadge: 'Revision & Practice',
      partBadge: 'Part {part}/{total}',
      examTaskDoneReason: 'Exam Prep Task Completed',
    },
    admin: {
      tabLabel: 'Study Tasks',
      formTitle: 'Create Study Task',
      editTitle: 'Edit Study Task',
      subtitle: 'Create class-wise guided tasks. Only published tasks are visible to students of that class.',
      localSandboxNotice: 'Local Preview Mode: Tasks saved here stay on this browser only and are NOT shared with all students until Firebase is configured and rules are deployed.',
      classLabel: 'Class / Grade',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'e.g. Mathematics',
      topicLabel: 'Chapter / Topic',
      topicPlaceholder: 'e.g. Chapter 3: Algebraic Expressions',
      titleLabel: 'Task Title',
      titlePlaceholder: 'e.g. Solve Exercise 3.1 Core Problems',
      targetAmountLabel: 'Target Amount (How much)',
      targetAmountPlaceholder: 'e.g. Read 6 pages & solve 8 problems',
      instructionsLabel: 'Simple Instructions',
      instructionsPlaceholder: 'Explain clearly what the student should do and finish...',
      recommendedDayLabel: 'Recommended Day',
      recommendedDateLabel: 'Recommended Date (Optional)',
      estimatedMinutesLabel: 'Estimated Minutes',
      priorityLabel: 'Priority (Optional)',
      priorityOptionalNone: 'None (Default)',
      stepsLabel: 'Step-by-step Guidance (Optional, 1 per line)',
      stepsPlaceholder: 'Read formulas and examples\nSolve 5 practice problems\nCheck answers and note mistakes',
      stepsHint: 'Each line becomes a clear checklist step for the student.',
      publishToggleLabel: 'Publish immediately for students',
      saveTaskBtn: 'Save Study Task',
      updateTaskBtn: 'Update Study Task',
      resetFormBtn: 'Cancel Edit',
      filterAllClasses: 'All Classes',
      emptyList: 'No study tasks created yet.',
      publishedBadge: 'Published',
      draftBadge: 'Draft (Hidden)',
      publishBtn: 'Publish',
      unpublishBtn: 'Unpublish',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      deleteConfirm: 'Delete this study task?',
      savedToast: 'Study task saved!',
      publishedToast: 'Task published for students!',
      unpublishedToast: 'Task unpublished (hidden from students).',
      deletedToast: 'Study task deleted.',
      errRequiredFields: 'Please fill in Subject, Chapter/Topic, Title, and Instructions.',
      errPermission: 'Only an authorized Firebase admin can manage shared study tasks.',
    },
    focusMission: {
      startFocusBtn: 'Start Focus',
      focusNowShort: 'Focus',
      activeMissionBadge: 'Active Study Mission',
      pickMissionLabel: 'Study Mission (Published Task)',
      noMissionOption: 'Free Focus (No specific mission)',
      clearMissionBtn: 'Clear Mission',
      calmModeNote: 'Calm Focus Mode — stay with this single task. Extra tabs are tucked away.',
      stepsProgress: 'Steps ({done}/{total})',
      targetLabel: 'Target',
      instructionsLabel: 'How to complete',
      preset10Title: '10m Easy Start',
      preset10Sub: 'Beginner Boost (10 / 3)',
      preset15Title: '15m Starter',
      preset15Sub: 'Gentle Focus (15 / 5)',
      distractedBtn: 'Got Distracted',
      distractionTitle: 'Pause & Note What Distracted You',
      distractionSub: 'Optional & completely private on your device. Notifying yourself helps build awareness without any penalty.',
      distractionReasons: {
        phone: 'Phone / Social Media',
        hard_or_boring: 'Topic felt hard or boring',
        tired: 'Tired / Low energy',
        noise: 'Noise or interruption',
        other: 'Other reason',
      },
      distractionNotePlaceholder: 'Optional short note (private)...',
      saveDistractionBtn: 'Save Privately & Pause',
      distractionSavedToast: 'Noted privately. Take a breath—you can resume anytime or switch to 10m.',
      completeMissionBtn: 'Complete Mission',
      honestConfirmTitle: 'Did you finish this study task?',
      honestConfirmDesc: 'Finishing the timer rewards your focus time, and marking the task complete is up to your honest check.',
      confirmFinishedBtn: 'Yes, I Finished This Task',
      needMoreTimeBtn: 'Need More Time (Keep Studying)',
      missionCompletedToast: 'Mission completed honestly! Great job staying steady.',
      missionAlreadyDoneBadge: 'Task Completed',
      timerDoneNotice: 'Focus timer finished! Confirm below only if you actually completed the task.',
    },
  },
  bn: {
    motto: 'পড়াশোনার চ্যালেঞ্জ জয় করো, নিজের লক্ষ্য অর্জনে এগিয়ে চলো।',
    subTabs: {
      today: 'আজ কী পড়ব?',
      weekly: 'সাপ্তাহিক প্ল্যান',
      exam: 'পরীক্ষার প্ল্যানার',
    },
    classSelectorLabel: 'তোমার শ্রেণি / ক্লাস',
    classUnsetPrompt: 'তোমার ক্লাসের প্রকাশিত পড়ার কাজ দেখতে শ্রেণি বেছে নাও:',
    dailyTimeLabel: 'দৈনিক পড়ার সময়',
    dailyMinutesOption: 'দিনে {mins} মি.',
    customMinutesPlaceholder: 'মিনিট লিখুন',
    refreshBtn: 'রিফ্রেশ',
    sourceBadges: {
      firebase: 'লাইভ শ্রেণিভিত্তিক কাজ',
      offline_cache: 'অফলাইনে সংরক্ষিত',
      local_preview: 'শুধু লোকাল প্রিভিউ',
    },
    weekdays: {
      any: 'সুবিধামতো দিন',
      sat: 'শনিবার',
      sun: 'রবিবার',
      mon: 'সোমবার',
      tue: 'মঙ্গলবার',
      wed: 'বুধবার',
      thu: 'বৃহস্পতিবার',
      fri: 'শুক্রবার',
    },
    priorities: {
      high: 'বেশি গুরুত্বপূর্ণ',
      medium: 'মাঝারি গুরুত্ব',
      low: 'হালকা কাজ',
    },
    cardLabels: {
      whenToStudy: 'কখন পড়বে',
      whatToStudy: 'কী পড়বে',
      howMuchToStudy: 'কতটুকু পড়বে',
      howToComplete: 'কীভাবে শেষ করবে',
      estimatedTime: 'আনুমানিক সময়',
      minutesUnit: 'মিনিট',
      stepsTitle: 'ধাপসমূহ',
      noStepsFallback: 'নির্দেশনা অনুযায়ী মনোযোগ দিয়ে শেষ করে টিক চিহ্ন দাও।',
      noTargetAmountFallback: 'নির্ধারিত অধ্যায় বা অংশটুকু ধীরে ধীরে শেষ করো।',
      anytimeHint: 'পছন্দমতো সময়',
    },
    today: {
      title: 'আজ কী পড়ব?',
      subtitle: 'তোমার শ্রেণি ও দৈনিক সময় অনুযায়ী সহজ ধাপে আজকের পড়ার নির্দেশনা।',
      dailyLoadLine: 'আজকের পরিকল্পনা: {planned} মি. / হাতে সময় {limit} মি.',
      overLimitNotice: 'আজকের কাজ কিছুটা বেশি—চাইলে সাপ্তাহিক প্ল্যান থেকে একটি কাজ অন্য দিনে সরিয়ে নিতে পারো।',
      emptyTitle: 'তোমার শ্রেণির জন্য আজ এখনো কোনো কাজ প্রকাশিত হয়নি',
      emptySub: 'অ্যাডমিন তোমার শ্রেণির জন্য পড়ার কাজ প্রকাশ করলে এখানে দেখতে পাবে। ততক্ষণ সিলেবাস, ফোকাস টাইমার বা কুইজ ব্যবহার করতে পারো।',
      emptyLocalPreviewHint: 'এই প্রিভিউতে লাইভ Firebase সংযুক্ত নেই। Firebase সেটআপ বা লোকাল অ্যাডমিন প্রিভিউ ছাড়া নতুন কাজ আসবে না।',
      openPlannerBtn: 'সাপ্তাহিক ও পরীক্ষার প্ল্যানার দেখো',
      completedCountLine: 'আজ {total}টির মধ্যে {done}টি সম্পন্ন',
      markDoneBtn: 'সম্পন্ন করো',
      completedBadge: 'সম্পন্ন',
      taskCompletedReason: 'আজকের পড়ার কাজ সম্পন্ন',
      dailyBonusReason: 'আজকের সব পড়ার কাজ সম্পন্ন!',
      missedTitle: 'বাকি থাকা কাজ গুছিয়ে নাও ({count}টি)',
      missedDesc: 'কোনো চিন্তা নেই—মাঝে মাঝে দিন বাদ পড়তেই পারে। তোমার আগের সম্পন্ন কাজ ঠিকই আছে; বাকি কাজগুলো সামনের দিনগুলোতে সাজিয়ে নাও।',
      rescheduleMissedBtn: 'সহজভাবে পুনর্নির্ধারণ করো',
      rescheduledToast: 'বাকি থাকা {count}টি কাজ সামনের দিনগুলোতে সুন্দরভাবে সাজানো হয়েছে!',
      examItemBadge: 'পরীক্ষার প্ল্যান',
    },
    dashboardCard: {
      title: 'আজ কী পড়ব?',
      subtitle: 'পড়াশোনার চ্যালেঞ্জ জয় করো, নিজের লক্ষ্য অর্জনে এগিয়ে চলো।',
      selectClassPrompt: 'তোমার ক্লাসের প্রকাশিত পড়ার কাজ দেখতে শ্রেণি বেছে নাও:',
      viewAllBtn: 'প্ল্যানার খোলো',
      emptyForClass: '{grade}-এর জন্য এখনো কোনো প্রকাশিত কাজ নেই। চাইলে সিলেবাস বা ফোকাস শুরু করো!',
      moreTasksLine: 'সাপ্তাহিক ও পরীক্ষার প্ল্যানারে আরও {count}টি কাজ আছে',
    },
    weekly: {
      title: '৭ দিনের সাপ্তাহিক পড়ার প্ল্যান',
      subtitle: 'তোমার দৈনিক সময়সীমার ভেতরে ৭ দিনে সাজানো পরিকল্পনা। প্রয়োজনে দিন, সময় বা ক্রম বদলাতে পারো।',
      weeklyProgressLabel: 'সাপ্তাহিক অগ্রগতি',
      tasksProgressCount: '{done}/{total}টি কাজ',
      minutesProgressCount: '{done}/{total} মিনিট',
      todayTag: 'আজ',
      dayMinutesLine: '{planned} মি. / {limit} মি.',
      overCapacityTag: 'সময় কিছুটা কম',
      noTasksDay: 'আজ হালকা বিশ্রামের দিন—চাইলে অন্য দিন থেকে কাজ আনতে পারো।',
      moveDayLabel: 'দিন',
      changeTimeLabel: 'সময়',
      moveUpAria: 'উপরে নাও',
      moveDownAria: 'নিচে নাও',
      placedUpdatedToast: 'সময়সূচি আপডেট হয়েছে',
    },
    exam: {
      title: 'পরীক্ষার ডেডলাইন প্ল্যানার',
      subtitle: 'পরীক্ষার তারিখ ও প্রকাশিত টপিক বেছে নাও—দৈনিক সময় অনুযায়ী ভাগ করে রিভিশনসহ রুটিন তৈরি হবে।',
      honestyDisclaimer: 'এই প্ল্যানার শুধু তোমার পড়ার সময় ও রিভিশন গুছিয়ে দেয়—এটি কোনো পরীক্ষার নম্বর বা ফলাফলের নিশ্চয়তা দেয় না।',
      examTitleLabel: 'পরীক্ষার নাম',
      examTitlePlaceholder: 'যেমন: অর্ধবার্ষিক / SSC মডেল টেস্ট',
      examDateLabel: 'পরীক্ষার তারিখ',
      selectTopicsTitle: '{grade}-এর প্রকাশিত টপিকগুলো বেছে নাও',
      selectAllBtn: 'সবগুলো বেছে নাও',
      clearAllBtn: 'মুছুন',
      noPublishedTopicsHint: '{grade}-এর জন্য এখনো কোনো প্রকাশিত টপিক পাওয়া যায়নি। এই শ্রেণির কাজ প্রকাশিত হলে এখানে নির্বাচন করতে পারবে।',
      generateBtn: 'পরীক্ষার প্ল্যান তৈরি করো',
      regenerateBtn: 'প্ল্যান আপডেট (সম্পন্ন কাজ থাকবে)',
      clearPlanBtn: 'প্ল্যান মুছুন',
      clearPlanConfirm: 'বর্তমান পরীক্ষার প্ল্যানটি মুছে ফেলবেন?',
      errMissingDate: 'অনুগ্রহ করে পরীক্ষার তারিখ নির্বাচন করো।',
      errPastDate: 'অনুগ্রহ করে আজ বা ভবিষ্যতের কোনো তারিখ দাও।',
      errNoTopics: 'অনুগ্রহ করে অন্তত একটি প্রকাশিত টপিক বেছে নাও।',
      planGeneratedToast: 'পরীক্ষার প্রস্তুতির রুটিন তৈরি হয়েছে! এগিয়ে চলো।',
      planClearedToast: 'পরীক্ষার প্ল্যান মুছে ফেলা হয়েছে।',
      daysLeftLabel: 'আর {days} দিন বাকি',
      remainingWorkloadLabel: 'বাকি {items}টি কাজ ({mins} মি.)',
      completedProgressLabel: '{done}/{total}টি সম্পন্ন',
      statuses: {
        on_track: 'ঠিক পথে আছো',
        tight: 'সময় কিছুটা কম',
        missed_recovery: 'বাকি কাজ সমন্বয় প্রয়োজন',
        completed: 'সব কাজ সম্পন্ন হয়েছে',
      },
      tightAdvice: 'পরীক্ষার আগে বাকি পড়া শেষ করতে দৈনিক সময়ের চেয়ে একটু বেশি সময় লাগতে পারে। চাইলে দৈনিক সময় সামান্য বাড়াও বা জরুরি টপিক আগে রাখো।',
      missedBanner: 'আগের দিনের {count}টি কাজ এখনো বাকি আছে। তোমার সম্পন্ন কাজ সুরক্ষিত আছে—এক ক্লিকে বাকি দিনগুলোতে সাজিয়ে নাও।',
      rescheduleExamMissedBtn: 'বাকি কাজ সামনের দিনে নাও',
      examRescheduledToast: 'বাকি থাকা {count}টি পরীক্ষার কাজ সামনের দিনগুলোতে সাজানো হয়েছে।',
      todayExamTasksTitle: 'আজকের পরীক্ষার প্রস্তুতির কাজ',
      noTodayExamTasks: 'আজকের জন্য পরীক্ষার কোনো কাজ নির্ধারিত নেই।',
      fullScheduleTitle: 'সম্পূর্ণ প্রস্তুতি ও রিভিশন সময়সূচি',
      studyKindBadge: 'পড়া',
      revisionKindBadge: 'রিভিশন ও অনুশীলন',
      partBadge: 'অংশ {part}/{total}',
      examTaskDoneReason: 'পরীক্ষার প্রস্তুতির কাজ সম্পন্ন',
    },
    admin: {
      tabLabel: 'পড়ার কাজ',
      formTitle: 'নতুন পড়ার কাজ তৈরি',
      editTitle: 'পড়ার কাজ সম্পাদনা',
      subtitle: 'শ্রেণিভিত্তিক দিকনির্দেশনামূলক কাজ তৈরি করো। শুধু Published কাজগুলোই ওই শ্রেণির শিক্ষার্থীরা দেখতে পাবে।',
      localSandboxNotice: 'লোকাল প্রিভিউ মোড: এখানে সেভ করা কাজ শুধু এই ব্রাউজারেই থাকবে—Firebase সেটআপ ও Rules deploy না করা পর্যন্ত সব শিক্ষার্থীর কাছে যাবে না।',
      classLabel: 'শ্রেণি / ক্লাস',
      subjectLabel: 'বিষয়',
      subjectPlaceholder: 'যেমন: গণিত',
      topicLabel: 'অধ্যায় / টপিক',
      topicPlaceholder: 'যেমন: অধ্যায় ৩: বীজগাণিতিক রাশি',
      titleLabel: 'কাজের শিরোনাম',
      titlePlaceholder: 'যেমন: অনুশীলনী ৩.১ এর মূল অঙ্ক সমাধান',
      targetAmountLabel: 'কতটুকু পড়বে (লক্ষ্য পরিমাণ)',
      targetAmountPlaceholder: 'যেমন: ৬ পৃষ্ঠা পড়া ও ৮টি অঙ্ক সমাধান',
      instructionsLabel: 'সহজ নির্দেশনা',
      instructionsPlaceholder: 'শিক্ষার্থী কীভাবে কাজটি করবে তা সহজ ভাষায় লিখুন...',
      recommendedDayLabel: 'প্রস্তাবিত দিন',
      recommendedDateLabel: 'নির্দিষ্ট তারিখ (ঐচ্ছিক)',
      estimatedMinutesLabel: 'আনুমানিক সময় (মিনিট)',
      priorityLabel: 'গুরুত্ব / Priority (ঐচ্ছিক)',
      priorityOptionalNone: 'সাধারণ (ঐচ্ছিক)',
      stepsLabel: 'ধাপে ধাপে নির্দেশনা (ঐচ্ছিক, প্রতি লাইনে একটি)',
      stepsPlaceholder: 'মূল সূত্র ও উদাহরণ পড়ো\n৫টি অনুশীলনী অঙ্ক করো\nউত্তর মিলিয়ে ভুলগুলো নোট করো',
      stepsHint: 'প্রতিটি লাইন শিক্ষার্থীর জন্য একটি সহজ ধাপ হিসেবে দেখাবে।',
      publishToggleLabel: 'এখনই শিক্ষার্থীদের জন্য প্রকাশ (Publish) করো',
      saveTaskBtn: 'কাজ সংরক্ষণ করো',
      updateTaskBtn: 'আপডেট সংরক্ষণ করো',
      resetFormBtn: 'বাতিল',
      filterAllClasses: 'সব শ্রেণি',
      emptyList: 'এখনো কোনো পড়ার কাজ তৈরি করা হয়নি।',
      publishedBadge: 'প্রকাশিত',
      draftBadge: 'খসড়া (লুকানো)',
      publishBtn: 'Publish',
      unpublishBtn: 'Unpublish',
      editBtn: 'সম্পাদনা',
      deleteBtn: 'মুছুন',
      deleteConfirm: 'এই পড়ার কাজটি মুছে ফেলবেন?',
      savedToast: 'পড়ার কাজ সংরক্ষিত হয়েছে!',
      publishedToast: 'কাজটি শিক্ষার্থীদের জন্য প্রকাশিত হয়েছে!',
      unpublishedToast: 'কাজটি Unpublish করা হয়েছে।',
      deletedToast: 'পড়ার কাজ মুছে ফেলা হয়েছে।',
      errRequiredFields: 'অনুগ্রহ করে বিষয়, অধ্যায়/টপিক, শিরোনাম এবং নির্দেশনা পূরণ করুন।',
      errPermission: 'শুধুমাত্র অনুমোদিত Firebase অ্যাডমিন শেয়ার্ড পড়ার কাজ পরিচালনা করতে পারবেন।',
    },
    focusMission: {
      startFocusBtn: 'ফোকাস শুরু',
      focusNowShort: 'ফোকাস',
      activeMissionBadge: 'চলমান পড়ার মিশন',
      pickMissionLabel: 'পড়ার মিশন (প্রকাশিত কাজ)',
      noMissionOption: 'স্বাধীন ফোকাস (নির্দিষ্ট মিশন ছাড়া)',
      clearMissionBtn: 'মিশন সরান',
      calmModeNote: 'শান্ত ফোকাস মোড — শুধু এই একটি কাজে মন দাও, বাড়তি মেনু লুকানো আছে।',
      stepsProgress: 'ধাপ ({done}/{total})',
      targetLabel: 'কতটুকু পড়বে',
      instructionsLabel: 'কীভাবে শেষ করবে',
      preset10Title: '১০ মি. সহজ শুরু',
      preset10Sub: 'শুরুর ধাপ (১০ / ৩)',
      preset15Title: '১৫ মি. স্টার্টার',
      preset15Sub: 'হালকা ফোকাস (১৫ / ৫)',
      distractedBtn: 'মনোযোগ ভেঙেছে',
      distractionTitle: 'কীভাবে মনোযোগ ভাঙল? (ঐচ্ছিক)',
      distractionSub: 'এটি সম্পূর্ণ ব্যক্তিগত ও শুধু তোমার ডিভাইসেই থাকবে। কোনো শাস্তি নেই—নিজেকে বুঝতে সাহায্য করে।',
      distractionReasons: {
        phone: 'ফোন / সোশ্যাল মিডিয়া',
        hard_or_boring: 'পড়া কঠিন বা একঘেয়ে লাগছে',
        tired: 'ক্লান্তি / ঘুম পাচ্ছে',
        noise: 'আশেপাশের শব্দ বা ব্যস্ততা',
        other: 'অন্যান্য কারণ',
      },
      distractionNotePlaceholder: 'সংক্ষিপ্ত ব্যক্তিগত নোট (ঐচ্ছিক)...',
      saveDistractionBtn: 'সংরক্ষণ করে থামাও',
      distractionSavedToast: 'ব্যক্তিগতভাবে সংরক্ষিত হয়েছে। এক চুমুক পানি খেয়ে ১০ মিনিটের ছোট সেশনে আবার শুরু করতে পারো।',
      completeMissionBtn: 'কাজটি শেষ করেছি',
      honestConfirmTitle: 'সত্যিই কি পড়াশোনার এই কাজটি শেষ হয়েছে?',
      honestConfirmDesc: 'টাইমার শেষ হলে তোমার ফোকাস সময়ের অগ্রগতি যুক্ত হয়; আর কাজটি সম্পন্ন হিসেবে চিহ্নিত করা সম্পূর্ণ তোমার সৎ সিদ্ধান্তের ওপর নির্ভর করে।',
      confirmFinishedBtn: 'হ্যাঁ, কাজটি শেষ করেছি',
      needMoreTimeBtn: 'আরও একটু সময় লাগবে',
      missionCompletedToast: 'সৎভাবে মিশন সম্পন্ন হয়েছে! দারুণ এগিয়েছো।',
      missionAlreadyDoneBadge: 'কাজ সম্পন্ন',
      timerDoneNotice: 'ফোকাস টাইমার শেষ হয়েছে! শুধু কাজটি আসলেই শেষ হলেই নিচে নিশ্চিত করো।',
    },
  },
};
