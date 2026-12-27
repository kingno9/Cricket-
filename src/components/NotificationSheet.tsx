import { Bell, CheckCheck, TrendingUp, X, Zap } from 'lucide-react';
import type { AppNotification } from '../types';
import type { Translations } from '../lib/i18n';

interface NotificationSheetProps {
  open: boolean;
  notifications: AppNotification[];
  t: Translations;
  onClose: () => void;
  onMarkAllRead: () => void;
}

export function NotificationSheet({
  open,
  notifications,
  t,
  onClose,
  onMarkAllRead,
}: NotificationSheetProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[430px] max-h-[75vh] bg-white rounded-t-3xl shadow-2xl px-4 pt-2.5 pb-5 flex flex-col">
        <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />

        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-1.5">
            <Bell className="w-4 h-4 text-[#0b57f5]" />
            <h3 className="font-display text-base font-extrabold text-[#0a1833]">
              {t.notifications}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {notifications.some((n) => !n.read) && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#0b57f5] hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                {t.markAllRead}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pt-2 space-y-2">
          {notifications.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              {t.noNotifications}
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl p-3 border flex items-start gap-2.5 ${
                  n.read
                    ? 'bg-white border-slate-100'
                    : 'bg-[#f4f7fc] border-[#d2e0fb]'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    n.tone === 'win'
                      ? 'bg-emerald-100 text-emerald-700'
                      : n.tone === 'alert'
                      ? 'bg-red-100 text-[#f02835]'
                      : 'bg-blue-100 text-[#0b57f5]'
                  }`}
                >
                  {n.tone === 'win' ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <Zap className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#0a1833] truncate">{n.title}</p>
                    <span className="text-[9.5px] text-slate-400 shrink-0">{n.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                    {n.message}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
