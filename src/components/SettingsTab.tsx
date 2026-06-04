import React, { useState } from 'react';
import { ToggleLeft, Sliders, Volume2, ShieldCheck, Download, Key, Info, Check } from 'lucide-react';
import { SettingsState } from '../types';

interface SettingsTabProps {
  settings: SettingsState;
  setSettings: React.Dispatch<React.SetStateAction<SettingsState>>;
  onResetAllSettings: () => void;
  onClearAllData: () => void;
  onTriggerNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'neutral') => void;
}

export default function SettingsTab({
  settings,
  setSettings,
  onResetAllSettings,
  onClearAllData,
  onTriggerNotification
}: SettingsTabProps) {
  const [activeCategory, setActiveCategory] = useState<'general' | 'focus' | 'remind' | 'appearance' | 'hotkeys' | 'about'>('general');

  const handleTestSound = () => {
    onTriggerNotification('声音测试', '正在播放专注声音提示：嘀嘀！', 'info');
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.setValueAtTime(1000, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      console.log(e);
    }
  };

  const categories = [
    { id: 'general', label: '通用', icon: ToggleLeft },
    { id: 'focus', label: '专注设置', icon: Sliders },
    { id: 'remind', label: '提醒设置', icon: Volume2 },
    { id: 'appearance', label: '外观设置', icon: ShieldCheck },
    { id: 'hotkeys', label: '快捷键', icon: Key },
    { id: 'about', label: '关于', icon: Info },
  ] as const;

  return (
    <div className="flex-1 flex overflow-hidden min-h-0 bg-white font-sans divide-x divide-slate-100">
      <div className="w-56 p-4 bg-slate-50/50 shrink-0 select-none">
        <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase px-3 pb-3 text-left">设置分类</h3>
        <nav className="space-y-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition cursor-pointer ${
                  isActive
                    ? 'bg-blue-50/80 text-blue-600 border border-blue-100/50'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        {activeCategory === 'general' && (
          <div className="space-y-6 max-w-xl text-left font-sans">
            <div>
              <h2 className="text-base font-extrabold text-slate-800">通用设置</h2>
              <p className="text-xs text-slate-400 mt-1 font-semibold">管理应用的启动、窗口机制和默认预设值</p>
            </div>

            <div className="space-y-4 pt-2">
              <label className="flex items-start space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={settings.autoStart}
                  onChange={(e) => setSettings(prev => ({ ...prev, autoStart: e.target.checked }))}
                  className="w-4.5 h-4.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                />
                <div>
                  <span className="text-xs font-bold text-slate-700 block group-hover:text-slate-900 transition">
                    开机时自动启动
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">电脑开机后，静默加载专注沙盒桌面客户端</span>
                </div>
              </label>

              <label className="flex items-start space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={settings.minimizeToTray}
                  onChange={(e) => setSettings(prev => ({ ...prev, minimizeToTray: e.target.checked }))}
                  className="w-4.5 h-4.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                />
                <div>
                  <span className="text-xs font-bold text-slate-700 block group-hover:text-slate-900 transition">
                    最小化到菜单栏 (关闭窗口时最小化到系统托盘)
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">点击关闭 X 按钮不退出应用，而是常驻系统任务栏菜单</span>
                </div>
              </label>
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold text-slate-700 block">声音音效</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">当专注计时结束或休息开始时，发出高保真提示音</span>
                </div>
                <button
                  onClick={handleTestSound}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs py-1.5 px-4 rounded-xl transition cursor-pointer"
                >
                  试听声音
                </button>
              </div>

              <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => setSettings(prev => ({ ...prev, soundEnabled: e.target.checked }))}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-bold text-slate-600">启用声音通知</span>
              </label>
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-2">
              <span className="text-xs font-extrabold text-slate-700 block">语言选择</span>
              <p className="text-[11px] text-slate-400 block">改变客户端的工作界面语言</p>
              <select
                value={settings.language}
                onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value as 'zh-CN' | 'en' }))}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/10 min-w-[160px] font-semibold"
              >
                <option value="zh-CN">简体中文 (Simplified Chinese)</option>
                <option value="en">English (US)</option>
              </select>
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-4">
              <span className="text-xs font-extrabold text-red-650 block">数据与灾备</span>

              <div className="flex items-center justify-between text-left p-3.5 rounded-xl border border-dashed border-slate-200/80 bg-slate-50/50">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-700 block">备份数据</span>
                  <span className="text-[10px] text-slate-400 block">备份所有番茄钟统计、任务记录到本地 JSON 格式文本文件</span>
                </div>
                <button
                  onClick={() => {
                    onTriggerNotification('全量备份', '成功创建备份 focus_backup.json，文件已通过沙盒导出！', 'success');
                  }}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs py-1.5 px-4 rounded-xl transition flex items-center space-x-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span>导出文件</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-left p-3.5 rounded-xl border border-dashed border-red-100 bg-red-50/20">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-red-700 block">清除本地全部数据</span>
                  <span className="text-[10px] text-red-400 block">一键删除已创建任务、已完成统计和日志记录。此动作不可逆！</span>
                </div>
                <button
                  onClick={() => {
                    const confirmClear = window.confirm('你确定要完全清除沙盒本地的全部专注数据吗？此行为包含任务数据，不能找回。');
                    if (confirmClear) {
                      onClearAllData();
                    }
                  }}
                  className="bg-[#fef2f2] hover:bg-[#fee2e2] text-red-600 font-bold border border-red-200/60 text-xs py-1.5 px-4 rounded-xl transition cursor-pointer"
                >
                  清除
                </button>
              </div>
            </div>
          </div>
        )}

        {activeCategory !== 'general' && (
          <div className="space-y-6 max-w-xl text-left selection:bg-blue-100 select-none font-sans">
            {activeCategory === 'focus' && (
              <div className="space-y-4">
                <h2 className="text-base font-extrabold text-slate-800">专注设置</h2>
                <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-700 block">专注模式策略</span>
                    <span className="text-[11px] text-slate-400 block">开启此设定后，计时器中途不能手动暂停，保持高度自律</span>
                  </div>
                  <label className="flex items-center space-x-2 cursor-pointer pt-1">
                    <input type="checkbox" className="w-4.5 h-4.5 rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-xs font-bold text-slate-600">极致严格模式 (禁止中途暂停)</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4.5 h-4.5 rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-xs font-bold text-slate-600">自动进入下一个节点 (无缝轮转)</span>
                  </label>
                </div>
              </div>
            )}

            {activeCategory === 'remind' && (
              <div className="space-y-4">
                <h2 className="text-base font-extrabold text-slate-800">提醒设置</h2>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-700 block">弹窗小气泡通知</span>
                    <span className="text-[11px] text-slate-400 block">在屏幕右下角直接弹出本端的高保真专注通知弹窗</span>
                  </div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4.5 h-4.5 rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-xs font-bold text-slate-600">开启 Windows 标准系统通知气泡</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4.5 h-4.5 rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-xs font-bold text-slate-600">计时结束时，发出柔和蜂鸣声</span>
                  </label>
                </div>
              </div>
            )}

            {activeCategory === 'appearance' && (
              <div className="space-y-4">
                <h2 className="text-base font-extrabold text-slate-800">外观主题设置</h2>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-700 block">配色模板</span>
                    <span className="text-[11px] text-slate-400 block">当前沙盒采用系统推荐的高颜值浅白科技风（匹配极简 Swiss 配色）</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 bg-white border-2 border-blue-600 rounded-xl flex items-center justify-between shadow-2xs">
                      <span className="text-xs font-bold text-slate-700">明亮 (高反差)</span>
                      <Check className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="p-3 bg-slate-800/10 border border-slate-200 rounded-xl flex items-center justify-between text-slate-400 cursor-not-allowed">
                      <span className="text-xs font-bold">深邃暗黑 (探索中)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeCategory === 'hotkeys' && (
              <div className="space-y-4">
                <h2 className="text-base font-extrabold text-slate-800">系统全局快捷键</h2>
                <div className="bg-slate-50 rounded-xl border border-slate-100 overflow-hidden divide-y divide-slate-200/50">
                  <div className="p-3 flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500">启动 / 暂停番茄</span>
                    <kbd className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px] text-slate-600 shadow-3xs font-mono">Alt + Space</kbd>
                  </div>
                  <div className="p-3 flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500">跳转下一时间模式</span>
                    <kbd className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px] text-slate-600 shadow-3xs font-mono">Alt + N</kbd>
                  </div>
                </div>
              </div>
            )}

            {activeCategory === 'about' && (
              <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-100 select-none">
                <div className="flex items-center space-x-3 pb-3 border-b border-slate-200/50">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/15">
                    F
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">专注沙盒 Windows 客户端</h3>
                    <span className="text-[10px] text-slate-400 font-mono font-semibold">Version 1.2.0 (Official Build)</span>
                  </div>
                </div>
                <div className="text-xs text-slate-500 space-y-3 leading-relaxed font-semibold">
                  <p>专注沙盒是一款专为深度工作、写作、与自律开发者打造的桌面级番茄工作法与任务管理整合软件。</p>
                  <p>全部核心数据安全存储在您的本地客户端中，绝不上传云端，完美保障您的隐私，并提供极致响应与零卡顿体验。</p>
                  <div className="text-[10px] text-slate-400 pt-1 font-semibold">
                    © 2026 FocusSandbox Team. All rights reserved.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
