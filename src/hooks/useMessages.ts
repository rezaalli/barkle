import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  match_id: string;
  sender_dog_id: string;
  content?: string;
  message_type: 'text' | 'image' | 'location' | 'playdate';
  image_url?: string;
  latitude?: number;
  longitude?: number;
  is_read: boolean;
  created_at: string;
}

export const useMessages = (matchId?: string) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !matchId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('match_id', matchId)
          .order('created_at', { ascending: true });

        if (error) throw error;
        setMessages(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch messages');
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    // Set up realtime listener for new messages
    const channel = supabase
      .channel(`messages-${matchId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `match_id=eq.${matchId}`
      }, (payload) => {
        const newMessage = payload.new as Message;
        setMessages(prev => [...prev, newMessage]);
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'messages',
        filter: `match_id=eq.${matchId}`
      }, (payload) => {
        const updatedMessage = payload.new as Message;
        setMessages(prev => prev.map(msg => 
          msg.id === updatedMessage.id ? updatedMessage : msg
        ));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, matchId]);

  const sendMessage = async (
    matchId: string,
    senderDogId: string,
    content: string,
    messageType: 'text' | 'image' | 'location' | 'playdate' = 'text',
    imageUrl?: string,
    latitude?: number,
    longitude?: number
  ) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([{
          match_id: matchId,
          sender_dog_id: senderDogId,
          content: messageType === 'text' ? content : null,
          message_type: messageType,
          image_url: imageUrl,
          latitude: latitude,
          longitude: longitude,
        }])
        .select()
        .single();

      if (error) throw error;

      return { data, error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to send message';
      return { data: null, error };
    }
  };

  const markAsRead = async (messageIds: string[]) => {
    if (!user || messageIds.length === 0) return { error: 'Invalid parameters' };

    try {
      const { error } = await supabase
        .from('messages')
        .update({ is_read: true })
        .in('id', messageIds);

      if (error) throw error;

      // Update local state
      setMessages(prev => prev.map(msg => 
        messageIds.includes(msg.id) ? { ...msg, is_read: true } : msg
      ));

      return { error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to mark messages as read';
      return { error };
    }
  };

  return {
    messages,
    loading,
    error,
    sendMessage,
    markAsRead,
  };
};

export const useConversations = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setConversations([]);
      setLoading(false);
      return;
    }

    const fetchConversations = async () => {
      try {
        // Get user's dog IDs
        const { data: userDogs, error: dogsError } = await supabase
          .from('dogs')
          .select('id')
          .eq('owner_id', user.id)
          .eq('is_active', true);

        if (dogsError) throw dogsError;

        const dogIds = userDogs?.map(dog => dog.id) || [];

        if (dogIds.length === 0) {
          setConversations([]);
          setLoading(false);
          return;
        }

        // Get matches with latest message info
        const { data, error } = await supabase
          .from('matches')
          .select(`
            *,
            messages!inner (
              id,
              content,
              message_type,
              created_at,
              is_read,
              sender_dog_id
            )
          `)
          .or(`dog_1_id.in.(${dogIds.join(',')}),dog_2_id.in.(${dogIds.join(',')})`)
          .order('created_at', { ascending: false });

        if (error) throw error;

        // Process conversations with latest message
        const processedConversations = (data || []).map(match => {
          const messages = Array.isArray(match.messages) ? match.messages : [match.messages];
          const latestMessage = messages.sort((a, b) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )[0];

          return {
            ...match,
            latest_message: latestMessage,
            unread_count: messages.filter(msg => !msg.is_read && !dogIds.includes(msg.sender_dog_id)).length
          };
        });

        setConversations(processedConversations);
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [user]);

  return {
    conversations,
    loading,
  };
};