import React from 'react';
import { Bell, LogIn, User } from 'lucide-react';
import { ActiveLanguage, NotificationItem, UserProfile } from '../types';

export type AppView = 'home' | 'paper' | 'result' | 'student' | 'teacher' | 'admin';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  onOpenAuth: () => void;
  language: ActiveLanguage;
  onToggleLanguage: (lang: ActiveLanguage) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  showNotifPanel: boolean;
  onToggleNotifPanel: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  userProfile,
  isAdmin,
  onOpenAuth,
  language,
  onToggleLanguage,
  notifications,
  unreadCount,
  showNotifPanel,
  onToggleNotifPanel,
  onSelectNotification,
}) => {
  return (
    <>
      {/* Top Bar: Blue Header adhering strictly to 3-zone contract */}
      <header className="bg-blue-700 text-white border-b border-blue-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Unsolved.299wala.com
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-blue-100">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                currentView === 'home' || currentView === 'paper' || currentView === 'result'
                  ? 'text-white border-b-2 border-white font-semibold'
                  : ''
              }`}
            >
              Practice Papers
            </button>
            <button
              type="button"
              onClick={() => onNavigate('student')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                currentView === 'student' ? 'text-white border-b-2 border-white font-semibold' : ''
              }`}
            >
              My Saved
            </button>
            <button
              type="button"
              onClick={() => onNavigate('teacher')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                currentView === 'teacher' ? 'text-white border-b-2 border-white font-semibold' : ''
              }`}
            >
              School Portal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                currentView === 'admin' ? 'text-white border-b-2 border-white font-semibold' : ''
              }`}
            >
              {isAdmin ? 'Admin Control' : 'Admin'}
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-blue-800 bg-white rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 min-h-[40px] cursor-pointer"
            >
              {userProfile ? (
                <>
                  <User className="w-4 h-4 shrink-0" />
                  <span className="max-w-[110px] truncate">{userProfile.name.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Login / OTP</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Workspace Utility Bar (Language, Helpline, Website Bell Icon) */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">A 299wala.com Product</span>
            <span aria-hidden="true">·</span>
            <a href="tel:9795834081" className="font-semibold text-blue-700 hover:underline">
              Helpline: 9795834081
            </a>
          </div>

          <div className="flex items-center gap-3 relative">
            {/* Hindi / English Toggle */}
            <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => onToggleLanguage('hindi')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  language === 'hindi' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage('english')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  language === 'english' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>

            {/* Bell Notification Button */}
            <button
              type="button"
              onClick={onToggleNotifPanel}
              aria-label="Notifications"
              className="relative p-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifPanel && (
              <div className="absolute right-0 top-11 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <span className="text-sm font-bold text-slate-900">Notifications</span>
                  <button
                    type="button"
                    onClick={onToggleNotifPanel}
                    className="text-xs text-blue-700 font-semibold hover:underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500 text-center">No new notifications yet.</div>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => onSelectNotification(n)}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-bold text-slate-900">{n.title}</div>
                        <div className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (<= 15% height, 44px+ hitboxes) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 h-14">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center text-[11px] font-semibold ${
            currentView === 'home' || currentView === 'paper' ? 'text-blue-700' : 'text-slate-600'
          }`}
        >
          <span>Practice</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('student')}
          className={`flex flex-col items-center justify-center text-[11px] font-semibold ${
            currentView === 'student' ? 'text-blue-700' : 'text-slate-600'
          }`}
        >
          <span>Saved</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('teacher')}
          className={`flex flex-col items-center justify-center text-[11px] font-semibold ${
            currentView === 'teacher' ? 'text-blue-700' : 'text-slate-600'
          }`}
        >
          <span>School</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className={`flex flex-col items-center justify-center text-[11px] font-semibold ${
            currentView === 'admin' ? 'text-blue-700' : 'text-slate-600'
          }`}
        >
          <span>Admin</span>
        </button>
      </nav>
    </>
  );
};
