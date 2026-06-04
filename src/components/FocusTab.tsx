import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, Search, Calendar, Check, Plus } from 'lucide-react';
import { Task, FocusType, SettingsState, FocusStats } from '../types';

interface FocusTabProps {
  tasks: Task[];
  onAddTask: (title: string, tag: string, duration: number) => void;
  onToggleTask: (id: string) => void;
  onUpdateTaskStatus: (id: string, status: 'todo' | 'inprogress' | 'completed') => void;
  activeTask: Task | null;
  onSetActiveTask: (task: Task | null) => void;
  settings: SettingsState;
  onTriggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'neutral') => void;
  timeStats: FocusStats;
  setTimeStats: React.Dispatch<React.SetStateAction<FocusStats>>;
}

export default function FocusTab({
  tasks,
  onAddTask,
  onToggleTask,
  onUpdateTaskStatus,
  activeTask,
  onSetActiveTask,
  settings,
  onTriggerNotification,
  timeStats,
  setTimeStats
}: FocusTabProps) {
  const [focusMode, setFocusMode] = useState<FocusType>('work');
  const [durationPresets, setDurationPresets] = useState<Record<FocusType, number>>({
    work: 28,
    shortBreak: 5,
    longBreak: 15
  });

  const [timeLeft, setTimeLeft] = useState(durationPresets.work * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [initialTime, setInitialTime] = useState(durationPresets.work * 60);

  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskFilter, setTaskFilter] = useState<'all' | 'todo' | 'inprogress' | 'completed'>('all');
  const [newFocusTaskTitle, setNewFocusTaskTitle] = useState('');

  const playFocusSound = () => {
    if (!settings.soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      console.log(e);
    }
  };

  const playCompleteSound = () => {
    if (!settings.soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15);
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    const currentMinutes = durationPresets[focusMode];
    setTimeLeft(currentMinutes * 60);
    setInitialTime(currentMinutes * 60);
    setIsRunning(false);
  }, [focusMode, durationPresets]);

  useEffect(() => {
    let timerId: any = null;
    if (isRunning) {
      timerId = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            playCompleteSound();
            
            const deltaSessionMinutes = durationPresets[focusMode];
            setTimeStats(p => ({
              ...p,
              durationMinutes: p.durationMinutes + deltaSessionMinutes,
              count: p.count + (focusMode === 'work' ? 1 : 0),
              completedTasks: p.completedTasks + (activeTask ? 1 : 0)
            }));

            if (focusMode === 'work' && activeTask) {
              onUpdateTaskStatus(activeTask.id, 'completed');
              onSetActiveTask(null);
            }

            if (focusMode === 'work') {
              onTriggerNotification(
                '专注完成',
                `完美！完成了 ${deltaSessionMinutes} 分钟的专注工作！`,
                'success'
              );
            } else {
              onTriggerNotification(
                '休息结束',
                '休息时间结束，充满活力地开始下一次专注吧！',
                'info'
              );
            }

            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isRunning, focusMode, activeTask, durationPresets]);

  const toggleTimer = () => {
    if (!isRunning) {
      playFocusSound();
      if (focusMode === 'work') {
        const msg = activeTask ? `开始专注于：${activeTask.title}` : '开始 28 分钟专注工作';
        onTriggerNotification('专注开始', msg, 'info');
        if (activeTask && activeTask.status === 'todo') {
          onUpdateTaskStatus(activeTask.id, 'inprogress');
        }
      } else {
        onTriggerNotification('休息时间', `开始 ${durationPresets[focusMode]} 分钟放松`, 'warning');
      }
    }
    setIsRunning(!isRunning);
  };

  const restartTimer = () => {
    setIsRunning(false);
    setTimeLeft(durationPresets[focusMode] * 60);
    setInitialTime(durationPresets[focusMode] * 60);
    onTriggerNotification('计时重置', '番茄钟已重置为初始设定', 'neutral');
  };

  const skipTimer = () => {
    setIsRunning(false);
    if (focusMode === 'work') {
      setFocusMode('shortBreak');
      onTriggerNotification('已跳转', '已跳过专注，进入短休息时间', 'warning');
    } else if (focusMode === 'shortBreak') {
      setFocusMode('longBreak');
      onTriggerNotification('已跳转', '已跳转至长休息时间', 'warning');
    } else {
      setFocusMode('work');
      onTriggerNotification('已跳转', '已进入专注工作模式', 'info');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handlePresetSelect = (mins: number) => {
    setDurationPresets((prev) => ({ ...prev, [focusMode]: mins }));
    setTimeLeft(mins * 60);
    setInitialTime(mins * 60);
    setIsRunning(false);
  };

  const adjustCustomPreset = (type: FocusType, delta: number) => {
    setDurationPresets((prev) => {
      const currentVal = prev[type];
      const newVal = Math.max(1, Math.min(180, currentVal + delta));
      return { ...prev, [type]: newVal };
    });
  };

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFocusTaskTitle.trim()) return;
    onAddTask(newFocusTaskTitle.trim(), '日常', 25);
    setNewFocusTaskTitle('');
    onTriggerNotification('任务已添加', '新任务创建成功', 'success');
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(taskSearchQuery.toLowerCase());
    const matchesFilter =
      taskFilter === 'all' ||
      (taskFilter === 'todo' && t.status === 'todo') ||
      (taskFilter === 'inprogress' && t.status === 'inprogress') ||
      (taskFilter === 'completed' && t.status === 'completed');
    return matchesSearch && matchesFilter;
  });

  const todoCount = tasks.filter(t => t.status !== 'completed').length;

  const radius = 96;
  const stroke = 6;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const progressPercent = initialTime > 0 ? (initialTime - timeLeft) / initialTime : 0;
  const strokeDashoffset = circumference - progressPercent * circumference;

  return (
    <div className="flex-1 flex overflow-hidden min-h-0 divide-x divide-slate-200/50">
      {/* LEFT SECTION */}
      <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3.5 max-w-[800px] mx-auto w-full">
        {/* Toggle Panel */}
        <div className="flex justify-center">
          <div className="bg-slate-100/80 p-1 rounded-full flex space-x-1 border border-slate-200/30">
            <button
              onClick={() => setFocusMode('work')}
              className={`px-6 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
                focusMode === 'work'
                  ? 'bg-white text-slate-800 shadow-sm border border-slate-100'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              工作
            </button>
            <button
              onClick={() => setFocusMode('shortBreak')}
              className={`px-6 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
                focusMode === 'shortBreak'
                  ? 'bg-white text-slate-800 shadow-sm border border-slate-100'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              短休
            </button>
            <button
              onClick={() => setFocusMode('longBreak')}
              className={`px-6 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
                focusMode === 'longBreak'
                  ? 'bg-white text-slate-800 shadow-sm border border-slate-100'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              长休
            </button>
          </div>
        </div>

        {/* Circular Timer */}
        <div className="flex flex-col items-center justify-center py-2 relative">
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90 absolute top-0 left-0">
              <circle
                className="text-slate-100"
                strokeWidth="7"
                stroke="currentColor"
                fill="transparent"
                r={normalizedRadius}
                cx="112"
                cy="112"
              />
              <circle
                className="text-blue-600 transition-all duration-300 stroke-linecap-round"
                strokeWidth="7"
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                stroke="currentColor"
                fill="transparent"
                r={normalizedRadius}
                cx="112"
                cy="112"
              />
            </svg>

            <div className="text-center z-10 select-none flex flex-col items-center space-y-1">
              <span className="text-[52px] font-bold font-mono tracking-tight text-slate-800 leading-none">
                {formatTime(timeLeft)}
              </span>
              <span className="text-[12px] font-medium text-slate-400">
                {focusMode === 'work' ? '专注工作' : focusMode === 'shortBreak' ? '短小休憩' : '闲暇长休'}
              </span>

              <div className={`mt-3 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-colors duration-200 flex items-center space-x-1.5 ${
                isRunning 
                  ? 'bg-blue-50 text-blue-600 border border-blue-100/50' 
                  : 'bg-slate-100 text-slate-500 border border-slate-200/50'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-blue-600 animate-ping' : 'bg-slate-400'}`}></span>
                <span>{isRunning ? '深度专注中' : '设备暂停中'}</span>
              </div>
            </div>
          </div>

          {activeTask ? (
            <div className="mt-2 text-center max-w-[280px]">
              <p className="text-[11px] text-slate-400 truncate">当前专注任务</p>
              <h5 className="text-[13px] font-bold text-slate-700 truncate">{activeTask.title}</h5>
            </div>
          ) : (
            <div className="mt-2 text-xs text-slate-400 text-center italic">
              提示：在右侧列表选择一个任务以开启目标专注
            </div>
          )}
        </div>

        {/* Preset buttons */}
        <div className="space-y-2 md:space-y-2.5 font-sans">
          <h4 className="text-[12px] font-bold text-slate-400 tracking-wider uppercase">预设时长</h4>
          <div className="grid grid-cols-5 gap-2">
            {[15, 25, 30, 45, 60].map((mins) => (
              <button
                key={mins}
                onClick={() => handlePresetSelect(mins)}
                className={`py-1.5 rounded-lg text-xs font-semibold transition border ${
                  durationPresets[focusMode] === mins
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/15'
                    : 'bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                {mins} 分
              </button>
            ))}
          </div>
        </div>

        {/* Custom adjustable durations */}
        <div className="space-y-2.5 border-t border-slate-100 pt-3">
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-3 bg-blue-600 rounded-full"></span>
            <h4 className="text-[12px] font-bold text-slate-400 tracking-wider uppercase">自定义时长</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between space-y-1.5">
              <span className="text-[11px] font-bold text-slate-500 text-left">专业工作时长</span>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => adjustCustomPreset('work', -1)}
                  className="w-7 h-7 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold border border-slate-100 transition-colors"
                >
                  -
                </button>
                <span className="text-xs font-bold font-mono text-slate-700">{durationPresets.work} m</span>
                <button
                  onClick={() => adjustCustomPreset('work', 1)}
                  className="w-7 h-7 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold border border-slate-100 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between space-y-1.5">
              <span className="text-[11px] font-bold text-slate-500 text-left">短休息时长</span>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => adjustCustomPreset('shortBreak', -1)}
                  className="w-7 h-7 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold border border-slate-100 transition-colors"
                >
                  -
                </button>
                <span className="text-xs font-bold font-mono text-slate-700">{durationPresets.shortBreak} m</span>
                <button
                  onClick={() => adjustCustomPreset('shortBreak', 1)}
                  className="w-7 h-7 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold border border-slate-100 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between space-y-1.5">
              <span className="text-[11px] font-bold text-slate-500 text-left">长休息时长</span>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => adjustCustomPreset('longBreak', -1)}
                  className="w-7 h-7 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold border border-slate-100 transition-colors"
                >
                  -
                </button>
                <span className="text-xs font-bold font-mono text-slate-700">{durationPresets.longBreak} m</span>
                <button
                  onClick={() => adjustCustomPreset('longBreak', 1)}
                  className="w-7 h-7 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 flex items-center justify-center font-bold border border-slate-100 transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Circular float control row */}
        <div className="flex items-center justify-center space-x-6 border-t border-slate-100 pt-3">
          <button
            onClick={restartTimer}
            className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 hover:bg-slate-200 flex items-center justify-center border border-slate-200/50 transition duration-200"
            title="重设计时"
          >
            <RotateCcw className="w-4.5 h-4.5" />
          </button>

          <button
            onClick={toggleTimer}
            className="w-15 h-15 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-lg shadow-blue-500/15 hover:shadow-blue-500/25 font-bold border-4 border-white transition transform active:scale-95"
          >
            {isRunning ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
          </button>

          <button
            onClick={skipTimer}
            className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 hover:bg-slate-200 flex items-center justify-center border border-slate-200/50 transition duration-200"
            title="跳过此阶段"
          >
            <ChevronRight className="w-5 h-5 stroke-2" />
          </button>
        </div>
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="w-80 h-full overflow-hidden bg-slate-50/50 flex flex-col shrink-0 font-sans">
        <div className="p-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center justify-between pb-3">
            <h3 className="text-[13px] font-bold text-slate-700 flex items-center space-x-1.5">
              <span>任务待办</span>
              <span className="bg-slate-200/60 text-slate-500 text-[10px] py-0.5 px-2 rounded-full font-mono font-semibold">
                {todoCount}/{tasks.length}
              </span>
            </h3>
            <button
              onClick={() => {
                const title = prompt('请输入新专注任务标题:');
                if (title && title.trim()) {
                  onAddTask(title.trim(), '日常', 25);
                  onTriggerNotification('任务已添加', `成功创建待办：${title}`, 'success');
                }
              }}
              className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-0.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>智能设置</span>
            </button>
          </div>

          <form onSubmit={handleQuickAddTask} className="flex gap-1.5 pb-2">
            <input
              type="text"
              placeholder="添加新的专注任务..."
              value={newFocusTaskTitle}
              onChange={(e) => setNewFocusTaskTitle(e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3 py-1 rounded-lg transition"
            >
              添加
            </button>
          </form>

          <div className="relative mt-2">
            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              placeholder="搜索任务..."
              value={taskSearchQuery}
              onChange={(e) => setTaskSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex space-x-1.5 mt-3 select-none">
            {(['all', 'todo', 'inprogress', 'completed'] as const).map((filter) => {
              const labelCN =
                filter === 'all'
                  ? '全部'
                  : filter === 'todo'
                    ? '待办'
                    : filter === 'inprogress'
                      ? '进行中'
                      : '已完成';
              return (
                <button
                  key={filter}
                  onClick={() => setTaskFilter(filter)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition ${
                    taskFilter === filter
                      ? 'bg-white text-slate-800 border-slate-200/80 shadow-xs'
                      : 'text-slate-400 border-transparent hover:text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {labelCN}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-[11px]">
              没有匹配该条件下的专注任务
            </div>
          ) : (
            filteredTasks.map((task) => {
              const isSelected = activeTask?.id === task.id;
              const isCompleted = task.status === 'completed';

              return (
                <div
                  key={task.id}
                  onClick={() => {
                    if (task.status !== 'completed') {
                      onSetActiveTask(isSelected ? null : task);
                    }
                  }}
                  className={`group p-3 rounded-xl border transition-all text-left relative cursor-pointer select-none ${
                    isSelected
                      ? 'bg-blue-50/50 border-blue-200/80 shadow-xs'
                      : 'bg-white border-slate-200/60 hover:border-slate-300'
                  } ${isCompleted ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start space-x-2.5 pr-8">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTask(task.id);
                        if (isSelected && !isCompleted) {
                          onSetActiveTask(null);
                        }
                      }}
                      className={`w-4 h-4 rounded-full border shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                        isCompleted
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-slate-300 hover:border-blue-500'
                      }`}
                    >
                      {isCompleted && <Check className="w-2.5 h-2.5" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <span className={`text-[12px] font-semibold text-slate-700 block truncate ${
                        isCompleted ? 'line-through text-slate-400' : ''
                      }`}>
                        {task.title}
                      </span>
                      <div className="flex items-center space-x-1.5 mt-1">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${task.tagColor}`}>
                          {task.tag}
                        </span>
                        <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                          task.status === 'completed'
                            ? 'bg-emerald-500'
                            : task.status === 'inprogress'
                              ? 'bg-blue-500'
                              : 'bg-amber-500'
                        }`} />
                        <span className="text-[9px] text-slate-400">
                          {task.status === 'completed'
                            ? '已完成'
                            : task.status === 'inprogress'
                              ? '进行中'
                              : '待办'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="absolute right-3 top-3.5 flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    <span className="text-[10px] font-bold font-mono text-slate-400">
                      {task.duration}:00
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 bg-slate-100/50 border-t border-slate-100 select-none shrink-0 font-sans text-left">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded bg-red-50 flex items-center justify-center text-red-500 shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h5 className="text-[11px] font-bold text-slate-700 block">今日专注总计</h5>
              <p className="text-[9px] text-slate-400 block truncate">
                完成了 {timeStats.count} 个番茄钟，{timeStats.completedTasks} 个任务
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold font-mono text-slate-700">{timeStats.durationMinutes} 分钟</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
