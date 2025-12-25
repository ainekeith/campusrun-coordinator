import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Car, Package, Sun, Moon, Clock, CalendarDays, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ServiceType, TimeType, DayNight, PRICING } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Location {
  id: string;
  name: string;
  category: string;
}

const RequestPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState<Location[]>([]);
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    serviceType: '' as ServiceType | '',
    pickupLocation: '',
    destination: '',
    timeType: 'now' as TimeType,
    scheduledTime: '',
    period: 'day' as DayNight,
    notes: '',
  });

  useEffect(() => {
    const loadLocations = async () => {
      const { data } = await supabase
        .from('locations')
        .select('id, name, category')
        .eq('is_active', true)
        .order('category')
        .order('name');
      
      if (data) {
        setLocations(data);
      }
    };
    loadLocations();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.phoneNumber || !formData.serviceType || !formData.pickupLocation || !formData.destination) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    const { error } = await supabase.from('service_requests').insert({
      full_name: formData.fullName,
      phone_number: formData.phoneNumber,
      service_type: formData.serviceType as ServiceType,
      pickup_location: formData.pickupLocation,
      destination: formData.destination,
      time_type: formData.timeType,
      scheduled_time: formData.timeType === 'scheduled' ? formData.scheduledTime : null,
      period: formData.period,
      notes: formData.notes || null,
    });

    setLoading(false);

    if (error) {
      toast.error('Failed to submit request. Please try again.');
      console.error(error);
      return;
    }

    setSubmitted(true);
  };

  const getPrice = () => {
    if (!formData.serviceType) return null;
    return PRICING[formData.serviceType][formData.period];
  };

  const campusLocations = locations.filter(l => l.category === 'campus');
  const townLocations = locations.filter(l => l.category === 'town');

  if (submitted) {
    return (
      <div className="min-h-screen gradient-surface flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl p-8 shadow-elevated border border-border max-w-md w-full text-center animate-slide-up">
          <div className="w-16 h-16 rounded-full bg-status-completed/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-status-completed" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-3">
            Request Received!
          </h1>
          <p className="text-muted-foreground mb-6">
            You will be contacted shortly on WhatsApp for confirmation.
          </p>
          <Link to="/">
            <Button variant="cta" className="w-full">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-surface">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center h-16 gap-4">
          <Link to="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-display font-semibold text-lg text-foreground">
            New Request
          </h1>
        </div>
      </header>

      {/* Form */}
      <main className="container max-w-lg mx-auto py-6 px-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Info */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                className="mt-1.5"
              />
            </div>
            
            <div>
              <Label htmlFor="phoneNumber">Phone Number *</Label>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="e.g. 08012345678"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                required
                className="mt-1.5"
              />
            </div>
          </div>

          {/* Service Type */}
          <div>
            <Label className="mb-3 block">Service Type *</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, serviceType: 'passenger' })}
                className={`p-4 rounded-xl border-2 transition-all ${
                  formData.serviceType === 'passenger'
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <Car className={`w-6 h-6 mx-auto mb-2 ${formData.serviceType === 'passenger' ? 'text-primary' : 'text-muted-foreground'}`} />
                <p className={`text-sm font-medium ${formData.serviceType === 'passenger' ? 'text-primary' : 'text-foreground'}`}>
                  Passenger Ride
                </p>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, serviceType: 'errand' })}
                className={`p-4 rounded-xl border-2 transition-all ${
                  formData.serviceType === 'errand'
                    ? 'border-accent bg-accent/5'
                    : 'border-border bg-card hover:border-accent/50'
                }`}
              >
                <Package className={`w-6 h-6 mx-auto mb-2 ${formData.serviceType === 'errand' ? 'text-accent' : 'text-muted-foreground'}`} />
                <p className={`text-sm font-medium ${formData.serviceType === 'errand' ? 'text-accent' : 'text-foreground'}`}>
                  Errand
                </p>
              </button>
            </div>
          </div>

          {/* Locations */}
          <div className="space-y-4">
            <div>
              <Label>Pickup Location *</Label>
              <Select
                value={formData.pickupLocation}
                onValueChange={(value) => setFormData({ ...formData, pickupLocation: value })}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select pickup location" />
                </SelectTrigger>
                <SelectContent>
                  {campusLocations.length > 0 && (
                    <>
                      <SelectItem value="__campus_header" disabled className="text-xs text-muted-foreground font-semibold">
                        — Campus —
                      </SelectItem>
                      {campusLocations.map((loc) => (
                        <SelectItem key={loc.id} value={loc.name}>
                          {loc.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                  {townLocations.length > 0 && (
                    <>
                      <SelectItem value="__town_header" disabled className="text-xs text-muted-foreground font-semibold">
                        — Town —
                      </SelectItem>
                      {townLocations.map((loc) => (
                        <SelectItem key={loc.id} value={loc.name}>
                          {loc.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Destination *</Label>
              <Select
                value={formData.destination}
                onValueChange={(value) => setFormData({ ...formData, destination: value })}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select destination" />
                </SelectTrigger>
                <SelectContent>
                  {campusLocations.length > 0 && (
                    <>
                      <SelectItem value="__campus_header" disabled className="text-xs text-muted-foreground font-semibold">
                        — Campus —
                      </SelectItem>
                      {campusLocations.map((loc) => (
                        <SelectItem key={loc.id} value={loc.name}>
                          {loc.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                  {townLocations.length > 0 && (
                    <>
                      <SelectItem value="__town_header" disabled className="text-xs text-muted-foreground font-semibold">
                        — Town —
                      </SelectItem>
                      {townLocations.map((loc) => (
                        <SelectItem key={loc.id} value={loc.name}>
                          {loc.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Time */}
          <div>
            <Label className="mb-3 block">When do you need this? *</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, timeType: 'now' })}
                className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                  formData.timeType === 'now'
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <Clock className={`w-4 h-4 ${formData.timeType === 'now' ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className={`text-sm font-medium ${formData.timeType === 'now' ? 'text-primary' : 'text-foreground'}`}>
                  Now
                </span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, timeType: 'scheduled' })}
                className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                  formData.timeType === 'scheduled'
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <CalendarDays className={`w-4 h-4 ${formData.timeType === 'scheduled' ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className={`text-sm font-medium ${formData.timeType === 'scheduled' ? 'text-primary' : 'text-foreground'}`}>
                  Scheduled
                </span>
              </button>
            </div>
            
            {formData.timeType === 'scheduled' && (
              <Input
                type="datetime-local"
                value={formData.scheduledTime}
                onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                className="mt-3"
              />
            )}
          </div>

          {/* Day/Night */}
          <div>
            <Label className="mb-3 block">Time of Day *</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, period: 'day' })}
                className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                  formData.period === 'day'
                    ? 'border-accent bg-accent/5'
                    : 'border-border bg-card hover:border-accent/50'
                }`}
              >
                <Sun className={`w-4 h-4 ${formData.period === 'day' ? 'text-accent' : 'text-muted-foreground'}`} />
                <span className={`text-sm font-medium ${formData.period === 'day' ? 'text-accent' : 'text-foreground'}`}>
                  Day (6am-6pm)
                </span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, period: 'night' })}
                className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${
                  formData.period === 'night'
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <Moon className={`w-4 h-4 ${formData.period === 'night' ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className={`text-sm font-medium ${formData.period === 'night' ? 'text-primary' : 'text-foreground'}`}>
                  Night (6pm-6am)
                </span>
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Additional Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any special instructions or details..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="mt-1.5"
              rows={3}
            />
          </div>

          {/* Price Display */}
          {getPrice() && (
            <div className="bg-secondary/50 rounded-xl p-4 flex items-center justify-between">
              <span className="text-muted-foreground">Estimated Price</span>
              <span className="font-display font-bold text-xl text-foreground">₦{getPrice()}</span>
            </div>
          )}

          {/* Submit */}
          <Button type="submit" variant="hero" size="xl" className="w-full" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Request'}
          </Button>
        </form>
      </main>
    </div>
  );
};

export default RequestPage;
