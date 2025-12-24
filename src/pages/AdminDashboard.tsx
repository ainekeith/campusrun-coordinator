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
import { ServiceRequest, RequestStatus, Rider, PRICING, EarningsEntry } from '@/types';
import { getRequests, updateRequest, getRiders, saveEarning } from '@/lib/storage';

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

  const loadData = () => {
    setRequests(getRequests());
    setRiders(getRiders());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = (id: string, status: RequestStatus) => {
    const request = requests.find(r => r.id === id);
    if (!request) return;

    const updates: Partial<ServiceRequest> = { status };
    
    if (status === 'completed' && request.status !== 'completed') {
      updates.completedAt = new Date().toISOString();
      const price = PRICING[request.serviceType][request.dayNight];
      updates.serviceFee = price;
      
      // Log earning
      const earning: EarningsEntry = {
        id: crypto.randomUUID(),
        requestId: id,
        amount: price,
        description: `${request.serviceType === 'ride' ? 'Ride' : 'Errand'}: ${request.pickupLocation} → ${request.destination}`,
        createdAt: new Date().toISOString(),
      };
      saveEarning(earning);
    }

    updateRequest(id, updates);
    loadData();
  };

  const handleAssignRider = (requestId: string, riderId: string) => {
    updateRequest(requestId, { 
      assignedRiderId: riderId,
      status: 'assigned'
    });
    loadData();
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    updateRequest(id, { adminNotes: notes });
    loadData();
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
                    request.serviceType === 'ride' ? 'bg-primary/10' : 'bg-accent/10'
                  }`}>
                    {request.serviceType === 'ride' ? (
                      <Car className={`w-5 h-5 text-primary`} />
                    ) : (
                      <Package className={`w-5 h-5 text-accent`} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-foreground">{request.fullName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[request.status]}`}>
                        {statusLabels[request.status]}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate mt-0.5">
                      {request.pickupLocation} → {request.destination}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTime(request.createdAt)} · {request.dayNight === 'day' ? '☀️' : '🌙'} {request.timeType === 'scheduled' ? 'Scheduled' : 'Now'}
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
                      <span className="text-foreground">{request.fullName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <a href={`tel:${request.phoneNumber}`} className="text-primary hover:underline">
                        {request.phoneNumber}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground">{request.pickupLocation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground">{request.destination}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground">
                        {request.timeType === 'scheduled' && request.scheduledTime
                          ? new Date(request.scheduledTime).toLocaleString()
                          : 'Now'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Price:</span>
                      <span className="font-semibold text-foreground">
                        ₦{PRICING[request.serviceType][request.dayNight]}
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
                        value={request.assignedRiderId || ''}
                        onValueChange={(v) => handleAssignRider(request.id, v)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select rider" />
                        </SelectTrigger>
                        <SelectContent>
                          {riders.filter(r => r.availability === 'available').map((rider) => (
                            <SelectItem key={rider.id} value={rider.id}>
                              {rider.name}
                            </SelectItem>
                          ))}
                          {riders.filter(r => r.availability === 'available').length === 0 && (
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
                      value={request.adminNotes || ''}
                      onChange={(e) => handleUpdateNotes(request.id, e.target.value)}
                      rows={2}
                    />
                  </div>

                  {/* WhatsApp Button */}
                  <a
                    href={`https://wa.me/${request.phoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hi ${request.fullName}, regarding your CampusRun ${request.serviceType} request...`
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
