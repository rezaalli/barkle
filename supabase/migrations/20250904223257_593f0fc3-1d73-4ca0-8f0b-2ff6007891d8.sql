-- Phase 1: Database and Security Updates

-- 1. Add UPDATE policy for messages to allow marking as read
CREATE POLICY "Users can mark messages as read in their matches" 
ON public.messages 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1
    FROM matches m
    JOIN dogs d ON (d.id = m.dog_1_id OR d.id = m.dog_2_id)
    WHERE m.id = messages.match_id 
    AND d.owner_id = auth.uid()
  )
) 
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM matches m
    JOIN dogs d ON (d.id = m.dog_1_id OR d.id = m.dog_2_id)
    WHERE m.id = messages.match_id 
    AND d.owner_id = auth.uid()
  )
  AND OLD.is_read = false  -- Only allow updating from false to true
);

-- 2. Create message-media storage bucket for chat images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('message-media', 'message-media', true);

-- 3. Add storage policies for message-media bucket
CREATE POLICY "Authenticated users can upload message media" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'message-media' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can view message media" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'message-media');

CREATE POLICY "Users can update their message media" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'message-media' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can delete their message media" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'message-media' 
  AND auth.role() = 'authenticated'
);

-- 4. Create triggers for notifications (if they don't exist)
-- Trigger for new matches
DROP TRIGGER IF EXISTS notify_match_trigger ON matches;
CREATE TRIGGER notify_match_trigger
AFTER INSERT ON matches
FOR EACH ROW
EXECUTE FUNCTION notify_new_match();

-- Trigger for new messages  
DROP TRIGGER IF EXISTS notify_message_trigger ON messages;
CREATE TRIGGER notify_message_trigger
AFTER INSERT ON messages
FOR EACH ROW
EXECUTE FUNCTION notify_new_message();

-- Trigger for playdate events
DROP TRIGGER IF EXISTS notify_playdate_trigger ON playdates;
CREATE TRIGGER notify_playdate_trigger
AFTER INSERT OR UPDATE OF status ON playdates
FOR EACH ROW
EXECUTE FUNCTION notify_playdate_event();