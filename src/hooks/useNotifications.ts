import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'match' | 'message' | 'playdate' | 'general';
  read: boolean;
  timestamp: Date;
  data?: any;
}

export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pushSubscription, setPushSubscription] = useState<PushSubscription | null>(null);

  // Request notification permission and set up service worker
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      toast.error('Browser does not support notifications');
      return false;
    }

    if (!('serviceWorker' in navigator)) {
      toast.error('Browser does not support service workers');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        await setupServiceWorker();
        toast.success('Notifications enabled!');
        return true;
      } else {
        toast.error('Notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      toast.error('Failed to enable notifications');
      return false;
    }
  };

  const setupServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      
      // Get VAPID public key from Supabase client configuration
      const vapidPublicKey = 'BEl62iUYgUivxIkv69yViEuiBIa40HI80NfsQIMqQ4XSHR7i68vU_5lAZYNIguCk9DZd1jJgLdg3MJt-FaaGHRD'; // This should be configured per environment
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
      });

      setPushSubscription(subscription);

      // Send subscription to server
      if (user) {
        await supabase.functions.invoke('register-push-subscription', {
          body: { subscription, userId: user.id }
        });
      }

    } catch (error) {
      console.error('Error setting up service worker:', error);
    }
  };

  // Convert VAPID key
  const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  // Add notification
  const addNotification = (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: AppNotification = {
      ...notification,
      id: crypto.randomUUID(),
      timestamp: new Date(),
      read: false
    };

    setNotifications(prev => [newNotification, ...prev]);
    setUnreadCount(prev => prev + 1);

    // Show toast notification
    toast.info(notification.title, {
      description: notification.message
    });
  };

  // Mark notification as read
  const markAsRead = (notificationId: string) => {
    setNotifications(prev => prev.map(notification => 
      notification.id === notificationId 
        ? { ...notification, read: true }
        : notification
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notification => ({ ...notification, read: true })));
    setUnreadCount(0);
  };

  // Clear notification
  const clearNotification = (notificationId: string) => {
    setNotifications(prev => {
      const notification = prev.find(n => n.id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount(prevCount => Math.max(0, prevCount - 1));
      }
      return prev.filter(n => n.id !== notificationId);
    });
  };

  // Set up realtime listeners
  useEffect(() => {
    if (!user) return;

    // Listen for new matches
    const matchChannel = supabase
      .channel('matches-notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'matches',
        filter: `dog_1_id=eq.${user.id},dog_2_id=eq.${user.id}`
      }, (payload) => {
        addNotification({
          title: '🐕 New Match!',
          message: 'You have a new match! Start chatting now.',
          type: 'match',
          data: payload.new
        });
      })
      .subscribe();

    // Listen for new messages (simplified - would need to join with matches)
    const messageChannel = supabase
      .channel('messages-notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages'
      }, (payload) => {
        // Only show notification if message is not from current user's dogs
        // This would need more sophisticated filtering in a real implementation
        addNotification({
          title: '💬 New Message',
          message: 'You have a new message from a match!',
          type: 'message',
          data: payload.new
        });
      })
      .subscribe();

    // Listen for playdate updates
    const playdateChannel = supabase
      .channel('playdates-notifications')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'playdates'
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          addNotification({
            title: '📅 Playdate Proposed',
            message: 'Someone wants to set up a playdate with you!',
            type: 'playdate',
            data: payload.new
          });
        } else if (payload.eventType === 'UPDATE') {
          const status = (payload.new as any).status;
          if (status === 'confirmed') {
            addNotification({
              title: '✅ Playdate Confirmed',
              message: 'Your playdate has been confirmed!',
              type: 'playdate',
              data: payload.new
            });
          }
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(matchChannel);
      supabase.removeChannel(messageChannel);
      supabase.removeChannel(playdateChannel);
    };
  }, [user]);

  // Auto-request permissions when user is logged in
  useEffect(() => {
    if (user && Notification.permission === 'default') {
      // Don't auto-request immediately, let user trigger it
    }
  }, [user]);

  return {
    notifications,
    unreadCount,
    pushSubscription,
    requestNotificationPermission,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearNotification
  };
};