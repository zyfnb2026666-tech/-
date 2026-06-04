import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Play, Coffee, Check, Flame, X } from 'lucide-react';
import { AppNotification } from '../types';

interface ToastsListProps {
  notifications: AppNotification[];
  onDismiss: (id: string) => void;
}

export default function ToastsList({ notifications, onDismiss }: ToastsListProps) {
  // Map notification levels to styles
  const getNotificationStyle = (type: AppNotification['type']) => {
    switch (type) {
      case 'info': // 专注开始
        return {
          bg: 'bg-gradient-to-r from-blue-50 to-white hover:from-blue-100/50',
          textColor: 'text-blue-800',
          borderColor: 'border-blue-100',
          iconContainer: 'bg-blue-600 text-white shadow-sm ring-4 ring-blue-100/50',
          icon: Play
        };
      case 'warning': // 休息时间
        return {
          bg: 'bg-gradient-to-r from-amber-50 to-white hover:from-amber-100/50',
          textColor: 'text-amber-800',
          borderColor: 'border-amber-100',
          iconContainer: 'bg-amber-500 text-white shadow-sm ring-4 ring-amber-100/50',
          icon: Coffee
        };
      case 'success': // 专注完成
        return {
          bg: 'bg-gradient-to-r from-emerald-50 to-white hover:from-emerald-100/50',
          textColor: 'text-emerald-800',
          borderColor: 'border-emerald-100',
          iconContainer: 'bg-emerald-500 text-white shadow-sm ring-4 ring-emerald-100/50',
          icon: Check
        };
      case 'neutral': // 今日总结
      default:
        return {
          bg: 'bg-gradient-to-r from-rose-50 to-white hover:from-rose-100/50',
          textColor: 'text-rose-800',
          borderColor: 'border-rose-100',
          iconContainer: 'bg-rose-500 text-white shadow-sm ring-4 ring-rose-100/50',
          icon: Flame
        };
    }
  };

  return (
    <div className="absolute bottom-4 right-4 z-50 w-[350px] space-y-2.5 max-h-[400px] overflow-y-auto pr-1 select-none pointer-events-none font-sans">
      <AnimatePresence mode="popLayout">
        {notifications.map((notif) => {
          const style = getNotificationStyle(notif.type);
          const Icon = style.icon;

          return (
            <motion.div
              layout
              key={notif.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="pointer-events-auto p-4 rounded-xl border border-slate-200/80 bg-white shadow-md backdrop-blur-xs flex items-center justify-between space-x-3 transition group relative overflow-hidden"
              id={`toast-${notif.id}`}
            >
              <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                {/* Visual Icon Container */}
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${style.iconContainer}`}>
                  <Icon className="w-4.5 h-4.5 fill-current" />
                </div>

                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-baseline justify-between font-sans">
                    <h4 className="text-[12px] font-extrabold text-slate-800 truncate">{notif.title}</h4>
                    <span className="text-[9px] font-bold text-slate-400 shrink-0 font-sans">{notif.timestamp}</span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">{notif.message}</p>
                </div>
              </div>

              {/* Dismiss X button */}
              <button
                onClick={() => onDismiss(notif.id)}
                className="p-1 rounded-full text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition shrink-0 self-start mt-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
