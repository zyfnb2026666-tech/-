import React, { useState } from 'react';
import { Calendar, BarChart2, ClipboardCheck, Zap } from 'lucide-react';
import { FocusStats, Task } from '../types';

interface StatsTabProps {
  tasks: Task[];
  timeStats: FocusStats;
}

export default function StatsTab({ tasks, timeStats }: StatsTabProps) {
  const [activeDateTab, setActiveDateTab] = useState<'overview' | 'day' | 'week' | 'month' | 'year'>('week');

  const getWeekData = () => {
    switch (activeDateTab) {
      case 'overview':
      case 'week':
        return [
          { day: '周一', value: 120, height: '40%' },
          { day: '周二', value: 180, height: '60%' },
          { day: '周三', value: 240, height: '80%' },
          { day: '周四', value: 150, height: '50%' },
          { day: '周五', value: 300, height: '100%' },
          { day: '周六', value: 210, height: '70%' },
          { day: '周日', value: 270, height: '90%' }
        ];
      case 'day':
        return [
          { day: '06:00', value: 30, height: '20%' },
          { day: '09:00', value: 90, height: '60%' },
          { day: '12:00', value: 45, height: '30%' },
          { day: '15:00', value: 120, height: '80%' },
          { day: '18:00', value: 60, height: '40%' },
          { day: '21:00', value: 150, height: '100%' },
          { day: '24:00', value: 15, height: '10%' }
        ];
      case 'month':
        return [
          { day: '第一周', value: 800, height: '75%' },
          { day: '第二周', value: 1100, height: '100%' },
          { day: '第三周', value: 650, height: '60%' },
          { day: '第四周', value: 920, height: '85%' }
        ];
      case 'year':
        return [
          { day: '一季度', value: 4200, height: '80%' },
          { day: '二季度', value: 5100, height: '100%' },
          { day: '三季度', value: 3300, height: '65%' },
          { day: '四季度', value: 4600, height: '90%' }
        ];
    }
  };

  const chartData = getWeekData();

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#f8fafc] font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 mb-6 shrink-0">
        <h2 className="text-sm font-bold text-slate-800">专注统计报表</h2>
        <div className="bg-slate-100 p-1 rounded-full flex space-x-1 border border-slate-200/30">
          {(['overview', 'day', 'week', 'month', 'year'] as const).map((tab) => {
            const label =
              tab === 'overview'
                ? '概览'
                : tab === 'day'
                  ? '日'
                  : tab === 'week'
                    ? '周'
                    : tab === 'month'
                      ? '月'
                      : '年';
            return (
              <button
                key={tab}
                onClick={() => setActiveDateTab(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold select-none transition cursor-pointer ${
                  activeDateTab === tab
                    ? 'bg-white text-slate-800 shadow-3xs border-slate-200/20 font-bold'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200/50 shadow-2xs text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400">今日专注时长</span>
            <div className="p-1 px-1.5 rounded bg-blue-50 text-blue-600">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-md/xl font-extrabold text-slate-800">
            {Math.floor(timeStats.durationMinutes / 60)}小时{timeStats.durationMinutes % 60}分钟
          </h3>
          <p className="text-[11px] text-emerald-500 font-semibold mt-2.5">
            较昨日 <span className="font-bold">+1小时20分钟</span>
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/50 shadow-2xs text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400">专注次数</span>
            <div className="p-1 px-1.5 rounded bg-amber-50 text-amber-600">
              <BarChart2 className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-slate-800">{timeStats.count} 次</h3>
          <p className="text-[11px] text-emerald-500 font-semibold mt-2.5">
            较昨日 <span className="font-bold">+2次</span>
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/50 shadow-2xs text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400">完成任务</span>
            <div className="p-1 px-1.5 rounded bg-emerald-50 text-emerald-600">
              <ClipboardCheck className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-slate-800">{timeStats.completedTasks} 个</h3>
          <p className="text-[11px] text-emerald-500 font-semibold mt-2.5">
            较昨日 <span className="font-bold">+2个</span>
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/50 shadow-2xs text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400">平均效率</span>
            <div className="p-1 px-1.5 rounded bg-pink-50 text-pink-600">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-slate-800">{timeStats.efficiency}%</h3>
          <p className="text-[11px] text-emerald-500 font-semibold mt-2.5">
            较昨日 <span className="font-bold">+12%</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/50 p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4">
            <h4 className="text-xs font-extrabold text-slate-700 tracking-wide flex items-center space-x-1.5">
              <span className="w-1.5 h-3.5 bg-blue-600 rounded"></span>
              <span>专注时长趋势</span>
            </h4>
            <span className="text-[10px] bg-slate-100 text-slate-500 py-0.5 px-2.5 rounded-full font-semibold">
              单位：(分钟)
            </span>
          </div>

          <div className="relative h-44 w-full flex items-end justify-between px-4 pb-2 border-b border-slate-100 mt-2 select-none">
            <div className="absolute inset-x-0 top-0 h-px border-t border-dashed border-slate-100"></div>
            <div className="absolute inset-x-0 top-1/4 h-px border-t border-dashed border-slate-100"></div>
            <div className="absolute inset-x-0 top-2/4 h-px border-t border-dashed border-slate-100"></div>
            <div className="absolute inset-x-0 top-3/4 h-px border-t border-dashed border-slate-100"></div>

            {chartData.map((item, index) => (
              <div key={index} className="flex flex-col items-center justify-end h-full z-10 w-8 group">
                <div className="opacity-0 group-hover:opacity-100 absolute bottom-[105%] transition bg-slate-800 text-white text-[10px] py-1 px-1.5 rounded-md pointer-events-none shadow-md font-mono">
                  {item.value} 分钟
                </div>
                <div 
                  style={{ height: item.height }}
                  className="w-4 bg-gradient-to-t from-blue-600 to-blue-500 rounded-t-full transition-all duration-700 group-hover:from-blue-500 group-hover:to-blue-400 group-hover:shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                ></div>
              </div>
            ))}
          </div>

          <div className="flex justify-between px-2 pt-2.5 text-[11px] font-bold text-slate-400 font-sans select-none">
            {chartData.map((item, id) => (
              <span key={id} className="w-8 text-center">{item.day}</span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/50 p-5 shadow-2xs flex flex-col justify-between">
          <div className="pb-3 select-none text-left">
            <h4 className="text-xs font-extrabold text-slate-700 tracking-wide flex items-center space-x-1.5">
              <span className="w-1.5 h-3.5 bg-blue-600 rounded animate-pulse"></span>
              <span>专注分布</span>
            </h4>
          </div>

          <div className="relative flex items-center justify-center p-3">
            <svg width="140" height="140" className="transform -rotate-90">
              <circle
                cx="70"
                cy="70"
                r="54"
                fill="transparent"
                stroke="#6366f1"
                strokeWidth="12"
                strokeDasharray={`${2 * Math.PI * 54}`}
                strokeDashoffset={`${2 * Math.PI * 54 * (1 - 0.60)}`}
                className="transition-all duration-1000"
              />
              <circle
                cx="70"
                cy="70"
                r="54"
                fill="transparent"
                stroke="#3b82f6"
                strokeWidth="12"
                strokeDasharray={`${2 * Math.PI * 54}`}
                strokeDashoffset={`${2 * Math.PI * 54 * (1 - 0.25)}`}
                style={{ transform: 'rotate(216deg)', transformOrigin: '70px 70px' }}
                className="transition-all duration-1000"
              />
              <circle
                cx="70"
                cy="70"
                r="54"
                fill="transparent"
                stroke="#10b981"
                strokeWidth="12"
                strokeDasharray={`${2 * Math.PI * 54}`}
                strokeDashoffset={`${2 * Math.PI * 54 * (1 - 0.10)}`}
                style={{ transform: 'rotate(306deg)', transformOrigin: '70px 70px' }}
                className="transition-all duration-1000"
              />
              <circle
                cx="70"
                cy="70"
                r="54"
                fill="transparent"
                stroke="#f59e0b"
                strokeWidth="12"
                strokeDasharray={`${2 * Math.PI * 54}`}
                strokeDashoffset={`${2 * Math.PI * 54 * (1 - 0.05)}`}
                style={{ transform: 'rotate(342deg)', transformOrigin: '70px 70px' }}
                className="transition-all duration-1000"
              />
            </svg>

            <div className="absolute text-center select-none font-sans flex flex-col items-center">
              <span className="text-[10px] font-bold text-slate-400 block tracking-wide">总计时长</span>
              <span className="text-sm font-extrabold text-slate-700 block leading-tight">25h 30m</span>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-50 pt-3 select-none">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1.5 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                <span className="text-slate-500">工作</span>
              </div>
              <div className="text-right text-slate-600 font-semibold font-mono flex items-center space-x-2">
                <span>60%</span>
                <span className="text-[10px] text-slate-400">15h 18m</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1.5 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                <span className="text-slate-500">学习</span>
              </div>
              <div className="text-right text-slate-600 font-semibold font-mono flex items-center space-x-2">
                <span>25%</span>
                <span className="text-[10px] text-slate-400 font-normal">6h 23m</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1.5 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-slate-500">健康</span>
              </div>
              <div className="text-right text-slate-600 font-semibold font-mono flex items-center space-x-2">
                <span>10%</span>
                <span className="text-[10px] text-slate-400 font-normal">2h 33m</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1.5 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-550 border-amber-500 bg-amber-500"></span>
                <span className="text-slate-500">其他</span>
              </div>
              <div className="text-right text-slate-600 font-semibold font-mono flex items-center space-x-2">
                <span>5%</span>
                <span className="text-[10px] text-slate-400 font-normal">1h 16m</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
