import { useState, useEffect } from 'react';
import { Settings, MapPin, Plus, Trash2, Save, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Location {
  id: string;
  name: string;
  category: 'campus' | 'town';
  is_active: boolean;
}

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [locations, setLocations] = useState<Location[]>([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newLocation, setNewLocation] = useState({ name: '', category: 'campus' as 'campus' | 'town' });

  const loadData = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('locations')
      .select('*')
      .order('category')
      .order('name');

    if (data) {
      setLocations(data as Location[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (newPassword.length < 4) {
      toast.error('Password must be at least 4 characters');
      return;
    }

    // Verify current password
    const { data: settings } = await supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'admin_password')
      .single();

    if (settings?.setting_value !== currentPassword) {
      toast.error('Current password is incorrect');
      return;
    }

    // Update password
    const { error } = await supabase
      .from('admin_settings')
      .update({ setting_value: newPassword })
      .eq('setting_key', 'admin_password');

    if (error) {
      toast.error('Failed to update password');
      return;
    }

    toast.success('Password updated successfully');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newLocation.name.trim()) {
      toast.error('Location name is required');
      return;
    }

    const { error } = await supabase.from('locations').insert({
      name: newLocation.name.trim(),
      category: newLocation.category,
    });

    if (error) {
      if (error.code === '23505') {
        toast.error('Location already exists');
      } else {
        toast.error('Failed to add location');
      }
      return;
    }

    toast.success('Location added');
    setNewLocation({ name: '', category: 'campus' });
    loadData();
  };

  const handleDeleteLocation = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    const { error } = await supabase
      .from('locations')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to delete location');
      return;
    }

    toast.success('Location deleted');
    loadData();
  };

  const handleToggleLocation = async (id: string, isActive: boolean) => {
    const { error } = await supabase
      .from('locations')
      .update({ is_active: !isActive })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update location');
      return;
    }

    loadData();
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-8 flex items-center justify-center min-h-[50vh]">
        <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const campusLocations = locations.filter(l => l.category === 'campus');
  const townLocations = locations.filter(l => l.category === 'town');

  return (
    <div className="p-4 lg:p-8 max-w-2xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
          <Settings className="w-6 h-6" />
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage password and locations
        </p>
      </div>

      {/* Change Password Section */}
      <section className="bg-card rounded-xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg text-foreground mb-4">
          Change Password
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <Label htmlFor="currentPassword">Current Password</Label>
            <div className="relative mt-1.5">
              <Input
                id="currentPassword"
                type={showPassword ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <div>
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              className="mt-1.5"
              required
            />
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="mt-1.5"
              required
            />
          </div>
          <Button type="submit" variant="cta">
            <Save className="w-4 h-4 mr-2" />
            Update Password
          </Button>
        </form>
      </section>

      {/* Locations Section */}
      <section className="bg-card rounded-xl border border-border p-6">
        <h2 className="font-display font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Manage Locations
        </h2>

        {/* Add Location Form */}
        <form onSubmit={handleAddLocation} className="flex gap-2 mb-6">
          <Input
            placeholder="New location name"
            value={newLocation.name}
            onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
            className="flex-1"
          />
          <Select
            value={newLocation.category}
            onValueChange={(v) => setNewLocation({ ...newLocation, category: v as 'campus' | 'town' })}
          >
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="campus">Campus</SelectItem>
              <SelectItem value="town">Town</SelectItem>
            </SelectContent>
          </Select>
          <Button type="submit" variant="cta" size="icon">
            <Plus className="w-4 h-4" />
          </Button>
        </form>

        {/* Campus Locations */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Campus Locations</h3>
          <div className="space-y-2">
            {campusLocations.map((loc) => (
              <div
                key={loc.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  loc.is_active ? 'bg-background border-border' : 'bg-muted/50 border-muted'
                }`}
              >
                <span className={`text-sm ${loc.is_active ? 'text-foreground' : 'text-muted-foreground line-through'}`}>
                  {loc.name}
                </span>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleLocation(loc.id, loc.is_active)}
                    className="text-xs"
                  >
                    {loc.is_active ? 'Disable' : 'Enable'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteLocation(loc.id, loc.name)}
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Town Locations */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Town Locations</h3>
          <div className="space-y-2">
            {townLocations.map((loc) => (
              <div
                key={loc.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  loc.is_active ? 'bg-background border-border' : 'bg-muted/50 border-muted'
                }`}
              >
                <span className={`text-sm ${loc.is_active ? 'text-foreground' : 'text-muted-foreground line-through'}`}>
                  {loc.name}
                </span>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleLocation(loc.id, loc.is_active)}
                    className="text-xs"
                  >
                    {loc.is_active ? 'Disable' : 'Enable'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteLocation(loc.id, loc.name)}
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminSettings;
