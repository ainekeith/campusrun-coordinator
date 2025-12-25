
-- Create admin_settings table to store password and other settings
CREATE TABLE public.admin_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create locations table for editable pickup/destination locations
CREATE TABLE public.locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'campus' CHECK (category IN ('campus', 'town')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- RLS policies (admin dashboard is password protected in app)
CREATE POLICY "Anyone can view admin_settings" ON public.admin_settings FOR SELECT USING (true);
CREATE POLICY "Anyone can update admin_settings" ON public.admin_settings FOR UPDATE USING (true);
CREATE POLICY "Anyone can insert admin_settings" ON public.admin_settings FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can view locations" ON public.locations FOR SELECT USING (true);
CREATE POLICY "Anyone can manage locations" ON public.locations FOR ALL USING (true);

-- Insert default password
INSERT INTO public.admin_settings (setting_key, setting_value) VALUES ('admin_password', 'campusrun2024');

-- Insert default locations
INSERT INTO public.locations (name, category) VALUES
  ('Main Gate', 'campus'),
  ('Student Center', 'campus'),
  ('Library', 'campus'),
  ('Engineering Block', 'campus'),
  ('Science Complex', 'campus'),
  ('Arts Faculty', 'campus'),
  ('Sports Complex', 'campus'),
  ('Cafeteria', 'campus'),
  ('Admin Building', 'campus'),
  ('Hostel A', 'campus'),
  ('Hostel B', 'campus'),
  ('Hostel C', 'campus'),
  ('Town Center', 'town'),
  ('Shopping Mall', 'town'),
  ('Bus Station', 'town'),
  ('Train Station', 'town'),
  ('Market Square', 'town'),
  ('Hospital', 'town'),
  ('Bank Street', 'town'),
  ('Post Office', 'town');

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for admin_settings
CREATE TRIGGER update_admin_settings_updated_at
BEFORE UPDATE ON public.admin_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
