
export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
  role: 'employee' | 'admin';
  xp: number;
  level: number;
  streakDays: number;
  badges: string[];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  category: 'Mindset' | 'Skill' | 'Execution' | 'Strategy';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  isLocked: boolean;
  progress: number; // 0 to 100
  xpReward: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  avatar: string;
  highFives: number; // New field for social engagement
}

export interface TaskTicket {
  id: string;
  moduleId: string;
  userId: string;
  status: 'pending' | 'in-progress' | 'completed';
  description: string;
  deadline: string;
  createdAt: string;
}

export interface ResourceLink {
  id: string;
  title: string;
  url: string;
  type: 'article' | 'video' | 'podcast';
  source: string;
  duration?: string; // e.g. "5 min read" or "12:30"
  isNew?: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'reward';
  timestamp: Date;
  isRead: boolean;
}

export enum LayerType {
  LEARN = 'LEARN',
  ASSIST = 'ASSIST',
  DELEGATE = 'DELEGATE',
}
