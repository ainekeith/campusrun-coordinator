
-- Create riders table
CREATE TABLE public.riders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  assigned_routes TEXT[],
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'busy')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create service_requests table
CREATE TABLE public.service_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  service_type TEXT NOT NULL CHECK (service_type IN ('passenger', 'errand')),
  pickup_location TEXT NOT NULL,
  destination TEXT NOT NULL,
  time_type TEXT NOT NULL CHECK (time_type IN ('now', 'scheduled')),
  scheduled_time TEXT,
  period TEXT NOT NULL CHECK (period IN ('day', 'night')),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'assigned', 'completed', 'cancelled')),
  assigned_rider_id UUID REFERENCES public.riders(id),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create earnings table
CREATE TABLE public.earnings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES public.service_requests(id),
  amount NUMERIC NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings ENABLE ROW LEVEL SECURITY;

-- Public can insert service requests (students submitting)
CREATE POLICY "Anyone can create service requests"
ON public.service_requests
FOR INSERT
WITH CHECK (true);

-- Public can read all data (admin dashboard is password protected in app)
CREATE POLICY "Anyone can view service requests"
ON public.service_requests
FOR SELECT
USING (true);

CREATE POLICY "Anyone can update service requests"
ON public.service_requests
FOR UPDATE
USING (true);

CREATE POLICY "Anyone can view riders"
ON public.riders
FOR SELECT
USING (true);

CREATE POLICY "Anyone can manage riders"
ON public.riders
FOR ALL
USING (true);

CREATE POLICY "Anyone can view earnings"
ON public.earnings
FOR SELECT
USING (true);

CREATE POLICY "Anyone can manage earnings"
ON public.earnings
FOR ALL
USING (true);
