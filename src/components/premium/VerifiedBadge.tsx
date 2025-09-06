import { Shield, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface VerifiedBadgeProps {
  isVerified: boolean;
  type: 'owner' | 'health' | 'vaccine';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const VerifiedBadge = ({ 
  isVerified, 
  type, 
  size = 'sm', 
  className = '' 
}: VerifiedBadgeProps) => {
  if (!isVerified) return null;

  const getBadgeConfig = () => {
    switch (type) {
      case 'owner':
        return {
          icon: Shield,
          text: 'Verified Owner',
          color: 'bg-blue-600 text-white'
        };
      case 'health':
        return {
          icon: Check,
          text: 'Health Verified',
          color: 'bg-green-600 text-white'
        };
      case 'vaccine':
        return {
          icon: Shield,
          text: 'Vaccinated',
          color: 'bg-emerald-600 text-white'
        };
      default:
        return {
          icon: Shield,
          text: 'Verified',
          color: 'bg-primary text-primary-foreground'
        };
    }
  };

  const config = getBadgeConfig();
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4', 
    lg: 'w-5 h-5'
  };

  return (
    <Badge 
      variant="secondary"
      className={`${config.color} ${sizeClasses[size]} flex items-center gap-1 font-medium ${className}`}
    >
      <Icon className={iconSizes[size]} />
      {config.text}
    </Badge>
  );
};