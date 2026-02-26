import { ReactNode } from 'react';
import { BottomNav } from './BottomNav';
import { Home, DollarSign, Fish, PieChart, Settings } from 'lucide-react';
import { Toaster } from 'sonner';

export function Layout({ children }: { children: ReactNode }) {
  const navItems = [
    { to: '/', icon: Home, label: '概览' },
    { to: '/income', icon: DollarSign, label: '收入' },
    { to: '/expense', icon: PieChart, label: '支出' },
    { to: '/fish', icon: Fish, label: '鱼情' },
    { to: '/reports', icon: PieChart, label: '报表' },
    { to: '/settings', icon: Settings, label: '设置' },
  ];

  return (
    <div style={{ 
      minHeight: '100vh', 
      paddingBottom: '80px',
      maxWidth: '448px',
      margin: '0 auto',
      backgroundColor: '#f9fafb',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      position: 'relative'
    }}>
      <main style={{ minHeight: '100vh', overflowY: 'auto' }}>
        {children}
      </main>
      <BottomNav items={navItems} />
      <Toaster position="top-center" />
    </div>
  );
}
