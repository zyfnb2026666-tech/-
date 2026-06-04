import { Task } from './types';

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: '学习新知识',
    tag: '学习',
    tagColor: 'bg-blue-50 text-blue-600 border border-blue-100',
    duration: 25,
    status: 'todo'
  },
  {
    id: 'task-2',
    title: '阅读专业书籍',
    tag: '学习',
    tagColor: 'bg-blue-50 text-blue-600 border border-blue-100',
    duration: 30,
    status: 'todo'
  },
  {
    id: 'task-3',
    title: '健身锻炼',
    tag: '健康',
    tagColor: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    duration: 45,
    status: 'inprogress'
  },
  {
    id: 'task-4',
    title: '项目规划与设计',
    tag: '工作',
    tagColor: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
    duration: 60,
    status: 'todo'
  },
  {
    id: 'task-5',
    title: '整理工作文档',
    tag: '工作',
    tagColor: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
    duration: 30,
    status: 'completed'
  },
  {
    id: 'task-6',
    title: '复盘今日工作',
    tag: '工作',
    tagColor: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
    duration: 20,
    status: 'completed'
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: '专注开始',
    message: '开始 28分钟专注工作',
    timestamp: '现在',
    type: 'info'
  },
  {
    id: 'n-2',
    title: '休息时间',
    message: '休息 5 分钟，放松一下吧',
    timestamp: '现在',
    type: 'warning'
  },
  {
    id: 'n-3',
    title: '专注完成',
    message: '本次专注已完成！太棒了！',
    timestamp: '现在',
    type: 'success'
  },
  {
    id: 'n-4',
    title: '今日总结',
    message: '今日专注 4 时 25 分钟，完成 8 次专注，6 个任务',
    timestamp: '现在',
    type: 'neutral'
  }
];

export const TAG_OPTIONS = [
  { label: '工作', color: 'bg-indigo-50 text-indigo-600 border border-indigo-100' },
  { label: '学习', color: 'bg-blue-50 text-blue-600 border border-blue-100' },
  { label: '健康', color: 'bg-emerald-50 text-emerald-600 border border-emerald-100' },
  { label: '生活', color: 'bg-amber-50 text-amber-600 border border-amber-100' },
  { label: '日常', color: 'bg-rose-50 text-rose-600 border border-rose-100' }
];
