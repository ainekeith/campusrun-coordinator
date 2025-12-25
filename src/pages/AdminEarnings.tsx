import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Calendar, RefreshCw } from 'lucide-react';
import { EarningsEntry } from '@/types';
import { supabase } from '@/integrations/supabase/client';

const AdminEarnings = () => {
  const [earnings, setEarnings] = useState<EarningsEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEarnings = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('earnings')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setEarnings(data as EarningsEntry[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadEarnings();
  }, []);

  const totalEarnings = earnings.reduce((sum, e) => sum + Number(e.amount), 0);
  
  const todayEarnings = earnings
    .filter(e => {
      const today = new Date().toDateString();
      return new Date(e.created_at).toDateString() === today;
    })
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-NG', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Earnings
        </h1>
        <p className="text-muted-foreground">
          Track your service fees
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm">Total</span>
          </div>
          <p className="font-display text-2xl font-bold text-foreground">
            ₦{totalEarnings.toLocaleString()}
          </p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">Today</span>
          </div>
          <p className="font-display text-2xl font-bold text-primary">
            ₦{todayEarnings.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Earnings List */}
      <div>
        <h2 className="font-display font-semibold text-lg text-foreground mb-4">
          Recent Transactions
        </h2>
        
        <div className="space-y-2">
          {earnings.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <DollarSign className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No earnings recorded yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Complete requests to see earnings here
              </p>
            </div>
          ) : (
            earnings.map((entry) => (
              <div
                key={entry.id}
                className="bg-card rounded-xl border border-border p-4 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-status-completed/10 flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-status-completed" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{entry.description}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(entry.created_at)}</p>
                </div>
                <span className="font-display font-bold text-status-completed">
                  +₦{Number(entry.amount).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminEarnings;
