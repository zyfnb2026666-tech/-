import React, { useState } from 'react';
import { Search, Plus, MoreHorizontal, Check, Trash2, Tag, PlusSquare, X } from 'lucide-react';
import { Task, TaskStatus } from '../types';
import { TAG_OPTIONS } from '../data';

interface TasksTabProps {
  tasks: Task[];
  onAddTask: (title: string, tag: string, duration: number) => void;
  onToggleTask: (id: string) => void;
  onUpdateTaskStatus: (id: string, status: TaskStatus) => void;
  onDeleteTask: (id: string) => void;
  onTriggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'neutral') => void;
}

export default function TasksTab({
  tasks,
  onAddTask,
  onToggleTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onTriggerNotification
}: TasksTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'todo' | 'inprogress' | 'completed'>('all');

  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTag, setNewTag] = useState('工作');
  const [newDuration, setNewDuration] = useState(25);

  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      activeSubTab === 'all' ||
      (activeSubTab === 'todo' && task.status === 'todo') ||
      (activeSubTab === 'inprogress' && task.status === 'inprogress') ||
      (activeSubTab === 'completed' && task.status === 'completed');
    return matchesSearch && matchesFilter;
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTask(newTitle.trim(), newTag, newDuration);
    setNewTitle('');
    setShowNewTaskModal(false);
    onTriggerNotification('增加新任务', '新建专注工作任务成功！', 'success');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full p-6 bg-[#f8fafc] font-sans">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/60 shrink-0">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="搜索任务..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-xs transition"
          />
        </div>

        <div className="flex items-center space-x-2">
          <div className="bg-slate-100 p-1 rounded-xl flex space-x-0.5 border border-slate-200/40 shrink-0">
            {(['all', 'todo', 'inprogress', 'completed'] as const).map((subFilter) => {
              const labelText =
                subFilter === 'all'
                  ? '全部'
                  : subFilter === 'todo'
                    ? '待办'
                    : subFilter === 'inprogress'
                      ? '进行中'
                      : '已完成';
              return (
                <button
                  key={subFilter}
                  onClick={() => setActiveSubTab(subFilter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition ${
                    activeSubTab === subFilter
                      ? 'bg-white text-slate-800 shadow-2xs font-extrabold border-slate-200/20'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {labelText}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setShowNewTaskModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl hover:shadow-lg shadow-blue-500/10 flex items-center space-x-1.5 transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white stroke-2" />
            <span>新建任务</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mt-4 min-h-0 bg-white rounded-xl border border-slate-200/50 shadow-2xs relative">
        <table className="w-full text-left border-collapse min-w-[500px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 select-none">
              <th className="py-3.5 px-6 text-xs font-bold text-slate-400 tracking-wider"></th>
              <th className="py-3.5 px-2 text-xs font-bold text-slate-400 tracking-wider text-left">任务</th>
              <th className="py-3.5 px-4 text-xs font-bold text-slate-400 tracking-wider text-left">标签</th>
              <th className="py-3.5 px-4 text-xs font-bold text-slate-400 tracking-wider text-left">预计时长</th>
              <th className="py-3.5 px-4 text-xs font-bold text-slate-400 tracking-wider text-left">状态</th>
              <th className="py-3.5 px-6 text-xs font-bold text-slate-400 tracking-wider text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-left">
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center text-sm text-slate-400 font-medium">
                  当前分类下没有发现专注任务项，请先创建一个！
                </td>
              </tr>
            ) : (
              filteredTasks.map((task) => {
                const isCompleted = task.status === 'completed';
                return (
                  <tr
                    key={task.id}
                    className={`hover:bg-slate-50/50 transition duration-150 ${
                      isCompleted ? 'bg-slate-50/20' : ''
                    }`}
                  >
                    <td className="py-4 px-6 w-12 shrink-0">
                      <button
                        onClick={() => {
                          onToggleTask(task.id);
                        }}
                        className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                          isCompleted
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-slate-300 hover:border-blue-500'
                        }`}
                      >
                        {isCompleted && <Check className="w-3 h-3 text-white" />}
                      </button>
                    </td>

                    <td className="py-4 px-2">
                      <span
                        className={`text-sm font-semibold block text-slate-700 truncate max-w-sm ${
                          isCompleted ? 'line-through text-slate-400 font-medium' : ''
                        }`}
                      >
                        {task.title}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-sans">
                      <span className={`text-[11px] px-2.5 py-1 rounded font-bold ${task.tagColor}`}>
                        {task.tag}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-mono text-xs font-semibold text-slate-500">
                      {task.duration}:00
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            task.status === 'completed'
                              ? 'bg-green-500 ring-4 ring-green-100/40'
                              : task.status === 'inprogress'
                                ? 'bg-blue-500 ring-4 ring-blue-100/40'
                                : 'bg-amber-500 ring-4 ring-amber-100/40'
                          }`}
                        />
                        <span className="text-xs font-bold text-slate-600">
                          {task.status === 'completed'
                            ? '已完成'
                            : task.status === 'inprogress'
                              ? '进行中'
                              : '待办'}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-right relative font-sans">
                      <div className="flex items-center justify-end space-x-1.5">
                        {task.status !== 'completed' && (
                          <button
                            onClick={() => onUpdateTaskStatus(task.id, 'inprogress')}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-100 font-semibold text-[10px] py-1 px-2.5 rounded-lg mr-2 transition cursor-pointer"
                          >
                            开始
                          </button>
                        )}
                        <button
                          onClick={() => setActiveMenuId(activeMenuId === task.id ? null : task.id)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
                          title="更多操作"
                        >
                          <MoreHorizontal className="w-4 h-4 cursor-pointer" />
                        </button>
                      </div>

                      {activeMenuId === task.id && (
                        <div className="absolute right-6 top-12 w-40 bg-white border border-slate-200 shadow-lg rounded-xl py-1.5 z-40 text-left select-none animate-fadeIn">
                          <button
                            onClick={() => {
                              onUpdateTaskStatus(task.id, 'todo');
                              setActiveMenuId(null);
                            }}
                            className="w-full px-4 py-2 text-xs flex items-center space-x-2 text-slate-600 hover:bg-slate-50 transition"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span>设为待办</span>
                          </button>
                          <button
                            onClick={() => {
                              onUpdateTaskStatus(task.id, 'inprogress');
                              setActiveMenuId(null);
                            }}
                            className="w-full px-4 py-2 text-xs flex items-center space-x-2 text-slate-600 hover:bg-slate-50 transition"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            <span>设为进行中</span>
                          </button>
                          <button
                            onClick={() => {
                              onUpdateTaskStatus(task.id, 'completed');
                              setActiveMenuId(null);
                            }}
                            className="w-full px-4 py-2 text-xs flex items-center space-x-2 text-slate-600 hover:bg-slate-50 transition"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>设为已完成</span>
                          </button>
                          <div className="border-t border-slate-100 my-1"></div>
                          <button
                            onClick={() => {
                              onDeleteTask(task.id);
                              setActiveMenuId(null);
                              onTriggerNotification('任务删除', '已成功丢弃该任务', 'warning');
                            }}
                            className="w-full px-4 py-2 text-xs flex items-center space-x-2 text-red-600 hover:bg-red-50 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>删除任务</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="py-3 px-2 flex justify-between items-center text-xs text-slate-400 select-none shrink-0 font-sans">
        <span>共有 {filteredTasks.length} 项任务匹配</span>
        <span className="font-mono">专注沙盒本地数据库</span>
      </div>

      {showNewTaskModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200/80 shadow-2xl select-none text-left">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-[16px] flex items-center space-x-2">
                <PlusSquare className="w-5 h-5 text-blue-600" />
                <span>新建专注小任务</span>
              </h3>
              <button
                onClick={() => setShowNewTaskModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 tracking-wider block">专注事项名称</label>
                <input
                  type="text"
                  required
                  placeholder="例如：学习极简设计思维..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 shadow-inner"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 tracking-wider block">所属标签类别</label>
                <div className="grid grid-cols-2 gap-2">
                  {TAG_OPTIONS.map((tagOpt) => (
                    <button
                      key={tagOpt.label}
                      type="button"
                      onClick={() => setNewTag(tagOpt.label)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center space-x-2 transition cursor-pointer ${
                        newTag === tagOpt.label
                          ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-2xs'
                          : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5 opacity-60" />
                      <span>{tagOpt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-[11px] font-bold text-slate-500 tracking-wider block">预期番茄时长</label>
                  <span className="text-[11px] font-bold text-blue-600 font-mono">{newDuration} 分钟</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[9px] text-slate-400 font-bold px-1 select-none">
                  <span>5 分</span>
                  <span>25 分</span>
                  <span>45 分</span>
                  <span>60 分</span>
                  <span>90 分</span>
                  <span>120 分</span>
                </div>
              </div>

              <div className="flex justify-end space-x-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNewTaskModal(false)}
                  className="px-4 py-2 border border-slate-200 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 rounded-xl transition cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-[12px] font-bold text-white shadow-sm shadow-blue-500/15 rounded-xl transition cursor-pointer"
                >
                  创建并保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
