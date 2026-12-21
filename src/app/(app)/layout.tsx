import { IconRail } from '@/components/layout/IconRail';
import { Sidebar } from '@/components/layout/Sidebar';
import { SidebarProvider } from '@/components/layout/SidebarContext';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex h-screen">
        <IconRail />
        <Sidebar />
        <main className="flex-1 overflow-y-auto px-6 py-4 min-w-0">{children}</main>
      </div>
    </SidebarProvider>
  );
}
