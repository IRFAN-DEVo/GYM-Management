import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Settings,
  Dumbbell,
  ShieldCheck,
  LogOut,
  PanelLeftClose,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useSettingsStore } from '../../store/settingsStore';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'sonner';

interface AppSidebarProps {
  isMobileOpen: boolean;
  isDesktopOpen: boolean;
  onCloseMobile: () => void;
  onCloseDesktop: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  isMobileOpen,
  isDesktopOpen,
  onCloseMobile,
  onCloseDesktop,
}) => {
  const navigate = useNavigate();
  const gymName = useSettingsStore((state) => state.settings.gymName) || 'IRON FITNESS';
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  const navItems = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Members', to: '/members', icon: Users },
    { name: 'Settings', to: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    onCloseMobile();
    logout();
    toast.info('Signed out successfully.');
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#13171d] text-slate-200 border-r border-slate-800 flex flex-col transition-transform duration-200 ease-in-out',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
          isDesktopOpen ? 'lg:translate-x-0' : 'lg:-translate-x-full'
        )}
      >
        {/* Brand header with close buttons */}
        <div className="h-16 flex items-center justify-between px-4 pl-5 border-b border-slate-800/80 bg-[#0e1217]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-950/30 shrink-0">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold tracking-wider text-white uppercase font-sans truncate">
                {gymName}
              </h1>
              <p className="text-[10px] text-emerald-400 font-semibold tracking-widest uppercase">
                Pro Management
              </p>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            aria-label="Close sidebar"
            title="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Collapse/Close button on desktop */}
          <button
            onClick={onCloseDesktop}
            className="hidden lg:flex p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            aria-label="Close sidebar"
            title="Close sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation items (Strictly 3 items: Dashboard, Members, Settings) */}
        <div className="flex-1 py-6 px-3 space-y-1">
          <div className="px-3 mb-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Main Menu
            </p>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group',
                    isActive
                      ? 'bg-emerald-600/15 text-emerald-400 font-semibold border-l-4 border-emerald-500 pl-2.5'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-105" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* User & Status card at bottom */}
        <div className="p-4 border-t border-slate-800/80 bg-[#0e1217] space-y-3">
          <div className="flex items-center justify-between px-2 text-xs">
            <div className="min-w-0">
              <p className="text-slate-200 font-semibold truncate">{user?.name || 'Administrator'}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.email || 'admin@ironfitness.com'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-slate-200 truncate">Vercel Prototype</p>
              <p className="text-[10px] text-slate-400 truncate">LocalStorage Active</p>
            </div>
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
          </div>
        </div>
      </aside>
    </>
  );
};
