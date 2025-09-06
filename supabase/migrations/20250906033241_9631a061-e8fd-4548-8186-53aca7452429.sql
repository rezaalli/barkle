-- Create subscribers table for subscription management
CREATE TABLE public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  stripe_customer_id TEXT,
  subscribed BOOLEAN NOT NULL DEFAULT false,
  subscription_tier TEXT DEFAULT 'premium',
  subscription_end TIMESTAMPTZ,
  boosts_remaining INTEGER NOT NULL DEFAULT 0,
  last_boost_reset TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on subscribers
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

-- RLS policies for subscribers
CREATE POLICY "Users can view their own subscription" ON public.subscribers
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update their own subscription" ON public.subscribers
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Edge functions can manage subscriptions" ON public.subscribers
  FOR ALL USING (true);

-- Create third_party_offers table
CREATE TABLE public.third_party_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  partner_name TEXT NOT NULL,
  category TEXT NOT NULL,
  discount_amount TEXT,
  promo_code TEXT,
  terms TEXT,
  expires_at TIMESTAMPTZ,
  image_url TEXT,
  partner_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on third_party_offers
ALTER TABLE public.third_party_offers ENABLE ROW LEVEL SECURITY;

-- RLS policies for third_party_offers (all subscribers can view active offers)
CREATE POLICY "Subscribers can view active offers" ON public.third_party_offers
  FOR SELECT USING (
    is_active = true AND 
    EXISTS (
      SELECT 1 FROM public.subscribers 
      WHERE user_id = auth.uid() AND subscribed = true
    )
  );

CREATE POLICY "Service role can manage offers" ON public.third_party_offers
  FOR ALL USING (true);

-- Create user_perk_redemptions table
CREATE TABLE public.user_perk_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  offer_id UUID REFERENCES public.third_party_offers(id) ON DELETE CASCADE,
  perk_type TEXT NOT NULL,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on user_perk_redemptions
ALTER TABLE public.user_perk_redemptions ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_perk_redemptions
CREATE POLICY "Users can view their own redemptions" ON public.user_perk_redemptions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own redemptions" ON public.user_perk_redemptions
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Add trigger for updated_at on subscribers
CREATE TRIGGER update_subscribers_updated_at
  BEFORE UPDATE ON public.subscribers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add trigger for updated_at on third_party_offers
CREATE TRIGGER update_third_party_offers_updated_at
  BEFORE UPDATE ON public.third_party_offers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert placeholder third-party offers
INSERT INTO public.third_party_offers (title, description, partner_name, category, discount_amount, promo_code, terms, image_url, partner_url) VALUES
('Pet Insurance - 10% Off First Year', 'Get comprehensive pet insurance coverage with 10% off your first year premium', 'Lemonade Pet', 'insurance', '10% off first year', 'DOGMATCH10', 'Valid for new customers only. Cannot be combined with other offers.', 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400', 'https://lemonade.com/pet'),
('Premium Pet Food Delivery', 'Monthly delivery of premium dog food and treats tailored to your pup', 'BarkBox', 'food', '$15 off first box', 'WOOF15', 'New subscribers only. Auto-renewal applies.', 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400', 'https://barkbox.com'),
('Free Pet Grooming Session', 'Book your first grooming session with certified professionals', 'Rover', 'grooming', 'First session free', 'GROOM1ST', 'Up to $75 value. Available in select cities.', 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400', 'https://rover.com'),
('Vet Telehealth Consultation', 'Connect with licensed veterinarians 24/7 for health questions', 'Pawp', 'health', 'First month free', 'HEALTH1ST', '24/7 unlimited consultations. Cancel anytime.', 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=400', 'https://pawp.com'),
('Pet Supply Store Credit', 'Get store credit towards premium pet supplies and accessories', 'Chewy', 'supplies', '$25 store credit', 'SUPPLIES25', 'Minimum $50 purchase required. Expires in 30 days.', 'https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=400', 'https://chewy.com'),
('Emergency Vet Coverage', 'Comprehensive emergency veterinary care coverage', 'Fetch Pet Insurance', 'insurance', '15% off annual plan', 'EMERGENCY15', 'Coverage starts after 15-day waiting period.', 'https://images.unsplash.com/photo-1559190394-90489ad4943e?w=400', 'https://fetchpet.com');