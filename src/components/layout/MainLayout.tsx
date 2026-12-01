import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { cn } from '../../lib/utils';

export const MainLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);

  const handleToggleSidebar = () => {
    if (window.innerWidth >= 1024) {
      setDesktopOpen((prev) => !prev);
    } else {
      setMobileOpen((prev) => !prev);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex">
      <AppSidebar
        isMobileOpen={mobileOpen}
        isDesktopOpen={desktopOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onCloseDesktop={() => setDesktopOpen(false)}
      />

      {/* Main Content Area */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-[padding] duration-200 ease-in-out',
          desktopOpen ? 'lg:pl-64' : 'lg:pl-0'
        )}
      >
        <AppHeader
          isDesktopSidebarOpen={desktopOpen}
          onToggleSidebar={handleToggleSidebar}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
