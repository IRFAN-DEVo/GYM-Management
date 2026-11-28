import React from 'react';
import { Menu, User } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface AppHeaderProps {
  onToggleSidebar: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onToggleSidebar }) => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/dashboard')) return 'Dashboard Overview';
    if (path.startsWith('/members/')) return 'Member Profile';
    if (path.startsWith('/members')) return 'Members Directory';
    if (path.startsWith('/settings')) return 'System Settings';
    return 'Iron Fitness';
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight sm:text-lg">
            {getPageTitle()}
          </h2>
          <p className="hidden sm:block text-xs text-slate-500">
            Iron Fitness Admin Portal
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Admin profile badge */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
          <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs ring-2 ring-emerald-500/20">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-slate-900">Admin</p>
            <p className="text-[10px] text-slate-500 font-medium">Head Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
};
