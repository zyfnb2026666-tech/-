export type TaskStatus = 'todo' | 'inprogress' | 'completed';

export interface Task {
  id: string;
  title: string;
  tag: string;
  tagColor: string; // Tailwind class background / text colors
  duration: number; // in minutes
  status: TaskStatus;
}

export type FocusType = 'work' | 'shortBreak' | 'longBreak';

export interface FocusStats {
  durationMinutes: number;
  count: number;
  completedTasks: number;
  efficiency: number;
}

export interface SettingsState {
  autoStart: boolean;
  minimizeToTray: boolean;
  soundEnabled: boolean;
  language: 'zh-CN' | 'en';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'neutral';
}
