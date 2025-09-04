-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enums
CREATE TYPE public.energy_level AS ENUM ('low', 'medium', 'high');
CREATE TYPE public.dog_size AS ENUM ('small', 'medium', 'large');
CREATE TYPE public.swipe_type AS ENUM ('like', 'dislike', 'super_like');
CREATE TYPE public.playdate_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');
CREATE TYPE public.message_type AS ENUM ('text', 'image', 'location', 'playdate');
CREATE TYPE public.report_type AS ENUM ('inappropriate_content', 'harassment', 'fake_profile', 'safety_concern', 'other');

-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  bio TEXT,
  location TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create dogs table
CREATE TABLE public.dogs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  breed TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age > 0 AND age <= 30),
  bio TEXT,
  energy_level energy_level NOT NULL DEFAULT 'medium',
  size dog_size NOT NULL,
  traits TEXT[],
  favorite_treats TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create dog photos table
CREATE TABLE public.dog_photos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dog_id UUID NOT NULL REFERENCES public.dogs(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create swipe actions table
CREATE TABLE public.swipe_actions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  swiper_dog_id UUID NOT NULL REFERENCES public.dogs(id) ON DELETE CASCADE,
  swiped_dog_id UUID NOT NULL REFERENCES public.dogs(id) ON DELETE CASCADE,
  swipe_type swipe_type NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(swiper_dog_id, swiped_dog_id)
);

-- Create matches table
CREATE TABLE public.matches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dog_1_id UUID NOT NULL REFERENCES public.dogs(id) ON DELETE CASCADE,
  dog_2_id UUID NOT NULL REFERENCES public.dogs(id) ON DELETE CASCADE,
  is_super_match BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT unique_match CHECK (dog_1_id < dog_2_id)
);

-- Create messages table
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  sender_dog_id UUID NOT NULL REFERENCES public.dogs(id) ON DELETE CASCADE,
  content TEXT,
  message_type message_type NOT NULL DEFAULT 'text',
  image_url TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create playdates table
CREATE TABLE public.playdates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  location_name TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  status playdate_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_by_dog_id UUID NOT NULL REFERENCES public.dogs(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create health records table
CREATE TABLE public.health_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dog_id UUID NOT NULL REFERENCES public.dogs(id) ON DELETE CASCADE,
  vaccination_type TEXT NOT NULL,
  vaccination_date DATE NOT NULL,
  expiry_date DATE,
  document_url TEXT,
  veterinarian_name TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user reports table
CREATE TABLE public.user_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  reported_dog_id UUID REFERENCES public.dogs(id) ON DELETE CASCADE,
  report_type report_type NOT NULL,
  description TEXT NOT NULL,
  is_resolved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dog_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipe_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.playdates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reports ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for dogs
CREATE POLICY "Users can view active dogs" ON public.dogs FOR SELECT USING (is_active = true);
CREATE POLICY "Users can manage their own dogs" ON public.dogs FOR ALL USING (auth.uid() = owner_id);

-- Create RLS policies for dog photos
CREATE POLICY "Users can view all dog photos" ON public.dog_photos FOR SELECT USING (true);
CREATE POLICY "Users can manage photos of their dogs" ON public.dog_photos 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.dogs 
    WHERE dogs.id = dog_photos.dog_id AND dogs.owner_id = auth.uid()
  )
);

-- Create RLS policies for swipe actions
CREATE POLICY "Users can view swipes on their dogs" ON public.swipe_actions 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.dogs 
    WHERE dogs.id = swipe_actions.swiped_dog_id AND dogs.owner_id = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM public.dogs 
    WHERE dogs.id = swipe_actions.swiper_dog_id AND dogs.owner_id = auth.uid()
  )
);
CREATE POLICY "Users can create swipes for their dogs" ON public.swipe_actions 
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.dogs 
    WHERE dogs.id = swipe_actions.swiper_dog_id AND dogs.owner_id = auth.uid()
  )
);

-- Create RLS policies for matches
CREATE POLICY "Users can view matches involving their dogs" ON public.matches 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.dogs 
    WHERE dogs.id IN (matches.dog_1_id, matches.dog_2_id) AND dogs.owner_id = auth.uid()
  )
);

-- Create RLS policies for messages
CREATE POLICY "Users can view messages in their matches" ON public.messages 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.matches m
    JOIN public.dogs d ON d.id IN (m.dog_1_id, m.dog_2_id)
    WHERE m.id = messages.match_id AND d.owner_id = auth.uid()
  )
);
CREATE POLICY "Users can send messages in their matches" ON public.messages 
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.matches m
    JOIN public.dogs d ON d.id IN (m.dog_1_id, m.dog_2_id)
    WHERE m.id = messages.match_id AND d.owner_id = auth.uid()
  ) AND
  EXISTS (
    SELECT 1 FROM public.dogs 
    WHERE dogs.id = messages.sender_dog_id AND dogs.owner_id = auth.uid()
  )
);

-- Create RLS policies for playdates
CREATE POLICY "Users can view playdates for their matches" ON public.playdates 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.matches m
    JOIN public.dogs d ON d.id IN (m.dog_1_id, m.dog_2_id)
    WHERE m.id = playdates.match_id AND d.owner_id = auth.uid()
  )
);
CREATE POLICY "Users can manage playdates for their matches" ON public.playdates 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.matches m
    JOIN public.dogs d ON d.id IN (m.dog_1_id, m.dog_2_id)
    WHERE m.id = playdates.match_id AND d.owner_id = auth.uid()
  )
);

-- Create RLS policies for health records
CREATE POLICY "Users can view health records of their dogs" ON public.health_records 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.dogs 
    WHERE dogs.id = health_records.dog_id AND dogs.owner_id = auth.uid()
  )
);
CREATE POLICY "Users can manage health records of their dogs" ON public.health_records 
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.dogs 
    WHERE dogs.id = health_records.dog_id AND dogs.owner_id = auth.uid()
  )
);

-- Create RLS policies for user reports
CREATE POLICY "Users can view their own reports" ON public.user_reports 
FOR SELECT USING (auth.uid() = reporter_id);
CREATE POLICY "Users can create reports" ON public.user_reports 
FOR INSERT WITH CHECK (auth.uid() = reporter_id);

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES 
('dog-photos', 'dog-photos', true),
('health-documents', 'health-documents', false),
('profile-photos', 'profile-photos', true);

-- Create storage policies for dog photos
CREATE POLICY "Anyone can view dog photos" ON storage.objects 
FOR SELECT USING (bucket_id = 'dog-photos');
CREATE POLICY "Users can upload photos for their dogs" ON storage.objects 
FOR INSERT WITH CHECK (
  bucket_id = 'dog-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can update photos for their dogs" ON storage.objects 
FOR UPDATE USING (
  bucket_id = 'dog-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can delete photos for their dogs" ON storage.objects 
FOR DELETE USING (
  bucket_id = 'dog-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Create storage policies for health documents
CREATE POLICY "Users can view their own health documents" ON storage.objects 
FOR SELECT USING (
  bucket_id = 'health-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can upload their own health documents" ON storage.objects 
FOR INSERT WITH CHECK (
  bucket_id = 'health-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Create storage policies for profile photos
CREATE POLICY "Anyone can view profile photos" ON storage.objects 
FOR SELECT USING (bucket_id = 'profile-photos');
CREATE POLICY "Users can upload their own profile photos" ON storage.objects 
FOR INSERT WITH CHECK (
  bucket_id = 'profile-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Create functions for automatic profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name, email)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'first_name', ''),
    COALESCE(new.raw_user_meta_data->>'last_name', ''),
    new.email
  );
  return new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for automatic profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to detect matches
CREATE OR REPLACE FUNCTION public.check_for_match()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if both dogs liked each other
  IF NEW.swipe_type = 'like' OR NEW.swipe_type = 'super_like' THEN
    IF EXISTS (
      SELECT 1 FROM public.swipe_actions 
      WHERE swiper_dog_id = NEW.swiped_dog_id 
      AND swiped_dog_id = NEW.swiper_dog_id 
      AND swipe_type IN ('like', 'super_like')
    ) THEN
      -- Create match if it doesn't exist
      INSERT INTO public.matches (dog_1_id, dog_2_id, is_super_match)
      VALUES (
        LEAST(NEW.swiper_dog_id, NEW.swiped_dog_id),
        GREATEST(NEW.swiper_dog_id, NEW.swiped_dog_id),
        NEW.swipe_type = 'super_like' OR EXISTS (
          SELECT 1 FROM public.swipe_actions 
          WHERE swiper_dog_id = NEW.swiped_dog_id 
          AND swiped_dog_id = NEW.swiper_dog_id 
          AND swipe_type = 'super_like'
        )
      )
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for match detection
CREATE TRIGGER on_swipe_action_created
  AFTER INSERT ON public.swipe_actions
  FOR EACH ROW EXECUTE FUNCTION public.check_for_match();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at timestamps
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_dogs_updated_at BEFORE UPDATE ON public.dogs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_playdates_updated_at BEFORE UPDATE ON public.playdates FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for key tables
ALTER TABLE public.matches REPLICA IDENTITY FULL;
ALTER TABLE public.messages REPLICA IDENTITY FULL;
ALTER TABLE public.playdates REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;  
ALTER PUBLICATION supabase_realtime ADD TABLE public.playdates;