-- Create function to send push notifications via edge function
CREATE OR REPLACE FUNCTION public.send_push_notification(
  user_id_param UUID,
  title_param TEXT,
  message_param TEXT,
  type_param TEXT DEFAULT 'general',
  data_param JSONB DEFAULT '{}'::jsonb
) RETURNS void AS $$
BEGIN
  -- Call the edge function to send push notification
  PERFORM net.http_post(
    url := 'https://seybyyyasszmvwzrrjsv.supabase.co/functions/v1/send-push-notification',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('request.headers')::json->>'authorization'
    ),
    body := jsonb_build_object(
      'userId', user_id_param,
      'title', title_param,
      'message', message_param,
      'type', type_param,
      'data', data_param
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to notify match participants
CREATE OR REPLACE FUNCTION public.notify_new_match() RETURNS trigger AS $$
DECLARE
  dog1_owner UUID;
  dog2_owner UUID;
  dog1_name TEXT;
  dog2_name TEXT;
BEGIN
  -- Get owner IDs and dog names
  SELECT owner_id, name INTO dog1_owner, dog1_name 
  FROM dogs WHERE id = NEW.dog_1_id;
  
  SELECT owner_id, name INTO dog2_owner, dog2_name 
  FROM dogs WHERE id = NEW.dog_2_id;
  
  -- Send notification to dog1 owner
  IF dog1_owner IS NOT NULL THEN
    PERFORM public.send_push_notification(
      dog1_owner,
      '🎉 New Match!',
      'Your dog ' || dog1_name || ' matched with ' || dog2_name || '!',
      'match',
      jsonb_build_object('matchId', NEW.id)
    );
  END IF;
  
  -- Send notification to dog2 owner
  IF dog2_owner IS NOT NULL THEN
    PERFORM public.send_push_notification(
      dog2_owner,
      '🎉 New Match!',
      'Your dog ' || dog2_name || ' matched with ' || dog1_name || '!',
      'match',
      jsonb_build_object('matchId', NEW.id)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to notify about new messages
CREATE OR REPLACE FUNCTION public.notify_new_message() RETURNS trigger AS $$
DECLARE
  match_rec RECORD;
  sender_dog_name TEXT;
  recipient_owner UUID;
  recipient_dog_name TEXT;
BEGIN
  -- Get match details
  SELECT m.dog_1_id, m.dog_2_id INTO match_rec
  FROM matches m WHERE m.id = NEW.match_id;
  
  -- Get sender dog name
  SELECT name INTO sender_dog_name 
  FROM dogs WHERE id = NEW.sender_dog_id;
  
  -- Determine recipient (the other dog in the match)
  IF match_rec.dog_1_id = NEW.sender_dog_id THEN
    -- Sender is dog1, recipient is dog2
    SELECT d.owner_id, d.name INTO recipient_owner, recipient_dog_name
    FROM dogs d WHERE d.id = match_rec.dog_2_id;
  ELSE
    -- Sender is dog2, recipient is dog1
    SELECT d.owner_id, d.name INTO recipient_owner, recipient_dog_name
    FROM dogs d WHERE d.id = match_rec.dog_1_id;
  END IF;
  
  -- Send notification to recipient
  IF recipient_owner IS NOT NULL THEN
    PERFORM public.send_push_notification(
      recipient_owner,
      '💬 New Message',
      sender_dog_name || ' sent a message!',
      'message',
      jsonb_build_object('matchId', NEW.match_id, 'messageId', NEW.id)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to notify about playdate events
CREATE OR REPLACE FUNCTION public.notify_playdate_event() RETURNS trigger AS $$
DECLARE
  match_rec RECORD;
  creator_dog_name TEXT;
  recipient_owner UUID;
  recipient_dog_name TEXT;
  notification_title TEXT;
  notification_message TEXT;
BEGIN
  -- Get match details
  SELECT m.dog_1_id, m.dog_2_id INTO match_rec
  FROM matches m WHERE m.id = NEW.match_id;
  
  -- Get creator dog name
  SELECT name INTO creator_dog_name 
  FROM dogs WHERE id = NEW.created_by_dog_id;
  
  -- Determine recipient (the other dog in the match)
  IF match_rec.dog_1_id = NEW.created_by_dog_id THEN
    -- Creator is dog1, recipient is dog2
    SELECT d.owner_id, d.name INTO recipient_owner, recipient_dog_name
    FROM dogs d WHERE d.id = match_rec.dog_2_id;
  ELSE
    -- Creator is dog2, recipient is dog1
    SELECT d.owner_id, d.name INTO recipient_owner, recipient_dog_name
    FROM dogs d WHERE d.id = match_rec.dog_1_id;
  END IF;
  
  -- Handle different event types
  IF TG_OP = 'INSERT' THEN
    notification_title := '📅 Playdate Invitation';
    notification_message := creator_dog_name || ' wants to schedule a playdate with ' || recipient_dog_name || '!';
  ELSIF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
    IF NEW.status = 'confirmed' THEN
      notification_title := '✅ Playdate Confirmed';
      notification_message := 'Your playdate with ' || creator_dog_name || ' is confirmed!';
    ELSIF NEW.status = 'cancelled' THEN
      notification_title := '❌ Playdate Cancelled';
      notification_message := 'The playdate with ' || creator_dog_name || ' has been cancelled.';
    ELSE
      RETURN NEW; -- No notification for other status changes
    END IF;
  ELSE
    RETURN NEW; -- No notification needed
  END IF;
  
  -- Send notification to recipient
  IF recipient_owner IS NOT NULL THEN
    PERFORM public.send_push_notification(
      recipient_owner,
      notification_title,
      notification_message,
      'playdate',
      jsonb_build_object('playdateId', NEW.id, 'matchId', NEW.match_id)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers
DROP TRIGGER IF EXISTS trigger_notify_new_match ON matches;
CREATE TRIGGER trigger_notify_new_match
  AFTER INSERT ON matches
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_match();

DROP TRIGGER IF EXISTS trigger_notify_new_message ON messages;
CREATE TRIGGER trigger_notify_new_message
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_message();

DROP TRIGGER IF EXISTS trigger_notify_playdate_insert ON playdates;
CREATE TRIGGER trigger_notify_playdate_insert
  AFTER INSERT ON playdates
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_playdate_event();

DROP TRIGGER IF EXISTS trigger_notify_playdate_update ON playdates;
CREATE TRIGGER trigger_notify_playdate_update
  AFTER UPDATE ON playdates
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_playdate_event();