import { ReactNode } from 'react';
import { BottomNavigation } from './BottomNavigation';

interface MobileLayoutProps {
  children: ReactNode;
  showBottomNav?: boolean;
  activeTab?: string;
}

export const MobileLayout = ({ children, showBottomNav = true, activeTab }: MobileLayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col safe-area-top">
      <main className="flex-1 overflow-y-auto ios-scroll">
        {children}
      </main>
      {showBottomNav && (
        <BottomNavigation activeTab={activeTab} />
      )}
    </div>
  );
};