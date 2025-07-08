import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Plus, Search, Edit, Trash2, MapPin, Calendar, Package, Navigation, ChevronDown, ChevronUp, Truck, Eye, MoreVertical, X } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import AddOrderModal from "./modals/AddOrderModal";
import { format } from "date-fns";

export default function OrderList() {
  const [isAddOrderModalOpen, setIsAddOrderModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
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
      
      if (data.status === "delivered") {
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

  const { data: orderStops = [] } = useQuery({
    queryKey: ['/api/orders', expandedOrder, 'stops'],
    queryFn: async () => {
      if (!expandedOrder) return [];
      const res = await apiRequest('GET', `/api/orders/${expandedOrder}/stops`);
      return res.json();
    },
    enabled: !!expandedOrder,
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
      case "pending": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "in_transit": return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      case "delivered": return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "cancelled": return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Calendar className="w-4 h-4" />;
      case "in_transit": return <Truck className="w-4 h-4" />;
      case "delivered": return <Package className="w-4 h-4" />;
      case "cancelled": return <X className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return '-';
    }
  };

  const filteredOrders = orders.filter((order: any) => {
    const matchesSearch = order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.originCity?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.destinationCity?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const toggleExpansion = (orderId: number) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Manage freight orders and track shipments
          </p>
        </div>
        <Button onClick={() => setIsAddOrderModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          New Order
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search orders, customers, or locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_transit">In Transit</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Orders ({filteredOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-200 dark:border-gray-700">
                  <TableHead className="w-12"></TableHead>
                  <TableHead className="font-semibold">Order #</TableHead>
                  <TableHead className="font-semibold">Customer</TableHead>
                  <TableHead className="font-semibold">Route</TableHead>
                  <TableHead className="font-semibold">Equipment</TableHead>
                  <TableHead className="font-semibold">Rate</TableHead>
                  <TableHead className="font-semibold">Pickup Date</TableHead>
                  <TableHead className="font-semibold">Delivery Date</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order: any) => (
                  <Collapsible key={order.id} open={expandedOrder === order.id}>
                    <TableRow className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <TableCell>
                        <CollapsibleTrigger
                          onClick={() => toggleExpansion(order.id)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        >
                          {expandedOrder === order.id ? (
                            <ChevronUp className="w-4 h-4 text-gray-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                          )}
                        </CollapsibleTrigger>
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          {order.orderNumber}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{order.customerName}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-sm">
                            {order.originCity}, {order.originState}
                          </span>
                          <Navigation className="w-4 h-4 text-gray-400 rotate-90" />
                          <span className="text-sm">
                            {order.destinationCity}, {order.destinationState}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {order.equipmentType}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium text-green-600 dark:text-green-400">
                        {formatCurrency(order.rate)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(order.pickupDate)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(order.deliveryDate)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getStatusColor(order.status)} flex items-center gap-1 w-fit`}>
                          {getStatusIcon(order.status)}
                          {order.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditOrder(order)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDeleteOrder(order.id)}
                              className="text-red-600 dark:text-red-400"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                    
                    <CollapsibleContent asChild>
                      <TableRow>
                        <TableCell colSpan={10} className="bg-gray-50 dark:bg-gray-800/50 border-0">
                          <div className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Order Details</h4>
                                <div className="space-y-2 text-sm">
                                  <div><span className="font-medium">Weight:</span> {order.weight || 'N/A'} lbs</div>
                                  <div><span className="font-medium">Commodity:</span> {order.commodity || 'N/A'}</div>
                                  <div><span className="font-medium">Created:</span> {formatDate(order.createdAt)}</div>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Route Stops</h4>
                                <div className="space-y-2">
                                  {orderStops.length > 0 ? (
                                    orderStops.map((stop: any, index: number) => (
                                      <div key={stop.id} className="flex items-center gap-2 text-sm">
                                        <div className={`w-2 h-2 rounded-full ${
                                          stop.type === 'pickup' ? 'bg-green-500' : 'bg-red-500'
                                        }`}></div>
                                        <span className="font-medium">{stop.type === 'pickup' ? 'Pickup' : 'Delivery'}:</span>
                                        <span>{stop.address}</span>
                                        <Badge variant="outline" className={`text-xs ${
                                          stop.status === 'completed' ? 'bg-green-100 text-green-800' : 
                                          stop.status === 'failed' ? 'bg-red-100 text-red-800' : 
                                          'bg-yellow-100 text-yellow-800'
                                        }`}>
                                          {stop.status}
                                        </Badge>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-sm text-gray-500">No route stops defined</p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No orders found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                {searchTerm || statusFilter !== "all" 
                  ? "No orders match your current filters" 
                  : "Get started by creating your first order"}
              </p>
              <Button onClick={() => setIsAddOrderModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Create Order
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Order Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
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
              <Select value={editForm.equipmentType} onValueChange={(value) => setEditForm({...editForm, equipmentType: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dry Van">Dry Van</SelectItem>
                  <SelectItem value="Refrigerated">Refrigerated</SelectItem>
                  <SelectItem value="Flatbed">Flatbed</SelectItem>
                  <SelectItem value="Step Deck">Step Deck</SelectItem>
                  <SelectItem value="Container">Container</SelectItem>
                </SelectContent>
              </Select>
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
                type="number"
                value={editForm.rate}
                onChange={(e) => setEditForm({...editForm, rate: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={editForm.status} onValueChange={(value) => setEditForm({...editForm, status: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_transit">In Transit</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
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
          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="outline" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateOrder} disabled={updateOrderMutation.isPending}>
              {updateOrderMutation.isPending ? "Updating..." : "Update Order"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AddOrderModal open={isAddOrderModalOpen} onOpenChange={setIsAddOrderModalOpen} />
    </div>
  );
}