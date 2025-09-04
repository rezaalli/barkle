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
      
      // Get VAPID public key from edge function
      const { data: configData } = await supabase.functions.invoke('get-webpush-config');
      const vapidPublicKey = configData?.vapidPublicKey;
      
      if (!vapidPublicKey) {
        throw new Error('Could not retrieve VAPID public key');
      }
      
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

  // Set up realtime listeners with proper filtering
  useEffect(() => {
    if (!user) return;

    // Get user's dogs to properly filter notifications
    const fetchUserDogs = async () => {
      const { data: dogs } = await supabase
        .from('dogs')
        .select('id')
        .eq('owner_id', user.id);
      
      const dogIds = dogs?.map(dog => dog.id) || [];

      // Listen for new matches involving user's dogs
      const matchChannel = supabase
        .channel('matches-notifications')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'matches'
        }, (payload) => {
          const match = payload.new as any;
          if (dogIds.includes(match.dog_1_id) || dogIds.includes(match.dog_2_id)) {
            addNotification({
              title: '🐕 New Match!',
              message: 'You have a new match! Start chatting now.',
              type: 'match',
              data: payload.new
            });
          }
        })
        .subscribe();

      // Listen for new messages in user's matches
      const messageChannel = supabase
        .channel('messages-notifications')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        }, (payload) => {
          const message = payload.new as any;
          // Only show notification if message is not from current user's dogs
          if (!dogIds.includes(message.sender_dog_id)) {
            addNotification({
              title: '💬 New Message',
              message: 'You have a new message from a match!',
              type: 'message',
              data: payload.new
            });
          }
        })
        .subscribe();

      // Listen for playdate updates involving user's dogs
      const playdateChannel = supabase
        .channel('playdates-notifications')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'playdates'
        }, (payload) => {
          const playdate = payload.new as any;
          if (dogIds.includes(playdate.created_by_dog_id)) return; // Don't notify creator
          
          if (payload.eventType === 'INSERT') {
            addNotification({
              title: '📅 Playdate Proposed',
              message: 'Someone wants to set up a playdate with you!',
              type: 'playdate',
              data: payload.new
            });
          } else if (payload.eventType === 'UPDATE') {
            const status = playdate.status;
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
    };

    fetchUserDogs();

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