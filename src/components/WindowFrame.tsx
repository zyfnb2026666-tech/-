import React, { useState, useEffect } from 'react';
import { Shield, Clock, Timer, CheckSquare, BarChart3, Settings, ChevronRight } from 'lucide-react';

interface WindowFrameProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onShowToastDemo?: (type: string) => void;
}

export default function WindowFrame({ children, activeTab, setActiveTab, onShowToastDemo }: WindowFrameProps) {
  const [timeStr, setTimeStr] = useState('11:00');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setTimeStr(`${hours}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-screen w-screen bg-slate-100 flex items-center justify-center p-2 sm:p-4 overflow-hidden font-sans selection:bg-blue-100 selection:text-blue-800 transition-colors duration-500">
      {/* Outer Windows Desktop App Container */}
      <div 
        id="app-window-frame"
        className="w-full max-w-[1280px] h-full max-h-full bg-[#f8fafc] rounded-2xl border border-slate-200/80 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.15)] overflow-hidden flex flex-col transition-all duration-300 relative"
      >
        {/* Top Native Title Bar */}
        <div className="h-12 bg-white/95 border-b border-slate-100 px-4 flex items-center justify-between select-none shrink-0" style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}>
          {/* macOS-style/Windows hybrids window controls */}
          <div className="flex items-center space-x-2" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
            <div
              className="w-3.5 h-3.5 rounded-full bg-red-400 hover:bg-red-500 transition-colors cursor-pointer flex items-center justify-center group"
              title="关闭"
              onClick={() => (window as any).electronAPI?.close()}
            >
              <span className="text-[8px] text-red-900 opacity-0 group-hover:opacity-100 transition-opacity font-bold">×</span>
            </div>
            <div
              className="w-3.5 h-3.5 rounded-full bg-yellow-400 hover:bg-yellow-500 transition-colors cursor-pointer flex items-center justify-center group"
              title="最小化"
              onClick={() => (window as any).electronAPI?.minimize()}
            >
              <span className="text-[10px] text-yellow-900 opacity-0 group-hover:opacity-100 transition-opacity font-bold leading-none">-</span>
            </div>
            <div
              className="w-3.5 h-3.5 rounded-full bg-green-400 hover:bg-green-500 transition-colors cursor-pointer flex items-center justify-center group"
              title="最大化"
              onClick={() => (window as any).electronAPI?.maximize()}
            >
              <span className="text-[8px] text-green-900 opacity-0 group-hover:opacity-100 transition-opacity font-bold">+</span>
            </div>
            <span className="text-xs text-slate-400 font-medium ml-3 font-mono">FocusSandbox.exe</span>
          </div>

          {/* Connected App status indicator matches image header */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full text-[12px] text-emerald-600 font-medium">
              <Shield className="w-3.5 h-3.5" />
              <span>本地客户端隐私沙盒已开启</span>
            </div>
            <div className="flex items-center space-x-1.5 text-slate-500 text-sm font-semibold pr-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="font-mono tracking-wide">{timeStr}</span>
            </div>
          </div>
        </div>

        {/* Client Workspace Area split into Sidebar and Main Area */}
        <div className="flex-1 flex overflow-hidden min-h-0 bg-[#f8fafc]">
          {/* Sidebar Left panel */}
          <aside className="w-60 bg-white border-r border-slate-200/60 p-4 flex flex-col justify-between shrink-0 font-sans">
            <div className="space-y-4">
              {/* Logo / Title */}
              <div className="px-3 py-1 flex items-center space-x-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                  <Timer className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h1 className="font-bold text-[16px] text-slate-800 tracking-tight">专注沙盒</h1>
                  <span className="text-[10px] text-slate-400 font-mono font-bold tracking-widest uppercase">v1.2.0 Desktop</span>
                </div>
              </div>

              {/* Navigation Menu */}
              <nav className="space-y-1">
                <button
                  id="nav-focus"
                  onClick={() => setActiveTab('focus')}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-[14px] font-medium transition-all cursor-pointer ${
                    activeTab === 'focus'
                      ? 'bg-blue-50/80 text-blue-600 shadow-sm border border-blue-100/50'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Timer className={`w-5 h-5 ${activeTab === 'focus' ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>专注</span>
                </button>

                <button
                  id="nav-tasks"
                  onClick={() => setActiveTab('tasks')}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-[14px] font-medium transition-all cursor-pointer ${
                    activeTab === 'tasks'
                      ? 'bg-blue-50/80 text-blue-600 shadow-sm border border-blue-100/50'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <CheckSquare className={`w-5 h-5 ${activeTab === 'tasks' ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>任务</span>
                </button>

                <button
                  id="nav-stats"
                  onClick={() => setActiveTab('stats')}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-[14px] font-medium transition-all cursor-pointer ${
                    activeTab === 'stats'
                      ? 'bg-blue-50/80 text-blue-600 shadow-sm border border-blue-100/50'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <BarChart3 className={`w-5 h-5 ${activeTab === 'stats' ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>统计</span>
                </button>

                <button
                  id="nav-settings"
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-[14px] font-medium transition-all cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-blue-50/80 text-blue-600 shadow-sm border border-blue-100/50'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Settings className={`w-5 h-5 ${activeTab === 'settings' ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>设置</span>
                </button>
              </nav>
            </div>

            {/* Sidebar Bottom section: toast/user card */}
            <div className="space-y-3.5 mt-auto">
              {/* Toast Demo Box (styled like the bottom-right image preview) */}
              {onShowToastDemo && (
                <div className="bg-slate-50 border border-slate-100/80 rounded-xl p-3 text-slate-600 select-none">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">卡片通知演示</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button 
                      onClick={() => onShowToastDemo('work-started')} 
                      className="text-[10px] font-medium bg-white hover:bg-slate-100 text-slate-700 py-1 px-1 text-center rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      专注开始
                    </button>
                    <button 
                      onClick={() => onShowToastDemo('short-break')} 
                      className="text-[10px] font-medium bg-white hover:bg-slate-100 text-slate-700 py-1 px-1 text-center rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      休息时间
                    </button>
                    <button 
                      onClick={() => onShowToastDemo('focus-complete')} 
                      className="text-[10px] font-medium bg-white hover:bg-slate-100 text-slate-700 py-1 px-1 text-center rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      专注完成
                    </button>
                    <button 
                      onClick={() => onShowToastDemo('summary')} 
                      className="text-[10px] font-medium bg-white hover:bg-slate-100 text-slate-700 py-1 px-1 text-center rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      今日总结
                    </button>
                  </div>
                </div>
              )}

              {/* Profile Bar Card matches "专注者 个人账户" */}
              <div className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition duration-200 select-none">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-teal-100 border-2 border-teal-200 flex items-center justify-center text-teal-800 text-sm font-bold uppercase overflow-hidden shadow-inner font-sans">
                      <img 
                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces" 
                        alt="User avatar" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                  </div>
                  <div>
                    <h4 className="text-[13px] font-semibold text-slate-700">专注者</h4>
                    <p className="text-[11px] text-slate-400">个人账户</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </aside>

          {/* Main Workspace Frame container */}
          <main className="flex-1 overflow-hidden relative flex flex-col bg-[#f8fafc] min-w-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
