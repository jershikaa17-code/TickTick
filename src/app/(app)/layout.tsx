import { IconRail } from '@/components/layout/IconRail';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <IconRail />
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 border-l" style={{ borderColor: 'var(--border)' }}>
        <Header />
        <main className="flex-1 overflow-y-auto px-6 py-4">{children}</main>
      </div>
    </div>
  );
}
