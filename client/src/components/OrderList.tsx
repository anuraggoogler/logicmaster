import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, TriangleAlert, Truck, Route, CheckCircle, Edit, Trash2, MapPin, Calendar, Package, Navigation } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import AddOrderModal from "./modals/AddOrderModal";
import PartyPopperAnimation from "@/components/PartyPopperAnimation";

export default function OrderList() {
  const [isAddOrderModalOpen, setIsAddOrderModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showPartyPopper, setShowPartyPopper] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [editForm, setEditForm] = useState({
    customerName: '',
    originCity: '',
    originState: '',
    destinationCity: '',
    destinationState: '',
    equipmentType: '',
    rate: '',
    pickupDate: '',
    deliveryDate: '',
    status: ''
  });

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['/api/orders'],
  });

  const updateOrderMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest('PUT', `/api/orders/${data.id}`, data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      setEditModalOpen(false);
      
      // Show party popper if order was delivered
      if (data.status === "delivered") {
        setShowPartyPopper(true);
        toast({ title: "🎉 Order Delivered!", description: "Congratulations! Order has been successfully delivered." });
      } else {
        toast({ title: "Success", description: "Order updated successfully" });
      }
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest('DELETE', `/api/orders/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({ title: "Success", description: "Order deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleEditOrder = (order: any) => {
    setSelectedOrder(order);
    setEditForm({
      customerName: order.customerName || '',
      originCity: order.originCity || '',
      originState: order.originState || '',
      destinationCity: order.destinationCity || '',
      destinationState: order.destinationState || '',
      equipmentType: order.equipmentType || '',
      rate: order.rate || '',
      pickupDate: order.pickupDate || '',
      deliveryDate: order.deliveryDate || '',
      status: order.status || ''
    });
    setEditModalOpen(true);
  };

  const handleUpdateOrder = () => {
    if (selectedOrder) {
      updateOrderMutation.mutate({ id: selectedOrder.id, ...editForm });
    }
  };

  const handleDeleteOrder = (id: number) => {
    if (window.confirm("Are you sure you want to delete this order?")) {
      deleteOrderMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'needs_truck': return 'bg-red-500';
      case 'dispatched': return 'bg-yellow-500';
      case 'in_transit': return 'bg-blue-500';
      case 'delivered': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'needs_truck': return <TriangleAlert className="h-4 w-4" />;
      case 'dispatched': return <Truck className="h-4 w-4" />;
      case 'in_transit': return <Route className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'needs_truck': return 'Needs Truck';
      case 'dispatched': return 'Dispatched';
      case 'in_transit': return 'In Transit';
      case 'delivered': return 'Delivered';
      default: return status;
    }
  };

  const filteredOrders = orders.filter((order: any) => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.originCity?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.destinationCity?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Hook to get order stops for expanded orders
  const { data: orderStops = [] } = useQuery({
    queryKey: [`/api/orders/${expandedOrder}/stops`],
    enabled: !!expandedOrder,
  });

  const toggleOrderExpansion = (orderId: number) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const OrderStopsDisplay = ({ orderId }: { orderId: number }) => {
    const { data: stops = [] } = useQuery({
      queryKey: [`/api/orders/${orderId}/stops`],
    });

    const pickupStops = stops.filter((stop: any) => stop.stopType === 'pickup');
    const dropoffStops = stops.filter((stop: any) => stop.stopType === 'dropoff');

    if (stops.length === 0) {
      return (
        <div className="text-sm text-gray-500 mt-2">
          No detailed stops available for this order
        </div>
      );
    }

    return (
      <div className="mt-4 space-y-3">
        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Route Details</div>
        
        {/* Pickup Stops */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-300">
            <MapPin className="h-4 w-4" />
            Pickup Locations ({pickupStops.length})
          </div>
          {pickupStops.map((stop: any, index: number) => (
            <div key={stop.id} className="ml-6 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="font-medium">{stop.companyName}</span>
                  <Badge variant="outline" className="text-xs">Stop {stop.stopNumber}</Badge>
                </div>
                <Badge variant={stop.status === 'completed' ? 'default' : 'secondary'}>
                  {stop.status}
                </Badge>
              </div>
              <div className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {stop.address}, {stop.city}, {stop.state} {stop.zipCode}
              </div>
              {stop.scheduledDate && (
                <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                  <Calendar className="h-3 w-3" />
                  {new Date(stop.scheduledDate).toLocaleDateString()}
                </div>
              )}
              {stop.notes && (
                <div className="mt-1 text-xs text-gray-500 italic">
                  {stop.notes}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Route Arrow */}
        <div className="flex justify-center">
          <Navigation className="h-5 w-5 text-gray-400 transform rotate-90" />
        </div>

        {/* Dropoff Stops */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-300">
            <MapPin className="h-4 w-4" />
            Dropoff Locations ({dropoffStops.length})
          </div>
          {dropoffStops.map((stop: any, index: number) => (
            <div key={stop.id} className="ml-6 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="font-medium">{stop.companyName}</span>
                  <Badge variant="outline" className="text-xs">Stop {stop.stopNumber}</Badge>
                </div>
                <Badge variant={stop.status === 'completed' ? 'default' : 'secondary'}>
                  {stop.status}
                </Badge>
              </div>
              <div className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {stop.address}, {stop.city}, {stop.state} {stop.zipCode}
              </div>
              {stop.scheduledDate && (
                <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                  <Calendar className="h-3 w-3" />
                  {new Date(stop.scheduledDate).toLocaleDateString()}
                </div>
              )}
              {stop.notes && (
                <div className="mt-1 text-xs text-gray-500 italic">
                  {stop.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PartyPopperAnimation
        isVisible={showPartyPopper}
        onClose={() => setShowPartyPopper(false)}
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="needs_truck">Needs Truck</SelectItem>
              <SelectItem value="dispatched">Dispatched</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setIsAddOrderModalOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Order
        </Button>
      </div>

      <div className="grid gap-4">
        {filteredOrders.map((order: any) => (
          <Card key={order.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="font-semibold text-lg">{order.orderNumber}</h3>
                    <Badge className={`${getStatusColor(order.status)} text-white`}>
                      <span className="flex items-center gap-1">
                        {getStatusIcon(order.status)}
                        {getStatusLabel(order.status)}
                      </span>
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Customer</div>
                      <div className="font-medium">{order.customerName || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Origin</div>
                      <div className="font-medium">{order.originCity}, {order.originState}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Destination</div>
                      <div className="font-medium">{order.destinationCity}, {order.destinationState}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Rate</div>
                      <div className="font-medium">${order.customerRate || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Pickup Date</div>
                      <div className="font-medium">
                        {order.pickupDate ? new Date(order.pickupDate).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Created</div>
                      <div className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleOrderExpansion(order.id)}
                  >
                    <Route className="h-4 w-4" />
                    {expandedOrder === order.id ? 'Hide' : 'View'} Route
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditOrder(order)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteOrder(order.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {/* Expanded Order Stops */}
              {expandedOrder === order.id && (
                <OrderStopsDisplay orderId={order.id} />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No orders found matching your criteria.
        </div>
      )}

      <AddOrderModal
        open={isAddOrderModalOpen}
        onOpenChange={setIsAddOrderModalOpen}
      />

      {/* Edit Order Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customerName">Customer Name</Label>
                <Input
                  id="customerName"
                  value={editForm.customerName}
                  onChange={(e) => setEditForm({...editForm, customerName: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="equipmentType">Equipment Type</Label>
                <Input
                  id="equipmentType"
                  value={editForm.equipmentType}
                  onChange={(e) => setEditForm({...editForm, equipmentType: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="originCity">Origin City</Label>
                <Input
                  id="originCity"
                  value={editForm.originCity}
                  onChange={(e) => setEditForm({...editForm, originCity: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="originState">Origin State</Label>
                <Input
                  id="originState"
                  value={editForm.originState}
                  onChange={(e) => setEditForm({...editForm, originState: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="destinationCity">Destination City</Label>
                <Input
                  id="destinationCity"
                  value={editForm.destinationCity}
                  onChange={(e) => setEditForm({...editForm, destinationCity: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="destinationState">Destination State</Label>
                <Input
                  id="destinationState"
                  value={editForm.destinationState}
                  onChange={(e) => setEditForm({...editForm, destinationState: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="rate">Rate</Label>
                <Input
                  id="rate"
                  value={editForm.rate}
                  onChange={(e) => setEditForm({...editForm, rate: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={editForm.status} onValueChange={(value) => setEditForm({...editForm, status: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="needs_truck">Needs Truck</SelectItem>
                    <SelectItem value="dispatched">Dispatched</SelectItem>
                    <SelectItem value="in_transit">In Transit</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="pickupDate">Pickup Date</Label>
                <Input
                  id="pickupDate"
                  type="date"
                  value={editForm.pickupDate}
                  onChange={(e) => setEditForm({...editForm, pickupDate: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="deliveryDate">Delivery Date</Label>
                <Input
                  id="deliveryDate"
                  type="date"
                  value={editForm.deliveryDate}
                  onChange={(e) => setEditForm({...editForm, deliveryDate: e.target.value})}
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleUpdateOrder}
                disabled={updateOrderMutation.isPending}
              >
                {updateOrderMutation.isPending ? "Updating..." : "Update Order"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}