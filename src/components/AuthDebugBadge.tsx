import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';

export const AuthDebugBadge = () => {
  const { user, loading } = useAuth();
  
  // Only show in development
  if (process.env.NODE_ENV === 'production') return null;
  
  return (
    <div className="fixed top-2 right-2 z-50">
      <Badge variant={user ? 'default' : 'destructive'}>
        Auth: {loading ? 'loading...' : user ? `signed in (${user.id.slice(0, 8)})` : 'signed out'}
      </Badge>
    </div>
  );
};