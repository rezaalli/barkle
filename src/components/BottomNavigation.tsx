import { Heart, MessageCircle, Calendar, User, Crown } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface BottomNavigationProps {
  activeTab?: string;
}

const navItems = [
  { id: 'discover', label: 'Discover', icon: Heart, path: '/discover' },
  { id: 'matches', label: 'Matches', icon: MessageCircle, path: '/matches' },
  { id: 'playdates', label: 'Playdates', icon: Calendar, path: '/playdates' },
  { id: 'premium', label: 'Premium', icon: Crown, path: '/premium', requiresPremium: false },
  { id: 'profile', label: 'Profile', icon: User, path: '/profile' },
];

export const BottomNavigation = ({ activeTab }: BottomNavigationProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isPremium } = useAuth();
  
  // Determine active tab from current route if not explicitly provided
  const currentActiveTab = activeTab || (() => {
    const currentPath = location.pathname;
    const foundItem = navItems.find(item => item.path === currentPath);
    return foundItem?.id || 'discover';
  })();

  const handleTabClick = (tab: string, path: string) => {
    navigate(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-card border-t border-border px-1 py-2 flex justify-around">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentActiveTab === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => handleTabClick(item.id, item.path)}
            className={`flex flex-col items-center px-2 py-1 cursor-pointer transition-colors relative ${
              isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon className={`w-5 h-5 ${item.id === 'premium' && isPremium ? 'text-primary' : ''}`} />
            <span className={`text-xs mt-1 ${isActive ? 'font-medium' : ''}`}>
              {item.label}
            </span>
            {item.id === 'premium' && isPremium && (
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full" />
            )}
          </button>
        );
      })}
    </nav>
  );
};