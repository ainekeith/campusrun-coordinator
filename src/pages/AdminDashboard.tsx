import { useState, useEffect } from 'react';
import { Car, Package, Clock, MapPin, Phone, User, MessageSquare, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ServiceRequest, RequestStatus, Rider, PRICING } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const statusColors: Record<RequestStatus, string> = {
  new: 'bg-status-new/10 text-status-new border-status-new/30',
  confirmed: 'bg-status-confirmed/10 text-status-confirmed border-status-confirmed/30',
  assigned: 'bg-status-assigned/10 text-status-assigned border-status-assigned/30',
  completed: 'bg-status-completed/10 text-status-completed border-status-completed/30',
  cancelled: 'bg-status-cancelled/10 text-status-cancelled border-status-cancelled/30',
};

const statusLabels: Record<RequestStatus, string> = {
  new: 'New',
  confirmed: 'Confirmed',
  assigned: 'Assigned',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const AdminDashboard = () => {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<RequestStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    
    const [requestsRes, ridersRes] = await Promise.all([
      supabase.from('service_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('riders').select('*').order('created_at', { ascending: false })
    ]);

    if (requestsRes.data) {
      setRequests(requestsRes.data as ServiceRequest[]);
    }
    if (ridersRes.data) {
      setRiders(ridersRes.data as Rider[]);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id: string, status: RequestStatus) => {
    const request = requests.find(r => r.id === id);
    if (!request) return;

    const { error } = await supabase
      .from('service_requests')
      .update({ status })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update status');
      return;
    }
    
    // If completed, log earnings
    if (status === 'completed' && request.status !== 'completed') {
      const price = PRICING[request.service_type][request.period];
      await supabase.from('earnings').insert({
        request_id: id,
        amount: price,
        description: `${request.service_type === 'passenger' ? 'Ride' : 'Errand'}: ${request.pickup_location} → ${request.destination}`,
      });
    }

    toast.success('Status updated');
    loadData();
  };

  const handleAssignRider = async (requestId: string, riderId: string) => {
    const { error } = await supabase
      .from('service_requests')
      .update({ 
        assigned_rider_id: riderId,
        status: 'assigned' as RequestStatus
      })
      .eq('id', requestId);

    if (error) {
      toast.error('Failed to assign rider');
      return;
    }

    toast.success('Rider assigned');
    loadData();
  };

  const handleUpdateNotes = async (id: string, notes: string) => {
    await supabase
      .from('service_requests')
      .update({ admin_notes: notes })
      .eq('id', id);
  };

  const filteredRequests = requests.filter(r => 
    filterStatus === 'all' || r.status === filterStatus
  );

  const formatTime = (isoString: string) => {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Requests
          </h1>
          <p className="text-muted-foreground">
            {requests.length} total, {requests.filter(r => r.status === 'new').length} new
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as RequestStatus | 'all')}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={loadData}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Request List */}
      <div className="space-y-3">
        {filteredRequests.length === 0 ? (
          <div className="bg-card rounded-xl border border-border p-8 text-center">
            <p className="text-muted-foreground">No requests found</p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <div
              key={request.id}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              {/* Summary Row */}
              <div
                className="p-4 cursor-pointer hover:bg-secondary/30 transition-colors"
                onClick={() => setExpandedId(expandedId === request.id ? null : request.id)}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    request.service_type === 'passenger' ? 'bg-primary/10' : 'bg-accent/10'
                  }`}>
                    {request.service_type === 'passenger' ? (
                      <Car className={`w-5 h-5 text-primary`} />
                    ) : (
                      <Package className={`w-5 h-5 text-accent`} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-foreground">{request.full_name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[request.status]}`}>
                        {statusLabels[request.status]}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate mt-0.5">
                      {request.pickup_location} → {request.destination}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTime(request.created_at)} · {request.period === 'day' ? '☀️' : '🌙'} {request.time_type === 'scheduled' ? 'Scheduled' : 'Now'}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    {expandedId === request.id ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedId === request.id && (
                <div className="border-t border-border p-4 bg-secondary/20 space-y-4 animate-fade-in">
                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground">{request.full_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <a href={`tel:${request.phone_number}`} className="text-primary hover:underline">
                        {request.phone_number}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground">{request.pickup_location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground">{request.destination}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground">
                        {request.time_type === 'scheduled' && request.scheduled_time
                          ? new Date(request.scheduled_time).toLocaleString()
                          : 'Now'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Price:</span>
                      <span className="font-semibold text-foreground">
                        ₦{PRICING[request.service_type][request.period]}
                      </span>
                    </div>
                  </div>

                  {/* Notes */}
                  {request.notes && (
                    <div className="bg-card rounded-lg p-3 border border-border">
                      <p className="text-xs text-muted-foreground mb-1">Customer Notes</p>
                      <p className="text-sm text-foreground">{request.notes}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block">Status</label>
                      <Select
                        value={request.status}
                        onValueChange={(v) => handleStatusChange(request.id, v as RequestStatus)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="assigned">Assigned</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block">Assign Rider</label>
                      <Select
                        value={request.assigned_rider_id || ''}
                        onValueChange={(v) => handleAssignRider(request.id, v)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select rider" />
                        </SelectTrigger>
                        <SelectContent>
                          {riders.filter(r => r.status === 'available').map((rider) => (
                            <SelectItem key={rider.id} value={rider.id}>
                              {rider.name}
                            </SelectItem>
                          ))}
                          {riders.filter(r => r.status === 'available').length === 0 && (
                            <SelectItem value="" disabled>No available riders</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Admin Notes */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      Internal Notes
                    </label>
                    <Textarea
                      placeholder="Add internal notes..."
                      value={request.admin_notes || ''}
                      onChange={(e) => handleUpdateNotes(request.id, e.target.value)}
                      rows={2}
                    />
                  </div>

                  {/* WhatsApp Button */}
                  <a
                    href={`https://wa.me/${request.phone_number.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hi ${request.full_name}, regarding your CampusRun ${request.service_type} request...`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="cta" className="w-full">
                      Contact on WhatsApp
                    </Button>
                  </a>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
