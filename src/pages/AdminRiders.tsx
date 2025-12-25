import { useState, useEffect } from 'react';
import { Plus, Phone, User, Trash2, ToggleLeft, ToggleRight, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Rider, RiderStatus } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const AdminRiders = () => {
  const [riders, setRiders] = useState<Rider[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newRider, setNewRider] = useState({ name: '', phone: '', routes: '' });

  const loadRiders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('riders')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setRiders(data as Rider[]);
    }
    if (error) {
      toast.error('Failed to load riders');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadRiders();
  }, []);

  const handleAddRider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRider.name || !newRider.phone) return;

    const { error } = await supabase.from('riders').insert({
      name: newRider.name,
      phone: newRider.phone,
      assigned_routes: newRider.routes.split(',').map(r => r.trim()).filter(Boolean),
    });

    if (error) {
      toast.error('Failed to add rider');
      return;
    }

    toast.success('Rider added');
    setNewRider({ name: '', phone: '', routes: '' });
    setDialogOpen(false);
    loadRiders();
  };

  const toggleAvailability = async (id: string, current: RiderStatus) => {
    const newStatus: RiderStatus = current === 'available' ? 'busy' : 'available';
    
    const { error } = await supabase
      .from('riders')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update status');
      return;
    }

    loadRiders();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this rider?')) return;

    const { error } = await supabase
      .from('riders')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to delete rider');
      return;
    }

    toast.success('Rider deleted');
    loadRiders();
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-8 flex items-center justify-center min-h-[50vh]">
        <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Riders
          </h1>
          <p className="text-muted-foreground">
            {riders.length} riders, {riders.filter(r => r.status === 'available').length} available
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="cta">
              <Plus className="w-4 h-4" />
              Add Rider
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Rider</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddRider} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Rider's full name"
                  value={newRider.name}
                  onChange={(e) => setNewRider({ ...newRider, name: e.target.value })}
                  className="mt-1.5"
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g. 08012345678"
                  value={newRider.phone}
                  onChange={(e) => setNewRider({ ...newRider, phone: e.target.value })}
                  className="mt-1.5"
                  required
                />
              </div>
              <div>
                <Label htmlFor="routes">Assigned Routes (comma-separated)</Label>
                <Input
                  id="routes"
                  placeholder="e.g. Campus, Town Center"
                  value={newRider.routes}
                  onChange={(e) => setNewRider({ ...newRider, routes: e.target.value })}
                  className="mt-1.5"
                />
              </div>
              <Button type="submit" variant="cta" className="w-full">
                Add Rider
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Riders List */}
      <div className="space-y-3">
        {riders.length === 0 ? (
          <div className="bg-card rounded-xl border border-border p-8 text-center">
            <p className="text-muted-foreground mb-4">No riders added yet</p>
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add First Rider
            </Button>
          </div>
        ) : (
          riders.map((rider) => (
            <div
              key={rider.id}
              className="bg-card rounded-xl border border-border p-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{rider.name}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        rider.status === 'available'
                          ? 'bg-status-completed/10 text-status-completed'
                          : 'bg-status-cancelled/10 text-status-cancelled'
                      }`}
                    >
                      {rider.status === 'available' ? 'Available' : 'Busy'}
                    </span>
                  </div>
                  <a
                    href={`tel:${rider.phone}`}
                    className="flex items-center gap-1 text-sm text-primary hover:underline mt-1"
                  >
                    <Phone className="w-3 h-3" />
                    {rider.phone}
                  </a>
                  {rider.assigned_routes && rider.assigned_routes.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {rider.assigned_routes.map((route, i) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground"
                        >
                          {route}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleAvailability(rider.id, rider.status)}
                    title={rider.status === 'available' ? 'Mark as busy' : 'Mark as available'}
                  >
                    {rider.status === 'available' ? (
                      <ToggleRight className="w-5 h-5 text-status-completed" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-muted-foreground" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(rider.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminRiders;
