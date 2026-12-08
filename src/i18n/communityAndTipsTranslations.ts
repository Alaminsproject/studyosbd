export interface TipArticle {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
}

export interface QuickTipsTranslation {
  homeTitle: string;
  homeSub: string;
  openAllBtn: string;
  floatingAria: string;
  floatingLabel: string;
  drawerTitle: string;
  drawerSub: string;
  tabs: {
    howToUse: string;
    studyTips: string;
    skills: string;
  };
  nextTip: string;
  studyTips: TipArticle[];
  skillsTips: TipArticle[];
}

export interface CommunityTranslation {
  headerTitle: string;
  headerSubtitle: string;
  backendLiveBadge: string;
  backendLocalBadge: string;
  backendOfflineBadge: string;
  guestInfoNotice: string;
  signInOptionalBtn: string;
  signOutBtn: string;
  signedInAs: string;
  adminVerifiedBadge: string;
  profileModal: {
    title: string;
    sub: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    gradeLabel: string;
    institutionLabel: string;
    institutionPlaceholder: string;
    avatarLabel: string;
    saveBtn: string;
    savedToast: string;
    editProfileBtn: string;
    profileCardTitle: string;
  };
  tabs: {
    books: string;
    assistance: string;
    opportunities: string;
    extracurricular: string;
    volunteer: string;
    history: string;
    outbox: string;
    admin: string;
  };
  subtypes: {
    book_donation: string;
    book_request: string;
    educational_assistance: string;
    other_donation: string;
    volunteer_join: string;
  };
  statuses: {
    Pending: string;
    'Under Review': string;
    Approved: string;
    Matched: string;
    'In Progress': string;
    Fulfilled: string;
    Rejected: string;
    Cancelled: string;
  };
  opportunityCategories: {
    All: string;
    scholarship: string;
    course: string;
    competition: string;
    volunteering: string;
    internship: string;
    other: string;
  };
  historicalCategories: {
    book_donation: string;
    educational_assistance: string;
    other_donation: string;
    volunteer_activity: string;
    opportunity_support: string;
    other: string;
  };
  contactMethods: {
    phone: string;
    whatsapp: string;
    email: string;
    other: string;
  };
  form: {
    privacyBanner: string;
    offerBooksTab: string;
    requestBooksTab: string;
    eduAidTab: string;
    otherDonationTab: string;
    volunteerSignupTab: string;
    titleLabel: string;
    titlePlaceholderBookOffer: string;
    titlePlaceholderBookReq: string;
    titlePlaceholderAid: string;
    titlePlaceholderOther: string;
    titlePlaceholderVol: string;
    classOrCategoryLabel: string;
    classOrCategoryPlaceholder: string;
    subjectOrItemLabel: string;
    subjectOrItemPlaceholder: string;
    quantityLabel: string;
    quantityPlaceholder: string;
    areaLabel: string;
    areaPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    privateContactHeading: string;
    contactNameLabel: string;
    contactNamePlaceholder: string;
    preferredMethodLabel: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    savedSyncedToast: string;
    savedOfflineToast: string;
    savedLocalOnlyToast: string;
    savedRetryFailedToast: string;
    errMissingTitle: string;
    errMissingDesc: string;
    errMissingContact: string;
    errMissingChannel: string;
    spamTooFast: string;
    spamCooldown: string;
    spamHourlyLimit: string;
    spamBlocked: string;
  };
  publicBoard: {
    bookListingsTitle: string;
    bookListingsSub: string;
    noBookListings: string;
    opportunitiesTitle: string;
    opportunitiesSub: string;
    noOpportunities: string;
    applyOpenBtn: string;
    deadlineLabel: string;
    eligibilityLabel: string;
    volunteerTitle: string;
    volunteerSub: string;
    noVolunteerActivities: string;
    areaPrefix: string;
    schedulePrefix: string;
    neededPrefix: string;
    historyTitle: string;
    historySub: string;
    noHistory: string;
    verifiedBadge: string;
    unverifiedBadge: string;
    unknownValue: string;
    dateField: string;
    quantityField: string;
    beneficiariesField: string;
    locationField: string;
    evidenceField: string;
    outboxTitle: string;
    outboxSub: string;
    outboxEmpty: string;
    retrySyncBtn: string;
    syncSynced: string;
    syncQueued: string;
    syncLocalOnly: string;
    syncFailed: string;
    privateContactStoredNote: string;
  };
  admin: {
    title: string;
    subtitle: string;
    notConfiguredNotice: string;
    enablePreviewBtn: string;
    disablePreviewBtn: string;
    previewBanner: string;
    authRequiredNotice: string;
    notAdminNotice: string;
    subTabs: {
      inbox: string;
      matching: string;
      opportunities: string;
      extracurricular: string;
      volunteer: string;
      history: string;
    };
    filterAll: string;
    noSubmissions: string;
    viewContactBtn: string;
    hideContactBtn: string;
    adminNoteLabel: string;
    adminNotePlaceholder: string;
    saveStatusBtn: string;
    publishAnonBookBtn: string;
    publishedAnonToast: string;
    statusUpdatedToast: string;
    matchTitle: string;
    matchSub: string;
    selectDonorLabel: string;
    selectRequesterLabel: string;
    matchNoteLabel: string;
    matchNotePlaceholder: string;
    matchActionBtn: string;
    matchSuccessToast: string;
    matchEmptyHint: string;
    oppFormTitle: string;
    oppTitleLabel: string;
    oppOrgLabel: string;
    oppCatLabel: string;
    oppDeadlineLabel: string;
    oppEligibilityLabel: string;
    oppUrlLabel: string;
    oppSummaryLabel: string;
    oppPublishLabel: string;
    oppSaveBtn: string;
    oppSavedToast: string;
    volFormTitle: string;
    volTitleLabel: string;
    volAreaLabel: string;
    volScheduleLabel: string;
    volNeededLabel: string;
    volDescLabel: string;
    volSaveBtn: string;
    volSavedToast: string;
    histFormTitle: string;
    histUnknownHint: string;
    histTitleLabel: string;
    histCatLabel: string;
    histDescLabel: string;
    histDateLabel: string;
    histQuantityLabel: string;
    histBeneficiariesLabel: string;
    histLocationLabel: string;
    histEvidenceLabel: string;
    histVerificationLabel: string;
    histSaveBtn: string;
    histSavedToast: string;
    editBtn: string;
    resetFormBtn: string;
  };
  extracurricular: {
    headerTitle: string;
    headerSub: string;
    subViews: {
      discover: string;
      myActivities: string;
      sharedShowcase: string;
    };
    types: {
      All: string;
      competition: string;
      club: string;
      event_workshop: string;
      leadership: string;
    };
    categories: {
      All: string;
      science_fair: string;
      olympiad: string;
      debate: string;
      quiz: string;
      cultural: string;
      sports: string;
      programming: string;
      robotics: string;
      social_org: string;
      seminar_workshop: string;
      training_camp: string;
      conference: string;
      student_leader: string;
      other: string;
    };
    formats: {
      All: string;
      online: string;
      in_person: string;
      hybrid: string;
    };
    filters: {
      typeLabel: string;
      categoryLabel: string;
      formatLabel: string;
      datePlaceholder: string;
      locationPlaceholder: string;
      resetBtn: string;
    };
    board: {
      noOpportunities: string;
      noFiltered: string;
      organizerLabel: string;
      eventDateLabel: string;
      deadlineLabel: string;
      eligibilityLabel: string;
      locationLabel: string;
      regDetailsLabel: string;
      regOpenBtn: string;
    };
    myActivities: {
      title: string;
      sub: string;
      privacyBanner: string;
      formAddTitle: string;
      formEditTitle: string;
      titleLabel: string;
      titlePlaceholder: string;
      typeLabel: string;
      categoryLabel: string;
      organizerLabel: string;
      organizerPlaceholder: string;
      dateLabel: string;
      formatLabel: string;
      locationLabel: string;
      locationPlaceholder: string;
      roleLabel: string;
      rolePlaceholder: string;
      awardLabel: string;
      awardPlaceholder: string;
      descLabel: string;
      descPlaceholder: string;
      evidenceUrlLabel: string;
      evidenceUrlPlaceholder: string;
      evidenceFileLabel: string;
      evidenceFileHint: string;
      selectedFileLabel: string;
      removeFileBtn: string;
      viewAttachmentBtn: string;
      shareConsentLabel: string;
      shareConsentHint: string;
      publicNameLabel: string;
      publicNamePlaceholder: string;
      saveBtn: string;
      updateBtn: string;
      cancelEditBtn: string;
      editBtn: string;
      deleteBtn: string;
      confirmDeleteBtn: string;
      emptyList: string;
      showcaseTitle: string;
      showcaseSub: string;
      showcaseEmpty: string;
      anonymousStudent: string;
      shareStatuses: {
        private: string;
        pending_review: string;
        approved: string;
        rejected: string;
      };
      savedPrivateToast: string;
      savedConsentPendingToast: string;
      deletedToast: string;
      errTitle: string;
      errDesc: string;
      errUrl: string;
      errFileType: string;
      errFileSize: string;
      errFileData: string;
    };
    admin: {
      oppFormTitle: string;
      oppEditTitle: string;
      titleLabel: string;
      titleBnLabel: string;
      organizerLabel: string;
      eventDateLabel: string;
      deadlineLabel: string;
      eligibilityLabel: string;
      locationLabel: string;
      regDetailsLabel: string;
      regUrlLabel: string;
      summaryLabel: string;
      summaryBnLabel: string;
      saveBtn: string;
      oppSavedToast: string;
      oppDeletedToast: string;
      manageTitle: string;
      noOpps: string;
      deleteBtn: string;
      moderationTitle: string;
      moderationSub: string;
      noSharedSubmissions: string;
      approveBtn: string;
      rejectBtn: string;
      approvedToast: string;
      rejectedToast: string;
    };
  };
}

export const QUICK_TIPS_TRANSLATIONS: { en: QuickTipsTranslation; bn: QuickTipsTranslation } = {
  en: {
    homeTitle: 'Quick Tips',
    homeSub: 'Study habits, focus & StudyOS guide',
    openAllBtn: 'All Tips',
    floatingAria: 'Open Quick Tips and StudyOS Guide',
    floatingLabel: 'Tips',
    drawerTitle: 'Tips & StudyOS Guide',
    drawerSub: 'Organized guidance — works 100% offline',
    tabs: {
      howToUse: 'How to Use StudyOS',
      studyTips: 'Study Tips',
      skills: 'Skills & Productivity',
    },
    nextTip: 'Next tip',
    studyTips: [
      {
        id: 'active-recall',
        title: 'Active Recall & Chapter Testing',
        summary: 'Testing yourself beats passive re-reading for long-term exam retention.',
        bullets: [
          'After reading a chapter, close the book and write down 3 key formulas or concepts from memory.',
          'Use "Test this Chapter" in Study → Syllabus or Quiz Zone wrong-answer review to spot weak areas early.',
          'Review missed explanations right away instead of skipping to the next question.',
        ],
      },
      {
        id: 'spaced-revision',
        title: '1 • 3 • 7 • 30 Day Spaced Revision',
        summary: 'Revisit completed chapters at expanding intervals so memory stays sharp without cramming.',
        bullets: [
          'Check Stats → Smart Revision Due each morning before starting new chapters.',
          'Do a 10-minute rapid recall using your Chapter Quick Notes rather than re-reading whole textbooks.',
        ],
      },
      {
        id: 'pomodoro-rhythm',
        title: 'Focus Sessions & True Rest Breaks',
        summary: 'Short uninterrupted focus blocks build deeper concentration than long distracted hours.',
        bullets: [
          'Keep your phone away during a 25m or 50m Focus session and tag the exact subject you are studying.',
          'During breaks, hydrate, stretch, or rest your eyes instead of scrolling social feeds.',
        ],
      },
      {
        id: 'exam-prep',
        title: 'Calm Exam Countdown Planning',
        summary: 'Break large board or term syllabi into small weekly chapters well before exam day.',
        bullets: [
          'Add your nearest exam date on Home so remaining days stay visible without last-minute panic.',
          'Prioritize weak subjects (<50% mastery in Stats) first while energy is highest.',
        ],
      },
    ],
    skillsTips: [
      {
        id: 'daily-habit',
        title: 'Consistency Over Intensity',
        summary: 'One focused 30-minute routine every day outperforms occasional 6-hour marathons.',
        bullets: [
          'Anchor one study block to a fixed daily cue (e.g., right after morning prayer/breakfast).',
          'Set realistic daily/weekly hour targets in Study → Routine so you stay steady without burnout.',
        ],
      },
      {
        id: 'quick-notes-habit',
        title: 'Concise Formula & Mistake Notes',
        summary: 'Keep chapter notes brief so revision takes minutes before exams.',
        bullets: [
          'Save only formulas, definitions you forget, and common trap mistakes inside Chapter Quick Notes.',
          'Write summaries in your own simple Bengali or English words rather than copying textbook paragraphs.',
        ],
      },
      {
        id: 'balanced-growth',
        title: 'Balanced Skills & Volunteering',
        summary: 'Extracurriculars, reading, and community service strengthen leadership alongside academics.',
        bullets: [
          'Log clubs, coding, sports, or volunteering in Study → Activities to see how your week balances out.',
          'Explore scholarships, courses, and competitions in the Community Support section.',
        ],
      },
      {
        id: 'digital-safety',
        title: 'Safe & Mindful Digital Learning',
        summary: 'Protect your focus and privacy whenever studying online.',
        bullets: [
          'Install StudyOS as an offline PWA so you can study without needing mobile data or social apps open.',
          'Never share private phone numbers or addresses on public forums.',
        ],
      },
    ],
  },
  bn: {
    homeTitle: 'আজকের পরামর্শ',
    homeSub: 'পড়াশোনার কৌশল, দক্ষতা ও StudyOS গাইড',
    openAllBtn: 'সব পরামর্শ',
    floatingAria: 'দ্রুত পরামর্শ ও StudyOS গাইড খুলুন',
    floatingLabel: 'পরামর্শ',
    drawerTitle: 'পরামর্শ ও StudyOS গাইড',
    drawerSub: 'গুছানো নির্দেশিকা — সম্পূর্ণ অফলাইনে সচল',
    tabs: {
      howToUse: 'StudyOS ব্যবহারবিধি',
      studyTips: 'পড়াশোনার কৌশল',
      skills: 'দক্ষতা ও প্রোডাক্টিভিটি',
    },
    nextTip: 'পরের পরামর্শ',
    studyTips: [
      {
        id: 'active-recall',
        title: 'অ্যাক্টিভ রিকল ও অধ্যায়ভিত্তিক পরীক্ষা',
        summary: 'শুধু বারবার বই পড়ার চেয়ে নিজেকে পরীক্ষা করলে পড়া দীর্ঘদিন মনে থাকে।',
        bullets: [
          'একটি অধ্যায় পড়ার পর বই বন্ধ করে মূল ৩টি সূত্র বা ধারণা খাতায় লিখুন।',
          'পড়াশোনা → সিলেবাস থেকে "এই অধ্যায় থেকে পরীক্ষা" দিন এবং ভুল উত্তরের ব্যাখ্যা ভালোভাবে দেখুন।',
          'ভুল হওয়া প্রশ্নগুলো Quiz Zone-এর Wrong Review দিয়ে আবার ঝালিয়ে নিন।',
        ],
      },
      {
        id: 'spaced-revision',
        title: '১ • ৩ • ৭ • ৩০ দিনের রিভিশন নিয়ম',
        summary: 'নির্দিষ্ট বিরতিতে পুরোনো অধ্যায় ঝালিয়ে নিলে পরীক্ষার আগে চাপ কমে যায়।',
        bullets: [
          'নতুন পড়া শুরু করার আগে স্ট্যাটস → রিভিশন তালিকা দেখে নিন কোন অধ্যায়গুলো আজ পড়তে হবে।',
          'পুরো বই না পড়ে নিজের লেখা Chapter Quick Notes দেখে ১০ মিনিটেই রিভিশন সেরে ফেলুন।',
        ],
      },
      {
        id: 'pomodoro-rhythm',
        title: 'গভীর মনোযোগ ও কার্যকর বিরতি',
        summary: 'এলোমেলো অনেক ঘণ্টার চেয়ে ২৫ বা ৫০ মিনিটের নিরবচ্ছিন্ন ফোকাস সেশন অনেক বেশি ফলপ্রসূ।',
        bullets: [
          'ফোকাস টাইমার চালুর আগে বিষয় নির্বাচন করুন এবং ফোন দূরে রাখুন।',
          'বিরতির সময় সোশ্যাল মিডিয়া না দেখে পানি পান করুন, হাঁটুন বা চোখকে বিশ্রাম দিন।',
        ],
      },
      {
        id: 'exam-prep',
        title: 'পরীক্ষার শান্ত ও পরিকল্পিত প্রস্তুতি',
        summary: 'বড় সিলেবাসকে ছোট ছোট সাপ্তাহিক অধ্যায়ে ভাগ করে নিলে ভয় কেটে যায়।',
        bullets: [
          'হোম পেজে পরীক্ষার তারিখ যোগ করে রাখুন যেন বাকি দিনগুলোর সঠিক হিসাব থাকে।',
          'দিনের শুরুতে যখন মনোযোগ বেশি থাকে, তখন তুলনামূলক কঠিন বা ৫০%-এর কম সম্পন্ন বিষয় পড়ুন।',
        ],
      },
    ],
    skillsTips: [
      {
        id: 'daily-habit',
        title: 'অল্প হলেও প্রতিদিন নিয়মিত পড়া',
        summary: 'মাঝে মাঝে ৬ ঘণ্টা পড়ার চেয়ে প্রতিদিন নিয়মিত ৩০-৬০ মিনিট পড়া বেশি কার্যকর।',
        bullets: [
          'প্রতিদিন একটি নির্দিষ্ট সময়ের সাথে পড়ার রুটিন বেঁধে নিন।',
          'পড়াশোনা → রুটিনে বাস্তবসম্মত দৈনিক লক্ষ্য ঠিক করুন যেন ক্লান্তি না আসে।',
        ],
      },
      {
        id: 'quick-notes-habit',
        title: 'সংক্ষিপ্ত সূত্র ও ভুলের নোট তৈরি',
        summary: 'ছোট ও পরিষ্কার নোট পরীক্ষার আগের রাতে দ্রুত রিভিশনে সাহায্য করে।',
        bullets: [
          'Chapter Quick Notes-এ কেবল জরুরি সূত্র, ভুলে যাওয়া তথ্য এবং পরীক্ষার সতর্কতা লিখে রাখুন।',
          'বই হুবহু না তুলে নিজের সহজ ভাষায় মূল কথাগুলো গুছিয়ে লিখুন।',
        ],
      },
      {
        id: 'balanced-growth',
        title: 'দক্ষতা উন্নয়ন ও স্বেচ্ছাসেবা',
        summary: 'পড়াশোনার পাশাপাশি সহশিক্ষা কার্যক্রম ও সমাজসেবা নেতৃত্ব এবং আত্মবিশ্বাস বাড়ায়।',
        bullets: [
          'পড়াশোনা → কার্যক্রমে ক্লাব, খেলাধুলা, প্রোগ্রামিং বা স্বেচ্ছাসেবার সময় সংরক্ষণ করুন।',
          'বৃত্তি, কোর্স ও প্রতিযোগিতার জন্য কমিউনিটি সহায়তা বিভাগ নিয়মিত দেখুন।',
        ],
      },
      {
        id: 'digital-safety',
        title: 'নিরাপদ ও মনোযোগী ডিজিটাল শিক্ষা',
        summary: 'অনলাইনে শেখার সময় নিজের মনোযোগ ও ব্যক্তিগত তথ্য সুরক্ষিত রাখুন।',
        bullets: [
          'StudyOS অফলাইন PWA হিসেবে ইনস্টল করে রাখুন—ইন্টারনেট বা সোশ্যাল ফিড ছাড়াই পড়তে পারবেন।',
          'উন্মুক্ত প্ল্যাটফর্মে কখনো নিজের ব্যক্তিগত ফোন নম্বর বা ঠিকানা শেয়ার করবেন না।',
        ],
      },
    ],
  },
};

export const COMMUNITY_TRANSLATIONS: { en: CommunityTranslation; bn: CommunityTranslation } = {
  en: {
    headerTitle: 'Community Support',
    headerSubtitle: 'Books, educational aid, opportunities, volunteering & verified history',
    backendLiveBadge: 'Firebase Connected',
    backendLocalBadge: 'Local Mode (Firebase Not Configured)',
    backendOfflineBadge: 'Offline — Saved Locally',
    guestInfoNotice:
      'Guest access works without login. Private contact details are stored securely and never shown publicly.',
    signInOptionalBtn: 'Optional Google Sign-In',
    signOutBtn: 'Sign Out',
    signedInAs: 'Signed in:',
    adminVerifiedBadge: 'Authorized Admin',
    profileModal: {
      title: 'Student Profile Setup',
      sub: 'Set up your optional Firebase-linked student profile. Existing offline progress and guest mode remain fully preserved.',
      displayNameLabel: 'Display Name',
      displayNamePlaceholder: 'Your name or nickname',
      gradeLabel: 'Grade / Class Level',
      institutionLabel: 'Institution / School / College (Optional)',
      institutionPlaceholder: 'e.g., Chatkhil Govt. College',
      avatarLabel: 'Avatar Symbol / Emoji',
      saveBtn: 'Save Profile',
      savedToast: 'Student profile saved successfully.',
      editProfileBtn: 'Edit Student Profile',
      profileCardTitle: 'My Student Profile',
    },
    tabs: {
      books: 'Books',
      assistance: 'Aid & Donations',
      opportunities: 'Opportunities',
      extracurricular: 'Extracurricular',
      volunteer: 'Volunteering',
      history: 'Past Records',
      outbox: 'My Requests',
      admin: 'Admin Inbox',
    },
    subtypes: {
      book_donation: 'Book Donation Offer',
      book_request: 'Book Request',
      educational_assistance: 'Educational Assistance Request',
      other_donation: 'Other Donation Offer',
      volunteer_join: 'Volunteer Participation',
    },
    statuses: {
      Pending: 'Pending',
      'Under Review': 'Under Review',
      Approved: 'Approved',
      Matched: 'Matched',
      'In Progress': 'In Progress',
      Fulfilled: 'Fulfilled',
      Rejected: 'Rejected',
      Cancelled: 'Cancelled',
    },
    opportunityCategories: {
      All: 'All',
      scholarship: 'Scholarship',
      course: 'Course',
      competition: 'Competition',
      volunteering: 'Volunteering',
      internship: 'Internship',
      other: 'Other',
    },
    historicalCategories: {
      book_donation: 'Book Donation',
      educational_assistance: 'Educational Assistance',
      other_donation: 'Other Donation',
      volunteer_activity: 'Volunteer Activity',
      opportunity_support: 'Opportunity Support',
      other: 'Other',
    },
    contactMethods: {
      phone: 'Phone Call',
      whatsapp: 'WhatsApp',
      email: 'Email',
      other: 'Other',
    },
    form: {
      privacyBanner:
        'Privacy Guarantee: Your name, phone number, email, and address are kept strictly private for moderator coordination only and are never displayed publicly.',
      offerBooksTab: 'Donate Books',
      requestBooksTab: 'Request Books',
      eduAidTab: 'Educational Aid',
      otherDonationTab: 'Other Donations',
      volunteerSignupTab: 'Join Volunteering',
      titleLabel: 'Title / Main Topic',
      titlePlaceholderBookOffer: 'e.g., HSC Physics & Chemistry Textbook Set',
      titlePlaceholderBookReq: 'e.g., Need Class 9-10 Higher Math Book',
      titlePlaceholderAid: 'e.g., Exam Registration or Stationery Support',
      titlePlaceholderOther: 'e.g., Notebooks, Geometry Box, Calculator, or Bag',
      titlePlaceholderVol: 'e.g., Can help organize local book collection in Chatkhil, Noakhali',
      classOrCategoryLabel: 'Class / Category',
      classOrCategoryPlaceholder: 'e.g., Class 9-10 / HSC / Admission / General',
      subjectOrItemLabel: 'Book Name or Item Details',
      subjectOrItemPlaceholder: 'e.g., Physics 1st Paper (NCTB), 2 notebooks',
      quantityLabel: 'Quantity',
      quantityPlaceholder: 'e.g., 3 books / 1 set',
      areaLabel: 'District / Area (Shown without address)',
      areaPlaceholder: 'e.g., Chatkhil, Noakhali',
      descriptionLabel: 'Details & Condition / Need Context',
      descriptionPlaceholder: 'Explain edition, condition, urgency, or how you would like to help...',
      privateContactHeading: 'Private Contact Details (Never Public)',
      contactNameLabel: 'Your Name',
      contactNamePlaceholder: 'Full name or preferred name',
      preferredMethodLabel: 'Preferred Contact Method',
      phoneLabel: 'Phone / WhatsApp Number',
      phonePlaceholder: 'e.g., 01XXXXXXXXX',
      emailLabel: 'Email',
      emailPlaceholder: 'optional@example.com',
      addressLabel: 'Pickup / Delivery Area or Address',
      addressPlaceholder: 'e.g., Chatkhil, Noakhali, Bangladesh (Kept private)',
      submitBtn: 'Submit Safely',
      submittingBtn: 'Submitting...',
      savedSyncedToast: 'Submitted and synced securely. Moderators will review it shortly.',
      savedOfflineToast: 'Device offline — saved safely in My Requests so nothing is lost.',
      savedLocalOnlyToast: 'Saved locally on this device. Connect Firebase to sync with moderators.',
      savedRetryFailedToast: 'Could not reach server — saved safely in My Requests to retry later.',
      errMissingTitle: 'Please enter a clear title (at least 2 characters).',
      errMissingDesc: 'Please write brief details (at least 5 characters).',
      errMissingContact: 'Please enter your name in Private Contact.',
      errMissingChannel: 'Please provide at least a phone number, email, or address for coordination.',
      spamTooFast: 'Please take a moment to fill out the form before submitting.',
      spamCooldown: 'Please wait {seconds}s before sending another submission.',
      spamHourlyLimit: 'Submission limit reached for this hour to prevent spam. Please try again later.',
      spamBlocked: 'Submission blocked by anti-spam check.',
    },
    publicBoard: {
      bookListingsTitle: 'Available & Requested Books (Anonymized)',
      bookListingsSub: 'Only moderator-approved items appear here with zero personal contact info.',
      noBookListings: 'No approved public book listings yet.',
      opportunitiesTitle: 'Scholarships, Courses & Competitions',
      opportunitiesSub: 'Verified opportunities curated for students.',
      noOpportunities: 'No published opportunities yet.',
      applyOpenBtn: 'Open Link',
      deadlineLabel: 'Deadline:',
      eligibilityLabel: 'Eligibility:',
      volunteerTitle: 'Volunteer Activities',
      volunteerSub: 'Join student-led book drives, mentoring, or community support.',
      noVolunteerActivities: 'No published volunteer drives yet.',
      areaPrefix: 'Area:',
      schedulePrefix: 'Schedule:',
      neededPrefix: 'Volunteers needed:',
      historyTitle: 'Past Contributions & Work Records',
      historySub: 'Authentic historical records added gradually. Unverified entries are marked clearly.',
      noHistory: 'No historical contribution records have been added yet.',
      verifiedBadge: 'Reviewed & Verified',
      unverifiedBadge: 'Unverified (Pending Review)',
      unknownValue: 'Unknown',
      dateField: 'Date',
      quantityField: 'Quantity',
      beneficiariesField: 'Beneficiaries',
      locationField: 'Location',
      evidenceField: 'Notes / Evidence',
      outboxTitle: 'My Submissions (Saved on Device)',
      outboxSub: 'Offline or failed submissions stay safe here so you never lose your details.',
      outboxEmpty: 'You have not made any community submissions from this device yet.',
      retrySyncBtn: 'Retry Sync',
      syncSynced: 'Synced to Server',
      syncQueued: 'Queued Offline',
      syncLocalOnly: 'Local Device Only',
      syncFailed: 'Sync Failed — Retry',
      privateContactStoredNote: 'Private contact saved for moderator review',
    },
    admin: {
      title: 'Community Admin Inbox',
      subtitle: 'Review requests, match book donors, publish opportunities & record verified work',
      notConfiguredNotice:
        'Firebase credentials are not configured yet (see FIREBASE_SETUP.md). Live multi-user sync requires Firebase Auth + Firestore.',
      enablePreviewBtn: 'Open Local Preview Sandbox',
      disablePreviewBtn: 'Exit Local Preview Sandbox',
      previewBanner:
        'Local Preview Sandbox Only — changes apply only to this device outbox/preview and are NOT live server data.',
      authRequiredNotice: 'Sign in with an authorized administrator Google account to open the live Admin Inbox.',
      notAdminNotice: 'This account is not listed in Firestore community_admins. Ask a project owner to grant admin access.',
      subTabs: {
        inbox: 'Inbox',
        matching: 'Book Match',
        opportunities: 'Opportunities',
        extracurricular: 'Extracurricular',
        volunteer: 'Volunteer',
        history: 'Past Records',
      },
      filterAll: 'All Statuses',
      noSubmissions: 'No submissions matching this filter.',
      viewContactBtn: 'View Private Contact',
      hideContactBtn: 'Hide Contact',
      adminNoteLabel: 'Moderator Note',
      adminNotePlaceholder: 'Internal coordination note or match update...',
      saveStatusBtn: 'Update Status',
      publishAnonBookBtn: 'Publish Anonymized Board Item',
      publishedAnonToast: 'Published anonymized book listing (no PII shared).',
      statusUpdatedToast: 'Submission status updated.',
      matchTitle: 'Match Book Donor with Student Request',
      matchSub: 'Select an available Book Donation and an open Book Request to link them as Matched.',
      selectDonorLabel: 'Book Donation Offer',
      selectRequesterLabel: 'Book Request',
      matchNoteLabel: 'Match Summary Note',
      matchNotePlaceholder: 'e.g., Coordinated pickup for Dhaka North',
      matchActionBtn: 'Confirm Book Match',
      matchSuccessToast: 'Donor offer and student request marked as Matched.',
      matchEmptyHint: 'Both a Book Donation and a Book Request are needed to create a match.',
      oppFormTitle: 'Publish / Edit Opportunity',
      oppTitleLabel: 'Opportunity Title',
      oppOrgLabel: 'Organizer / Provider',
      oppCatLabel: 'Category',
      oppDeadlineLabel: 'Deadline (optional)',
      oppEligibilityLabel: 'Eligibility (optional)',
      oppUrlLabel: 'Official Link (https://...)',
      oppSummaryLabel: 'Summary',
      oppPublishLabel: 'Publish publicly immediately',
      oppSaveBtn: 'Save Opportunity',
      oppSavedToast: 'Opportunity saved.',
      volFormTitle: 'Publish / Edit Volunteer Activity',
      volTitleLabel: 'Activity Title',
      volAreaLabel: 'Area / Online',
      volScheduleLabel: 'Date / Schedule',
      volNeededLabel: 'Volunteers Needed',
      volDescLabel: 'Activity Description',
      volSaveBtn: 'Save Volunteer Activity',
      volSavedToast: 'Volunteer activity saved.',
      histFormTitle: 'Add / Edit Historical Contribution Record',
      histUnknownHint:
        'Leave unknown dates, quantities, beneficiaries, or evidence blank — they will display honestly as "Unknown". Never invent estimates.',
      histTitleLabel: 'Record Title',
      histCatLabel: 'Category',
      histDescLabel: 'Genuine Description of Work',
      histDateLabel: 'Activity Date (leave blank if unknown)',
      histQuantityLabel: 'Quantity / Items (leave blank if unknown)',
      histBeneficiariesLabel: 'Beneficiaries (leave blank if unknown)',
      histLocationLabel: 'Location (leave blank if unknown)',
      histEvidenceLabel: 'Evidence / Reference Note (leave blank if unknown)',
      histVerificationLabel: 'Verification Status',
      histSaveBtn: 'Save Historical Record',
      histSavedToast: 'Historical contribution record saved.',
      editBtn: 'Edit',
      resetFormBtn: 'Clear Form',
    },
    extracurricular: {
      headerTitle: 'Extracurricular Activities',
      headerSub: 'Competitions, student clubs, workshops, leadership roles & your personal achievement log',
      subViews: {
        discover: 'Explore Activities',
        myActivities: 'My Activities & Achievements',
        sharedShowcase: 'Student Showcase',
      },
      types: {
        All: 'All Types',
        competition: 'Competitions',
        club: 'Clubs & Organizations',
        event_workshop: 'Events & Workshops',
        leadership: 'Leadership Opportunities',
      },
      categories: {
        All: 'All Categories',
        science_fair: 'Science Fair',
        olympiad: 'Olympiad',
        debate: 'Debate',
        quiz: 'Quiz',
        cultural: 'Cultural',
        sports: 'Sports',
        programming: 'Programming',
        robotics: 'Robotics',
        social_org: 'Social Organization',
        seminar_workshop: 'Seminar / Workshop',
        training_camp: 'Training / Camp',
        conference: 'Conference',
        student_leader: 'Student Leadership',
        other: 'Other',
      },
      formats: {
        All: 'All Formats',
        online: 'Online',
        in_person: 'In-Person',
        hybrid: 'Hybrid',
      },
      filters: {
        typeLabel: 'Activity Type',
        categoryLabel: 'Category',
        formatLabel: 'Format',
        datePlaceholder: 'Filter by date (e.g., 2026-08 or Aug)',
        locationPlaceholder: 'Filter by city, district (e.g., Chatkhil, Noakhali) or online...',
        resetBtn: 'Reset Filters',
      },
      board: {
        noOpportunities: 'No extracurricular competitions, clubs, events, or leadership calls published yet.',
        noFiltered: 'No extracurricular opportunities match your selected filters.',
        organizerLabel: 'Organizer:',
        eventDateLabel: 'Event Date:',
        deadlineLabel: 'Deadline:',
        eligibilityLabel: 'Eligibility:',
        locationLabel: 'Location:',
        regDetailsLabel: 'Registration:',
        regOpenBtn: 'Registration / Details',
      },
      myActivities: {
        title: 'My Extracurricular Activities & Achievements',
        sub: 'Keep a structured portfolio of competitions, clubs, events, certificates, and leadership roles.',
        privacyBanner:
          'Private by Default: Everything you log here stays private on your device (and your account if signed in). Public sharing happens ONLY when you check consent AND a moderator approves it.',
        formAddTitle: 'Record Activity or Achievement',
        formEditTitle: 'Edit Activity Record',
        titleLabel: 'Activity / Competition / Role Title',
        titlePlaceholder: 'e.g., National Science Olympiad Regional Round / Debate Club President',
        typeLabel: 'Activity Type',
        categoryLabel: 'Category',
        organizerLabel: 'Organizer / Club / Institution (optional)',
        organizerPlaceholder: 'e.g., Bangladesh Mathematical Olympiad / School Science Club',
        dateLabel: 'Date (optional)',
        formatLabel: 'Format',
        locationLabel: 'Location / Online Platform (optional)',
        locationPlaceholder: 'e.g., Chatkhil, Noakhali / Online',
        roleLabel: 'Role / Position (optional)',
        rolePlaceholder: 'e.g., Participant, Team Lead, General Secretary, Volunteer',
        awardLabel: 'Award / Recognition / Outcome (optional)',
        awardPlaceholder: 'e.g., 1st Runner-Up, Best Speaker, Certificate of Completion',
        descLabel: 'Experience & Learning Summary',
        descPlaceholder: 'Describe what you built, learned, organized, or achieved...',
        evidenceUrlLabel: 'Certificate / Evidence Link (optional https://...)',
        evidenceUrlPlaceholder: 'https://...',
        evidenceFileLabel: 'Upload Certificate or Evidence (optional)',
        evidenceFileHint: 'PNG, JPG, WEBP or PDF up to 250 KB',
        selectedFileLabel: 'Attached file:',
        removeFileBtn: 'Remove File',
        viewAttachmentBtn: 'View Attachment',
        shareConsentLabel: 'I consent to share this achievement on the public Student Showcase after review',
        shareConsentHint:
          'Leave unchecked to keep this strictly private. You can withdraw consent anytime by editing.',
        publicNameLabel: 'Display Name for Public Showcase (optional)',
        publicNamePlaceholder: 'e.g., Class 10 Student, Chatkhil (or leave anonymous)',
        saveBtn: 'Save Activity Record',
        updateBtn: 'Update Activity Record',
        cancelEditBtn: 'Cancel Edit',
        editBtn: 'Edit',
        deleteBtn: 'Delete',
        confirmDeleteBtn: 'Confirm Delete',
        emptyList: 'You have not recorded any extracurricular activities yet. Add your first participation or award above.',
        showcaseTitle: 'Community Student Showcase',
        showcaseSub: 'Student achievements shared with explicit consent and approved by moderators.',
        showcaseEmpty: 'No shared student achievements have been approved for the showcase yet.',
        anonymousStudent: 'StudyOS Student',
        shareStatuses: {
          private: 'Private Only',
          pending_review: 'Shared (Pending Review)',
          approved: 'Approved on Showcase',
          rejected: 'Not Approved for Showcase',
        },
        savedPrivateToast: 'Saved privately to your personal extracurricular portfolio.',
        savedConsentPendingToast: 'Saved and submitted for Student Showcase review.',
        deletedToast: 'Activity record removed.',
        errTitle: 'Please enter an activity title (at least 2 characters).',
        errDesc: 'Please enter a short description (at least 5 characters).',
        errUrl: 'Certificate link must be a valid http:// or https:// URL.',
        errFileType: 'Only PNG, JPG, WEBP images or PDF files are supported.',
        errFileSize: 'File is too large. Please keep certificate/evidence under 250 KB.',
        errFileData: 'Could not read the selected file. Please try another file.',
      },
      admin: {
        oppFormTitle: 'Publish Extracurricular Opportunity',
        oppEditTitle: 'Edit Extracurricular Opportunity',
        titleLabel: 'Title (English / Primary)',
        titleBnLabel: 'Title in Bangla (optional)',
        organizerLabel: 'Organizer / Institution',
        eventDateLabel: 'Event Date / Schedule (e.g., 2026-08-15)',
        deadlineLabel: 'Registration Deadline (optional)',
        eligibilityLabel: 'Eligibility (e.g., Class 8-12)',
        locationLabel: 'Location / Platform',
        regDetailsLabel: 'How to Register / Instructions (optional)',
        regUrlLabel: 'Official Registration Link (https://...)',
        summaryLabel: 'Description / Details',
        summaryBnLabel: 'Bangla Summary (optional)',
        saveBtn: 'Save Extracurricular Item',
        oppSavedToast: 'Extracurricular opportunity saved.',
        oppDeletedToast: 'Extracurricular opportunity deleted.',
        manageTitle: 'Published & Draft Extracurricular Items',
        noOpps: 'No extracurricular opportunities created yet.',
        deleteBtn: 'Delete',
        moderationTitle: 'Student Showcase Moderation',
        moderationSub:
          'Only student achievements with explicit share consent appear here. Private records stay hidden.',
        noSharedSubmissions: 'No consented student achievements awaiting or in review.',
        approveBtn: 'Approve for Showcase',
        rejectBtn: 'Reject Sharing',
        approvedToast: 'Approved for public Student Showcase.',
        rejectedToast: 'Removed from public Student Showcase.',
      },
    },
  },
  bn: {
    headerTitle: 'কমিউনিটি সহায়তা',
    headerSubtitle: 'বই দান ও আবেদন, শিক্ষা সহায়তা, সুযোগ, স্বেচ্ছাসেবা ও কাজের রেকর্ড',
    backendLiveBadge: 'Firebase সংযুক্ত',
    backendLocalBadge: 'লোকাল মোড (Firebase সেটআপ বাকি)',
    backendOfflineBadge: 'অফলাইন — ডিভাইসে সংরক্ষিত',
    guestInfoNotice:
      'লগইন ছাড়াই গেস্ট মোডে আবেদন বা দান প্রস্তাব পাঠানো যায়। ব্যক্তিগত যোগাযোগের তথ্য সম্পূর্ণ গোপন রাখা হয়।',
    signInOptionalBtn: 'ঐচ্ছিক Google সাইন-ইন',
    signOutBtn: 'সাইন আউট',
    signedInAs: 'লগইন:',
    adminVerifiedBadge: 'অনুমোদিত অ্যাডমিন',
    profileModal: {
      title: 'শিক্ষার্থী প্রোফাইল সেটআপ',
      sub: 'আপনার ঐচ্ছিক Firebase-সংযুক্ত শিক্ষার্থী প্রোফাইল তৈরি করুন। আপনার বর্তমান অফলাইন অগ্রগতি ও গেস্ট মোড অক্ষুণ্ণ থাকবে।',
      displayNameLabel: 'প্রদর্শিত নাম (Display Name)',
      displayNamePlaceholder: 'আপনার নাম বা ডাকনাম',
      gradeLabel: 'শ্রেণি / শিক্ষাস্তর',
      institutionLabel: 'শিক্ষা প্রতিষ্ঠান / স্কুল / কলেজ (ঐচ্ছিক)',
      institutionPlaceholder: 'যেমন: চাটখিল সরকারি কলেজ',
      avatarLabel: 'প্রোফাইল প্রতীক / ইমোজি',
      saveBtn: 'প্রোফাইল সংরক্ষণ করুন',
      savedToast: 'শিক্ষার্থী প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে।',
      editProfileBtn: 'প্রোফাইল সম্পাদনা করুন',
      profileCardTitle: 'আমার শিক্ষার্থী প্রোফাইল',
    },
    tabs: {
      books: 'বই দান/আবেদন',
      assistance: 'সহায়তা ও অনুদান',
      opportunities: 'সুযোগসমূহ',
      extracurricular: 'সহশিক্ষা কার্যক্রম',
      volunteer: 'স্বেচ্ছাসেবা',
      history: 'পূর্বের রেকর্ড',
      outbox: 'আমার আবেদন',
      admin: 'অ্যাডমিন ইনবক্স',
    },
    subtypes: {
      book_donation: 'বই দান',
      book_request: 'বইয়ের আবেদন',
      educational_assistance: 'শিক্ষা সহায়তার আবেদন',
      other_donation: 'অন্যান্য অনুদান',
      volunteer_join: 'স্বেচ্ছাসেবায় অংশগ্রহণ',
    },
    statuses: {
      Pending: 'অপেক্ষমাণ (Pending)',
      'Under Review': 'পর্যালোচনাধীন',
      Approved: 'অনুমোদিত',
      Matched: 'ম্যাচ সম্পন্ন',
      'In Progress': 'চলমান',
      Fulfilled: 'সম্পন্ন হয়েছে',
      Rejected: 'প্রত্যাখ্যাত',
      Cancelled: 'বাতিল',
    },
    opportunityCategories: {
      All: 'সবগুলো',
      scholarship: 'বৃত্তি',
      course: 'কোর্স',
      competition: 'প্রতিযোগিতা',
      volunteering: 'স্বেচ্ছাসেবা',
      internship: 'ইন্টার্নশিপ',
      other: 'অন্যান্য',
    },
    historicalCategories: {
      book_donation: 'বই দান',
      educational_assistance: 'শিক্ষা সহায়তা',
      other_donation: 'অন্যান্য অনুদান',
      volunteer_activity: 'স্বেচ্ছাসেবামূলক কাজ',
      opportunity_support: 'সুযোগ ও গাইডেন্স',
      other: 'অন্যান্য',
    },
    contactMethods: {
      phone: 'ফোন কল',
      whatsapp: 'হোয়াটসঅ্যাপ',
      email: 'ইমেইল',
      other: 'অন্যান্য',
    },
    form: {
      privacyBanner:
        'গোপনীয়তা নিশ্চয়তা: আপনার নাম, ফোন নম্বর, ইমেইল ও ঠিকানা কেবল অনুমোদিত মডারেটরের সমন্বয়ের জন্য ব্যক্তিগতভাবে সংরক্ষিত থাকে এবং কখনোই জনসমক্ষে প্রকাশ করা হয় না।',
      offerBooksTab: 'বই দান করুন',
      requestBooksTab: 'বইয়ের আবেদন করুন',
      eduAidTab: 'শিক্ষা সহায়তা',
      otherDonationTab: 'অন্যান্য অনুদান',
      volunteerSignupTab: 'স্বেচ্ছাসেবক হিসেবে যুক্ত হোন',
      titleLabel: 'শিরোনাম / মূল বিষয়',
      titlePlaceholderBookOffer: 'যেমন: এইচএসসি পদার্থবিজ্ঞান ও রসায়ন বই সেট',
      titlePlaceholderBookReq: 'যেমন: নবম-দশম শ্রেণির উচ্চতর গণিত বই প্রয়োজন',
      titlePlaceholderAid: 'যেমন: ফর্ম ফিলাপ বা খাতা-কলম সহায়তা প্রয়োজন',
      titlePlaceholderOther: 'যেমন: খাতা, ক্যালকুলেটর, স্কুল ব্যাগ বা জ্যামিতি বক্স',
      titlePlaceholderVol: 'যেমন: চাটখিল, নোয়াখালীতে বই সংগ্রহ কার্যক্রমে সাহায্য করতে চাই',
      classOrCategoryLabel: 'শ্রেণি / ধরন',
      classOrCategoryPlaceholder: 'যেমন: ক্লাস ৯-১০ / এইচএসসি / ভর্তি পরীক্ষা / সাধারণ',
      subjectOrItemLabel: 'বইয়ের নাম বা উপকরণ',
      subjectOrItemPlaceholder: 'যেমন: পদার্থবিজ্ঞান ১ম পত্র (NCTB), ৩টি খাতা',
      quantityLabel: 'পরিমাণ',
      quantityPlaceholder: 'যেমন: ৩টি বই / ১ সেট',
      areaLabel: 'জেলা / এলাকা (পূর্ণ ঠিকানা ছাড়া)',
      areaPlaceholder: 'যেমন: চাটখিল, নোয়াখালী',
      descriptionLabel: 'বিস্তারিত বিবরণ',
      descriptionPlaceholder: 'বইয়ের সংস্করণ, অবস্থা, প্রয়োজনের কারণ বা কীভাবে সাহায্য করতে চান লিখুন...',
      privateContactHeading: 'ব্যক্তিগত যোগাযোগের তথ্য (কখনো পাবলিক হবে না)',
      contactNameLabel: 'আপনার নাম',
      contactNamePlaceholder: 'আপনার নাম লিখুন',
      preferredMethodLabel: 'যোগাযোগের পছন্দের মাধ্যম',
      phoneLabel: 'ফোন / হোয়াটসঅ্যাপ নম্বর',
      phonePlaceholder: 'যেমন: 01XXXXXXXXX',
      emailLabel: 'ইমেইল',
      emailPlaceholder: 'optional@example.com',
      addressLabel: 'সংগ্রহ বা পৌঁছে দেওয়ার ঠিকানা',
      addressPlaceholder: 'যেমন: চাটখিল, নোয়াখালী, বাংলাদেশ (শুধুমাত্র মডারেটরের সমন্বয়ের জন্য গোপন রাখা হবে)',
      submitBtn: 'নিরাপদভাবে জমা দিন',
      submittingBtn: 'জমা হচ্ছে...',
      savedSyncedToast: 'সফলভাবে জমা হয়েছে। মডারেটর শীঘ্রই যাচাই করবেন।',
      savedOfflineToast: 'অফলাইন অবস্থায় নিরাপদে "আমার আবেদন"-এ সংরক্ষিত হয়েছে—কোনো তথ্য হারায়নি।',
      savedLocalOnlyToast: 'ডিভাইসে সংরক্ষিত হয়েছে। অনলাইনে শেয়ার করতে Firebase সেটআপ প্রয়োজন।',
      savedRetryFailedToast: 'সার্ভারে পাঠানো যায়নি — পরে পাঠানোর জন্য "আমার আবেদন"-এ সংরক্ষিত রয়েছে।',
      errMissingTitle: 'অনুগ্রহ করে একটি স্পষ্ট শিরোনাম লিখুন (কমপক্ষে ২ অক্ষর)।',
      errMissingDesc: 'অনুগ্রহ করে সংক্ষিপ্ত বিবরণ লিখুন (কমপক্ষে ৫ অক্ষর)।',
      errMissingContact: 'অনুগ্রহ করে ব্যক্তিগত যোগাযোগ অংশে আপনার নাম লিখুন।',
      errMissingChannel: 'সমন্বয়ের জন্য অন্তত ফোন নম্বর, ইমেইল বা ঠিকানা দিন।',
      spamTooFast: 'জমা দেওয়ার আগে অনুগ্রহ করে তথ্যগুলো সঠিকভাবে পূরণ করুন।',
      spamCooldown: 'স্প্যাম প্রতিরোধের জন্য অনুগ্রহ করে {seconds} সেকেন্ড পর আবার চেষ্টা করুন।',
      spamHourlyLimit: 'এক ঘণ্টায় সর্বোচ্চ আবেদনের সীমা পূর্ণ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
      spamBlocked: 'অ্যান্টি-স্প্যাম যাচাইয়ে জমা দেওয়া স্থগিত হয়েছে।',
    },
    publicBoard: {
      bookListingsTitle: 'উপলব্ধ ও আবেদিত বইয়ের তালিকা (গোপনীয়তা-সুরক্ষিত)',
      bookListingsSub: 'মডারেটরের অনুমোদিত তালিকা এখানে ব্যক্তিগত তথ্য ছাড়া দেখানো হয়।',
      noBookListings: 'এখনো কোনো পাবলিক বইয়ের তালিকা অনুমোদিত হয়নি।',
      opportunitiesTitle: 'বৃত্তি, কোর্স, প্রতিযোগিতা ও ইন্টার্নশিপ',
      opportunitiesSub: 'শিক্ষার্থীদের জন্য যাচাইকৃত সুযোগসমূহ।',
      noOpportunities: 'এখনো কোনো সুযোগ প্রকাশ করা হয়নি।',
      applyOpenBtn: 'বিস্তারিত দেখুন',
      deadlineLabel: 'শেষ সময়:',
      eligibilityLabel: 'যোগ্যতা:',
      volunteerTitle: 'স্বেচ্ছাসেবামূলক কার্যক্রম',
      volunteerSub: 'বই সংগ্রহ, মেন্টরিং বা শিক্ষামূলক উদ্যোগে অংশ নিন।',
      noVolunteerActivities: 'এখনো কোনো স্বেচ্ছাসেবামূলক কার্যক্রম প্রকাশ করা হয়নি।',
      areaPrefix: 'এলাকা:',
      schedulePrefix: 'সময়সূচি:',
      neededPrefix: 'প্রয়োজনীয় স্বেচ্ছাসেবক:',
      historyTitle: 'পূর্বের অবদান ও কাজের রেকর্ড',
      historySub: 'বাস্তব ও পূর্ববর্তী কাজের রেকর্ড ধীরে ধীরে যুক্ত করা হচ্ছে। অযাচাইকৃত তথ্য স্পষ্টভাবে চিহ্নিত থাকে।',
      noHistory: 'এখনো কোনো পূর্বের কাজের রেকর্ড যুক্ত করা হয়নি।',
      verifiedBadge: 'পর্যালোচিত ও যাচাইকৃত',
      unverifiedBadge: 'অযাচাইকৃত (পর্যালোচনা বাকি)',
      unknownValue: 'অজানা',
      dateField: 'তারিখ',
      quantityField: 'পরিমাণ',
      beneficiariesField: 'উপকৃত শিক্ষার্থী',
      locationField: 'স্থান',
      evidenceField: 'তথ্যসূত্র / নোট',
      outboxTitle: 'আমার আবেদন ও প্রস্তাব (ডিভাইসে সংরক্ষিত)',
      outboxSub: 'অফলাইন বা ব্যর্থ হওয়া আবেদনগুলো এখানে সুরক্ষিত থাকে, পরে আবার পাঠানো যায়।',
      outboxEmpty: 'এই ডিভাইস থেকে এখনো কোনো কমিউনিটি আবেদন বা প্রস্তাব পাঠানো হয়নি।',
      retrySyncBtn: 'পুনরায় সিঙ্ক করুন',
      syncSynced: 'সার্ভারে সিঙ্ক হয়েছে',
      syncQueued: 'অফলাইনে অপেক্ষমাণ',
      syncLocalOnly: 'শুধু ডিভাইসে সংরক্ষিত',
      syncFailed: 'সিঙ্ক ব্যর্থ — আবার চেষ্টা করুন',
      privateContactStoredNote: 'মডারেটরের জন্য ব্যক্তিগত যোগাযোগ তথ্য সংরক্ষিত',
    },
    admin: {
      title: 'কমিউনিটি অ্যাডমিন ইনবক্স',
      subtitle: 'আবেদন যাচাই, বই দাতা-গ্রহীতা ম্যাচিং, সুযোগ ও পূর্বের কাজের রেকর্ড পরিচালনা',
      notConfiguredNotice:
        'Firebase কনফিগার করা হয়নি (বিস্তারিত FIREBASE_SETUP.md ফাইলে দেখুন)। লাইভ সার্ভার সিঙ্কের জন্য Firebase Auth ও Firestore সেটআপ প্রয়োজন।',
      enablePreviewBtn: 'লোকাল প্রিভিউ স্যান্ডবক্স চালু করুন',
      disablePreviewBtn: 'লোকাল প্রিভিউ বন্ধ করুন',
      previewBanner:
        'শুধুমাত্র লোকাল প্রিভিউ স্যান্ডবক্স — পরিবর্তনগুলো শুধু এই ডিভাইসে পরীক্ষামূলকভাবে সেভ হচ্ছে, লাইভ সার্ভারে নয়।',
      authRequiredNotice: 'লাইভ অ্যাডমিন ইনবক্স দেখতে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।',
      notAdminNotice: 'এই অ্যাকাউন্টটি Firestore-এর community_admins তালিকায় অনুমোদিত নয়।',
      subTabs: {
        inbox: 'ইনবক্স',
        matching: 'বই ম্যাচিং',
        opportunities: 'সুযোগ',
        extracurricular: 'সহশিক্ষা',
        volunteer: 'স্বেচ্ছাসেবা',
        history: 'পূর্বের রেকর্ড',
      },
      filterAll: 'সব অবস্থা',
      noSubmissions: 'এই ফিল্টারে কোনো আবেদন বা প্রস্তাব পাওয়া যায়নি।',
      viewContactBtn: 'ব্যক্তিগত যোগাযোগ দেখুন',
      hideContactBtn: 'যোগাযোগ লুকান',
      adminNoteLabel: 'মডারেটর নোট',
      adminNotePlaceholder: 'সমন্বয় নোট বা ম্যাচ সংক্রান্ত তথ্য...',
      saveStatusBtn: 'অবস্থা আপডেট করুন',
      publishAnonBookBtn: 'তথ্য গোপন রেখে পাবলিক তালিকায় দিন',
      publishedAnonToast: 'ব্যক্তিগত তথ্য ছাড়াই বইয়ের তালিকা প্রকাশিত হয়েছে।',
      statusUpdatedToast: 'আবেদনের অবস্থা আপডেট হয়েছে।',
      matchTitle: 'বই দাতা ও শিক্ষার্থীর আবেদন ম্যাচ করুন',
      matchSub: 'একটি বই দান প্রস্তাব এবং একটি বইয়ের আবেদন বেছে নিয়ে উভয়ের স্ট্যাটাস "ম্যাচ সম্পন্ন" করুন।',
      selectDonorLabel: 'বই দান প্রস্তাব',
      selectRequesterLabel: 'বইয়ের আবেদন',
      matchNoteLabel: 'ম্যাচিং নোট',
      matchNotePlaceholder: 'যেমন: ঢাকা উত্তর এলাকায় হস্তান্তরের সমন্বয়',
      matchActionBtn: 'বই ম্যাচ নিশ্চিত করুন',
      matchSuccessToast: 'বই দাতা ও শিক্ষার্থীর আবেদন ম্যাচ হিসেবে চিহ্নিত হয়েছে।',
      matchEmptyHint: 'ম্যাচ করার জন্য অন্তত একটি বই দান প্রস্তাব ও একটি বইয়ের আবেদন প্রয়োজন।',
      oppFormTitle: 'নতুন সুযোগ প্রকাশ / সম্পাদনা',
      oppTitleLabel: 'শিরোনাম',
      oppOrgLabel: 'আয়োজক / প্রতিষ্ঠান',
      oppCatLabel: 'ধরন',
      oppDeadlineLabel: 'শেষ সময় (ঐচ্ছিক)',
      oppEligibilityLabel: 'যোগ্যতা (ঐচ্ছিক)',
      oppUrlLabel: 'অফিশিয়াল লিংক (https://...)',
      oppSummaryLabel: 'সংক্ষিপ্ত বিবরণ',
      oppPublishLabel: 'সরাসরি পাবলিক তালিকায় প্রকাশ করুন',
      oppSaveBtn: 'সুযোগ সংরক্ষণ করুন',
      oppSavedToast: 'সুযোগ সংরক্ষিত হয়েছে।',
      volFormTitle: 'স্বেচ্ছাসেবা কার্যক্রম প্রকাশ / সম্পাদনা',
      volTitleLabel: 'কার্যক্রমের শিরোনাম',
      volAreaLabel: 'এলাকা / অনলাইন',
      volScheduleLabel: 'তারিখ ও সময়সূচি',
      volNeededLabel: 'স্বেচ্ছাসেবক সংখ্যা',
      volDescLabel: 'কার্যক্রমের বিবরণ',
      volSaveBtn: 'কার্যক্রম সংরক্ষণ করুন',
      volSavedToast: 'স্বেচ্ছাসেবা কার্যক্রম সংরক্ষিত হয়েছে।',
      histFormTitle: 'পূর্বের অবদানের রেকর্ড যোগ / সম্পাদনা',
      histUnknownHint:
        'তারিখ, পরিমাণ, উপকৃতের সংখ্যা বা প্রমাণপত্র জানা না থাকলে ফাঁকা রাখুন—সেখানে স্বয়ংক্রিয়ভাবে "অজানা" দেখাবে। কখনোই অনুমানভিত্তিক সংখ্যা বসাবেন না।',
      histTitleLabel: 'কাজের শিরোনাম',
      histCatLabel: 'বিভাগ',
      histDescLabel: 'বাস্তব কাজের বিবরণ',
      histDateLabel: 'কাজের তারিখ (জানা না থাকলে ফাঁকা রাখুন)',
      histQuantityLabel: 'পরিমাণ / উপকরণ (জানা না থাকলে ফাঁকা রাখুন)',
      histBeneficiariesLabel: 'উপকৃত সংখ্যা (জানা না থাকলে ফাঁকা রাখুন)',
      histLocationLabel: 'স্থান (জানা না থাকলে ফাঁকা রাখুন)',
      histEvidenceLabel: 'নোট / প্রমাণসূত্র (জানা না থাকলে ফাঁকা রাখুন)',
      histVerificationLabel: 'যাচাই অবস্থা',
      histSaveBtn: 'ঐতিহাসিক রেকর্ড সংরক্ষণ করুন',
      histSavedToast: 'পূর্বের অবদানের রেকর্ড সংরক্ষিত হয়েছে।',
      editBtn: 'সম্পাদনা',
      resetFormBtn: 'ফর্ম পরিষ্কার করুন',
    },
    extracurricular: {
      headerTitle: 'সহশিক্ষা কার্যক্রম',
      headerSub: 'প্রতিযোগিতা, ক্লাব ও সংগঠন, ওয়ার্কশপ, নেতৃত্বের সুযোগ এবং আপনার অর্জন সংরক্ষণ',
      subViews: {
        discover: 'কার্যক্রম খুঁজুন',
        myActivities: 'আমার কার্যক্রম ও অর্জন',
        sharedShowcase: 'শিক্ষার্থী শোকেস',
      },
      types: {
        All: 'সব ধরন',
        competition: 'প্রতিযোগিতা',
        club: 'ক্লাব ও সংগঠন',
        event_workshop: 'ইভেন্ট ও ওয়ার্কশপ',
        leadership: 'নেতৃত্বের সুযোগ',
      },
      categories: {
        All: 'সব বিভাগ',
        science_fair: 'বিজ্ঞান মেলা',
        olympiad: 'অলিম্পিয়াড',
        debate: 'বিতর্ক',
        quiz: 'কুইজ',
        cultural: 'সাংস্কৃতিক',
        sports: 'খেলাধুলা',
        programming: 'প্রোগ্রামিং',
        robotics: 'রোবোটিক্স',
        social_org: 'সামাজিক সংগঠন',
        seminar_workshop: 'সেমিনার ও ওয়ার্কশপ',
        training_camp: 'প্রশিক্ষণ / ক্যাম্প',
        conference: 'সম্মেলন (Conference)',
        student_leader: 'শিক্ষার্থী নেতৃত্ব',
        other: 'অন্যান্য',
      },
      formats: {
        All: 'সব মাধ্যম',
        online: 'অনলাইন',
        in_person: 'সশরীরে',
        hybrid: 'হাইব্রিড (উভয়)',
      },
      filters: {
        typeLabel: 'কার্যক্রমের ধরন',
        categoryLabel: 'বিভাগ',
        formatLabel: 'মাধ্যম',
        datePlaceholder: 'তারিখ অনুযায়ী খুঁজুন (যেমন: 2026-08)',
        locationPlaceholder: 'শহর, জেলা (যেমন: চাটখিল, নোয়াখালী) বা অনলাইন লিখে খুঁজুন...',
        resetBtn: 'ফিল্টার রিসেট',
      },
      board: {
        noOpportunities: 'এখনো কোনো প্রতিযোগিতা, ক্লাব, ওয়ার্কশপ বা নেতৃত্বের সুযোগ প্রকাশ করা হয়নি।',
        noFiltered: 'নির্বাচিত ফিল্টারে কোনো সহশিক্ষা কার্যক্রম পাওয়া যায়নি।',
        organizerLabel: 'আয়োজক:',
        eventDateLabel: 'তারিখ:',
        deadlineLabel: 'শেষ সময়:',
        eligibilityLabel: 'যোগ্যতা:',
        locationLabel: 'স্থান:',
        regDetailsLabel: 'নিবন্ধন তথ্য:',
        regOpenBtn: 'নিবন্ধন / বিস্তারিত দেখুন',
      },
      myActivities: {
        title: 'আমার সহশিক্ষা কার্যক্রম ও অর্জন',
        sub: 'প্রতিযোগিতা, ক্লাব, ইভেন্ট, সার্টিফিকেট এবং নেতৃত্বের অভিজ্ঞতা নিজের পোর্টফোলিওতে সাজিয়ে রাখুন।',
        privacyBanner:
          'স্বয়ংক্রিয়ভাবে গোপন: আপনার লেখা সব অর্জন ডিভাইসে (এবং লগইন থাকলে আপনার অ্যাকাউন্টে) ব্যক্তিগতভাবে সংরক্ষিত থাকে। আপনি সম্মতি দিলে এবং মডারেটর অনুমোদন করলেই কেবল শোকেসে দেখাবে।',
        formAddTitle: 'নতুন কার্যক্রম বা অর্জন যোগ করুন',
        formEditTitle: 'কার্যক্রমের তথ্য সম্পাদনা',
        titleLabel: 'কার্যক্রম / প্রতিযোগিতা / পদের নাম',
        titlePlaceholder: 'যেমন: জাতীয় বিজ্ঞান অলিম্পিয়াড আঞ্চলিক পর্ব / ডিবেট ক্লাব সভাপতি',
        typeLabel: 'কার্যক্রমের ধরন',
        categoryLabel: 'বিভাগ',
        organizerLabel: 'আয়োজক / ক্লাব / প্রতিষ্ঠান (ঐচ্ছিক)',
        organizerPlaceholder: 'যেমন: বাংলাদেশ গণিত অলিম্পিয়াড / স্কুল বিজ্ঞান ক্লাব',
        dateLabel: 'তারিখ (ঐচ্ছিক)',
        formatLabel: 'মাধ্যম',
        locationLabel: 'স্থান / অনলাইন মাধ্যম (ঐচ্ছিক)',
        locationPlaceholder: 'যেমন: চাটখিল, নোয়াখালী / অনলাইন',
        roleLabel: 'পদবি বা ভূমিকা (ঐচ্ছিক)',
        rolePlaceholder: 'যেমন: অংশগ্রহণকারী, দলনেতা, সাধারণ সম্পাদক, স্বেচ্ছাসেবক',
        awardLabel: 'পুরস্কার / অর্জন / ফলাফল (ঐচ্ছিক)',
        awardPlaceholder: 'যেমন: প্রথম রানার-আপ, সেরা বক্তা, সার্টিফিকেট প্রাপ্ত',
        descLabel: 'অভিজ্ঞতা ও অর্জনের বিবরণ',
        descPlaceholder: 'কী তৈরি করেছেন, শিখেছেন বা নেতৃত্ব দিয়েছেন তা লিখুন...',
        evidenceUrlLabel: 'সার্টিফিকেট বা প্রমাণের লিংক (ঐচ্ছিক https://...)',
        evidenceUrlPlaceholder: 'https://...',
        evidenceFileLabel: 'সার্টিফিকেট বা প্রমাণপত্র আপলোড করুন (ঐচ্ছিক)',
        evidenceFileHint: 'PNG, JPG, WEBP অথবা PDF ফাইল (সর্বোচ্চ ২৫০ KB)',
        selectedFileLabel: 'সংযুক্ত ফাইল:',
        removeFileBtn: 'ফাইল সরান',
        viewAttachmentBtn: 'সংযুক্তি দেখুন',
        shareConsentLabel: 'মডারেটরের যাচাইয়ের পর শিক্ষার্থী শোকেসে আমার এই অর্জন প্রকাশ করতে সম্মত আছি',
        shareConsentHint:
          'সম্পূর্ণ ব্যক্তিগত রাখতে এটি আনচেক রাখুন। পরবর্তীতে সম্পাদনা করে যেকোনো সময় সম্মতি প্রত্যাহার করা যাবে।',
        publicNameLabel: 'পাবলিক শোকেসে প্রদর্শিত নাম (ঐচ্ছিক)',
        publicNamePlaceholder: 'যেমন: দশম শ্রেণির শিক্ষার্থী, চাটখিল (ফাঁকা রাখলে নাম গোপন থাকবে)',
        saveBtn: 'অর্জন সংরক্ষণ করুন',
        updateBtn: 'তথ্য আপডেট করুন',
        cancelEditBtn: 'সম্পাদনা বাতিল',
        editBtn: 'সম্পাদনা',
        deleteBtn: 'মুছুন',
        confirmDeleteBtn: 'মুছে ফেলুন নিশ্চিত',
        emptyList: 'আপনি এখনো কোনো সহশিক্ষা কার্যক্রম বা অর্জন যোগ করেননি। উপরে ফর্ম পূরণ করে প্রথম রেকর্ড যোগ করুন।',
        showcaseTitle: 'শিক্ষার্থী শোকেস',
        showcaseSub: 'শিক্ষার্থীদের সম্মতিতে এবং মডারেটরের অনুমোদনে প্রকাশিত অর্জনসমূহ।',
        showcaseEmpty: 'এখনো কোনো শিক্ষার্থীর অর্জন শোকেসে প্রকাশের জন্য অনুমোদিত হয়নি।',
        anonymousStudent: 'StudyOS শিক্ষার্থী',
        shareStatuses: {
          private: 'শুধুমাত্র ব্যক্তিগত',
          pending_review: 'শেয়ারের অনুরোধ (যাচাই বাকি)',
          approved: 'শোকেসে প্রকাশিত',
          rejected: 'শোকেসে অনুমোদিত নয়',
        },
        savedPrivateToast: 'আপনার ব্যক্তিগত সহশিক্ষা পোর্টফোলিওতে সংরক্ষিত হয়েছে।',
        savedConsentPendingToast: 'সংরক্ষিত হয়েছে এবং শিক্ষার্থী শোকেসে পর্যালোচনার জন্য পাঠানো হয়েছে।',
        deletedToast: 'কার্যক্রমের রেকর্ড মুছে ফেলা হয়েছে।',
        errTitle: 'অনুগ্রহ করে কার্যক্রমের শিরোনাম লিখুন (কমপক্ষে ২ অক্ষর)।',
        errDesc: 'অনুগ্রহ করে সংক্ষিপ্ত বিবরণ লিখুন (কমপক্ষে ৫ অক্ষর)।',
        errUrl: 'সার্টিফিকেটের লিংক অবশ্যই বৈধ http:// বা https:// ঠিকানা হতে হবে।',
        errFileType: 'শুধুমাত্র PNG, JPG, WEBP ছবি অথবা PDF ফাইল আপলোড করা যাবে।',
        errFileSize: 'ফাইলের আকার বেশি বড়। অনুগ্রহ করে ২৫০ KB-এর নিচের ফাইল নির্বাচন করুন।',
        errFileData: 'ফাইলটি পড়া যায়নি। অনুগ্রহ করে অন্য একটি ফাইল চেষ্টা করুন।',
      },
      admin: {
        oppFormTitle: 'সহশিক্ষা কার্যক্রম প্রকাশ করুন',
        oppEditTitle: 'সহশিক্ষা কার্যক্রম সম্পাদনা',
        titleLabel: 'শিরোনাম (ইংরেজি / মূল)',
        titleBnLabel: 'বাংলা শিরোনাম (ঐচ্ছিক)',
        organizerLabel: 'আয়োজক / প্রতিষ্ঠান / ক্লাব',
        eventDateLabel: 'অনুষ্ঠানের তারিখ / সময় (যেমন: 2026-08-15)',
        deadlineLabel: 'আবেদনের শেষ সময় (ঐচ্ছিক)',
        eligibilityLabel: 'যোগ্যতা (যেমন: ৮ম-১২শ শ্রেণি)',
        locationLabel: 'স্থান / অনলাইন মাধ্যম',
        regDetailsLabel: 'নিবন্ধনের নিয়মাবলি (ঐচ্ছিক)',
        regUrlLabel: 'অফিশিয়াল নিবন্ধন লিংক (https://...)',
        summaryLabel: 'বিস্তারিত বিবরণ',
        summaryBnLabel: 'বাংলা বিবরণ (ঐচ্ছিক)',
        saveBtn: 'সহশিক্ষা তথ্য সংরক্ষণ করুন',
        oppSavedToast: 'সহশিক্ষা কার্যক্রম সংরক্ষিত হয়েছে।',
        oppDeletedToast: 'সহশিক্ষা কার্যক্রম মুছে ফেলা হয়েছে।',
        manageTitle: 'সংরক্ষিত সহশিক্ষা সুযোগ ও ক্লাব তালিকা',
        noOpps: 'এখনো কোনো সহশিক্ষা কার্যক্রম তৈরি করা হয়নি।',
        deleteBtn: 'মুছুন',
        moderationTitle: 'শিক্ষার্থী শোকেস অনুমোদন',
        moderationSub:
          'কেবল যেসব শিক্ষার্থী স্পষ্টভাবে শেয়ার করার সম্মতি দিয়েছেন কেবল সেগুলো এখানে দেখাবে। ব্যক্তিগত রেকর্ড গোপন থাকে।',
        noSharedSubmissions: 'শোকেস পর্যালোচনার জন্য সম্মতিপ্রাপ্ত কোনো আবেদন নেই।',
        approveBtn: 'শোকেসে অনুমোদন দিন',
        rejectBtn: 'শেয়ার প্রত্যাখ্যান করুন',
        approvedToast: 'শিক্ষার্থী শোকেসে অনুমোদিত হয়েছে।',
        rejectedToast: 'শিক্ষার্থী শোকেস থেকে সরানো হয়েছে।',
      },
    },
  },
};
