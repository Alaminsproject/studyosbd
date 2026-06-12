
export interface Chapter {
  id: string;
  name: string;
  completed: boolean;
  completedAt?: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  chapters: Chapter[];
}

export interface StudySession {
  id: string;
  duration: number; // seconds
  timestamp: string;
  type: 'pomodoro' | 'stopwatch';
  xpEarnings: number;
}

export interface ExamRoutineItem {
  id: string;
  subject: string;
  date: string;
  time: string;
  type: string;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  completedAt?: string;
}

export interface UserState {
  xp: number;
  streak: number;
  lastActiveDate: string;
  studyTime: number; // total seconds
  subjects: Subject[];
  tasks: Task[];
  history: StudySession[];
  examRoutine: ExamRoutineItem[];
  streakFreezeCount: number;
  achievements: string[];
  activeTimer: {
    endTime: string | null;
    timeLeft: number;
    mode: 'study' | 'break';
    sessions: number;
  } | null;
  pomodoroConfig: {
    studyTime: number; // minutes
    breakTime: number; // minutes
  };
}
