import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useUIStore } from '../../store/ui.store';
import { cn } from '../../utils/cn';

export default function AppShell() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />

      {/* Main content area — offset by sidebar width */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col transition-[margin] duration-300 ease-in-out',
          collapsed ? 'ml-[64px]' : 'ml-64',
        )}
      >
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-screen-2xl p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
