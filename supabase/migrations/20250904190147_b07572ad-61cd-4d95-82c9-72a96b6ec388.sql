-- Fix the security issue with function search path by dropping and recreating
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS update_dogs_updated_at ON public.dogs;
DROP TRIGGER IF EXISTS update_playdates_updated_at ON public.playdates;
DROP FUNCTION IF EXISTS public.update_updated_at_column();

-- Create the function with proper security settings
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recreate triggers for updated_at timestamps
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_dogs_updated_at BEFORE UPDATE ON public.dogs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_playdates_updated_at BEFORE UPDATE ON public.playdates FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();