const enc = encodeURIComponent;

export const EP = {
  auth: {
    signUp: '/auth/sign-up',
    resendOtp: (userID: string) => `/auth/sign-up/${userID}`,
    signIn: '/auth/sign-in',
    unverifiedUser: (email: string) => `/auth/unverified-user/${enc(email)}`,
    prefix: '/auth/',
  },

  users: {
    profile: (userID: string) => `/users/profiles/of-user/${userID}`,
    guestView: (userID: string) => `/users/profiles/guest-view/${userID}`,
    avatar: (userID: string) => `/users/profile-images/of-user/${userID}`,
    changePassword: (userID: string) => `/users/change-password/${userID}`,
    deleteAccount: (userID: string) => `/users/delete-account/${userID}`,
  },

  family: {
    root: '/users/family',
    ofUser: (userID: string) => `/users/family/of-user/${userID}`,
    byId: (familyID: string) => `/users/family/${familyID}`,
    member: (familyID: string) => `/users/family/${familyID}/member`,
  },

  tasks: {
    ofUser: (userID: string) => `/users/scheduled-tasks/of-user/${userID}`,
    days: '/users/scheduled-tasks/day',
    day: (dayID: string) => `/users/scheduled-tasks/day/${dayID}`,
    create: '/users/scheduled-tasks',
    byId: (taskID: string) => `/users/scheduled-tasks/${taskID}`,
  },

  children: {
    root: '/children',
    ofUser: (userID: string) => `/children/of-user/${userID}`,
    byId: (childID: string) => `/children/${childID}`,
    avatar: (childID: string) => `/children/profile-images/of-child/${childID}`,

    growth: (childID: string) => `/children/${childID}/grow-up-records`,
    growthRoot: '/children/grow-up-records',

    vaccines: (childID: string) => `/children/${childID}/vaccination-records`,
    vaccineRoot: '/children/vaccination-records',
    applyRecommendations: (childID: string) => `/children/${childID}/vaccination-records/apply-recommendations`,

    diaries: (childID: string) => `/children/${childID}/child-diary`,
    diaryRoot: '/children/child-diary',
    sleeping: (diaryID: string) => `/children/child-diary/${diaryID}/sleeping-records`,
    diapering: (diaryID: string) => `/children/child-diary/${diaryID}/diapering-records`,
    eating: (diaryID: string) => `/children/child-diary/${diaryID}/eating-records`,
    sleepingRoot: '/children/child-diary/sleeping-records',
    diaperingRoot: '/children/child-diary/diapering-records',
    eatingRoot: '/children/child-diary/eating-records',
    dailyMoments: (diaryID: string) => `/children/child-diary/${diaryID}/daily-moments`,
    momentRoot: '/children/child-diary/daily-moments',
  },

  mothers: {
    diaryRoot: '/mothers/diary',
    diaryOfUser: (userID: string) => `/mothers/diary/of-user/${userID}`,
    healthExamRoot: '/mothers/diary/health-examinations',
    healthExamsOfUser: (userID: string) => `/mothers/diary/health-examinations/of-user/${userID}`,
  },

  medical: {
    chatbotAsk: '/medical-referenced/chatbot/ask',
    whoGrowth: '/medical-referenced/WHO/growth-references',
    injectionRecommendations: '/medical-referenced/vietnamMOH/injection-recommendations',
  },

  notifications: {
    ofUser: (userID: string, offset: number, limit: number) =>
      `/notifications/of-user/${userID}/${offset}/${limit}`,
    byId: (notificationID: string) => `/notifications/${notificationID}`,
    markRead: '/notifications',
  },
} as const;
