import React, { useState, useEffect } from 'react';
import WindowFrame from './components/WindowFrame';
import FocusTab from './components/FocusTab';
import TasksTab from './components/TasksTab';
import StatsTab from './components/StatsTab';
import SettingsTab from './components/SettingsTab';
import ToastsList from './components/ToastsList';
import { Task, FocusStats, SettingsState, AppNotification } from './types';
import { INITIAL_TASKS } from './data';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('focus');

  // Disable dynamic wheel scroll behavior globally to enforce single-view layout integrity
  useEffect(() => {
    const preventWheelScroll = (e: WheelEvent) => {
      e.preventDefault();
    };
    window.addEventListener('wheel', preventWheelScroll, { passive: false });
    return () => {
      window.removeEventListener('wheel', preventWheelScroll);
    };
  }, []);

  // Load and preserve tasks data
  const [tasks, setTasks] = useState<Task[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fs_tasks');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return INITIAL_TASKS;
  });

  // Save tasks to local storage
  useEffect(() => {
    localStorage.setItem('fs_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Load and preserve settings
  const [settings, setSettings] = useState<SettingsState>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fs_settings');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return {
      autoStart: false,
      minimizeToTray: true,
      soundEnabled: true,
      language: 'zh-CN'
    };
  });

  useEffect(() => {
    localStorage.setItem('fs_settings', JSON.stringify(settings));
  }, [settings]);

  // Load and preserve stats
  const [timeStats, setTimeStats] = useState<FocusStats>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fs_stats');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return {
      durationMinutes: 265, // 4 hours 25 mins
      count: 8,
      completedTasks: 6,
      efficiency: 85
    };
  });

  useEffect(() => {
    localStorage.setItem('fs_stats', JSON.stringify(timeStats));
  }, [timeStats]);

  // Currently focused task
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // Notifications Queue
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Sound play generator on notification
  const playNotificationSound = () => {
    if (!settings.soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      console.log('Audio synthesization protected/unsupported', e);
    }
  };

  // Callback to append toast notices with timeout auto-dismiss
  const triggerNotification = (title: string, message: string, type: AppNotification['type']) => {
    const id = `notif-${Date.now()}`;
    const newNotif: AppNotification = {
      id,
      title,
      message,
      timestamp: '现在',
      type
    };

    setNotifications((prev) => [newNotif, ...prev]);
    playNotificationSound();

    // Auto dismiss after 5 seconds
    setTimeout(() => {
      dismissNotification(id);
    }, 5500);
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Sidebar interactive toast preview demo
  const handleShowToastDemo = (type: string) => {
    switch (type) {
      case 'work-started':
        triggerNotification('专注开始', '开始了极速 28分钟专注工作。保持绝对效率！', 'info');
        break;
      case 'short-break':
        triggerNotification('休息时间', '今日休息 5分钟，伸个懒腰，喝杯水放松一下。', 'warning');
        break;
      case 'focus-complete':
        triggerNotification('专注完成', '完美番茄钟！本次专注已顺利结项！太棒了！', 'success');
        break;
      case 'summary':
        triggerNotification('今日总结', '今日专注 4时25分钟，完成8次专注，6个任务。达到自律巅峰！', 'neutral');
        break;
    }
  };

  // Add Task handler
  const handleAddTask = (title: string, tag: string, duration: number) => {
    const getTagColor = (t: string) => {
      switch (t) {
        case '工作':
          return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
        case '学习':
          return 'bg-blue-50 text-blue-600 border border-blue-100';
        case '健康':
          return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
        case '生活':
          return 'bg-amber-50 text-amber-600 border border-amber-100';
        case '日常':
        default:
          return 'bg-rose-50 text-rose-600 border border-rose-100';
      }
    };

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title,
      tag,
      tagColor: getTagColor(tag),
      duration,
      status: 'todo'
    };

    setTasks((prev) => [newTask, ...prev]);
  };

  // Toggle Task Completion handler
  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const newStatus = t.status === 'completed' ? 'todo' : 'completed';
          
          if (newStatus === 'completed') {
            setTimeStats(p => ({ ...p, completedTasks: p.completedTasks + 1 }));
            triggerNotification('任务已完成', `“${t.title}” 任务已合并归档！`, 'success');
          } else {
            setTimeStats(p => ({ ...p, completedTasks: Math.max(0, p.completedTasks - 1) }));
          }

          return { ...t, status: newStatus };
        }
        return t;
      })
    );
  };

  // Update Task Status directly
  const handleUpdateTaskStatus = (id: string, status: Task['status']) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          if (status === 'completed' && t.status !== 'completed') {
            setTimeStats(p => ({ ...p, completedTasks: p.completedTasks + 1 }));
            triggerNotification('任务已完成', `“${t.title}” 任务已合并归档！`, 'success');
          }
          return { ...t, status };
        }
        return t;
      })
    );
  };

  // Delete Task handler
  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Settings Actions callbacks
  const handleResetSettings = () => {
    setSettings({
      autoStart: false,
      minimizeToTray: true,
      soundEnabled: true,
      language: 'zh-CN'
    });
    triggerNotification('系统重置', '客户端所有功能设置已恢复默认出厂属性', 'neutral');
  };

  const handleClearAllData = () => {
    setTasks([]);
    setTimeStats({
      durationMinutes: 0,
      count: 0,
      completedTasks: 0,
      efficiency: 0
    });
    setActiveTask(null);
    triggerNotification('数据清空', '本地沙盒专注数据库已完全净空！', 'warning');
  };

  return (
    <WindowFrame activeTab={activeTab} setActiveTab={setActiveTab} onShowToastDemo={handleShowToastDemo}>
      {/* Dynamic Tab switching */}
      {activeTab === 'focus' && (
        <FocusTab
          tasks={tasks}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onUpdateTaskStatus={handleUpdateTaskStatus}
          activeTask={activeTask}
          onSetActiveTask={setActiveTask}
          settings={settings}
          onTriggerNotification={triggerNotification}
          timeStats={timeStats}
          setTimeStats={setTimeStats}
        />
      )}

      {activeTab === 'tasks' && (
        <TasksTab
          tasks={tasks}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onUpdateTaskStatus={handleUpdateTaskStatus}
          onDeleteTask={handleDeleteTask}
          onTriggerNotification={triggerNotification}
        />
      )}

      {activeTab === 'stats' && (
        <StatsTab
          tasks={tasks}
          timeStats={timeStats}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsTab
          settings={settings}
          setSettings={setSettings}
          onResetAllSettings={handleResetSettings}
          onClearAllData={handleClearAllData}
          onTriggerNotification={triggerNotification}
        />
      )}

      {/* Slide-in Overlay notifications panel on bottom-right */}
      <ToastsList notifications={notifications} onDismiss={dismissNotification} />
    </WindowFrame>
  );
}
