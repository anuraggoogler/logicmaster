import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  Plus,
  Search,
  Edit,
  Trash2,
  MapPin,
  Calendar,
  Package,
  Navigation,
  ChevronDown,
  ChevronUp,
  Truck,
  MoreVertical,
  X,
  DollarSign,
  Route,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import AddOrderModal from "./modals/AddOrderModal";
import { format } from "date-fns";

// Component to display route details for mobile view
function MobileRouteDetails({ orderId }: { orderId: number }) {
  const [editingStopId, setEditingStopId] = useState<number | null>(null);
  const [editStopForm, setEditStopForm] = useState({
    companyName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    contactPerson: '',
    contactPhone: '',
    scheduledDate: '',
    status: ''
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: orderStops = [], isLoading } = useQuery({
    queryKey: [`/api/orders/${orderId}/stops`],
    enabled: !!orderId,
  });

  const updateStopMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest('PUT', `/api/order-stops/${data.id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/orders/${orderId}/stops`] });
      setEditingStopId(null);
      toast({ title: "Success", description: "Stop updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleEditStop = (stop: any) => {
    setEditingStopId(stop.id);
    setEditStopForm({
      companyName: stop.companyName || '',
      address: stop.address || '',
      city: stop.city || '',
      state: stop.state || '',
      zipCode: stop.zipCode || '',
      contactPerson: stop.contactPerson || '',
      contactPhone: stop.contactPhone || '',
      scheduledDate: stop.scheduledDate || '',
      status: stop.status || ''
    });
  };

  const handleUpdateStop = (stopId: number) => {
    updateStopMutation.mutate({ id: stopId, ...editStopForm });
  };

  const handleCancelEdit = () => {
    setEditingStopId(null);
    setEditStopForm({
      companyName: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      contactPerson: '',
      contactPhone: '',
      scheduledDate: '',
      status: ''
    });
  };

  if (isLoading) {
    return (
      <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Loading route details...
        </div>
      </div>
    );
  }

  if (!orderStops || orderStops.length === 0) {
    return (
      <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          No route details available
        </div>
      </div>
    );
  }

  const pickups = orderStops.filter((stop: any) => stop.stopType === "pickup");
  const dropoffs = orderStops.filter(
    (stop: any) => stop.stopType === "dropoff",
  );

  return (
    <div className="mt-4 w-full max-w-none p-6 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 route-details-container">
      <div className="flex items-center gap-3 mb-6">
        <Route className="w-5 h-5 text-blue-600" />
        <h4 className="font-bold text-base text-gray-900 dark:text-white">
          Detailed Route Information
        </h4>
        <Badge variant="outline" className="text-sm px-3 py-1">
          {pickups.length + dropoffs.length} stops
        </Badge>
      </div>

      {/* Route Timeline */}
      <div className="space-y-6">
        {/* Pickup Stops */}
        {pickups.length > 0 && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-green-700 dark:text-green-300 flex items-center gap-3 bg-green-50 dark:bg-green-900/20 p-3 rounded-md">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              PICKUP LOCATIONS ({pickups.length})
            </div>
            {pickups.map((stop: any, index: number) => (
              <div key={stop.id} className="relative">
                <div className="flex items-start gap-4 p-5 bg-white dark:bg-gray-800 rounded-lg border border-green-200 dark:border-green-700/50 hover:shadow-md transition-shadow">
                  <div className="flex-shrink-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-white">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    {editingStopId === stop.id ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input
                            placeholder="Company Name"
                            value={editStopForm.companyName}
                            onChange={(e) => setEditStopForm({...editStopForm, companyName: e.target.value})}
                            className="text-sm"
                          />
                          <Select value={editStopForm.status} onValueChange={(value) => setEditStopForm({...editStopForm, status: value})}>
                            <SelectTrigger className="text-sm">
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="failed">Failed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Input
                          placeholder="Address"
                          value={editStopForm.address}
                          onChange={(e) => setEditStopForm({...editStopForm, address: e.target.value})}
                          className="text-sm"
                        />
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <Input
                            placeholder="City"
                            value={editStopForm.city}
                            onChange={(e) => setEditStopForm({...editStopForm, city: e.target.value})}
                            className="text-sm"
                          />
                          <Input
                            placeholder="State"
                            value={editStopForm.state}
                            onChange={(e) => setEditStopForm({...editStopForm, state: e.target.value})}
                            className="text-sm"
                          />
                          <Input
                            placeholder="Zip Code"
                            value={editStopForm.zipCode}
                            onChange={(e) => setEditStopForm({...editStopForm, zipCode: e.target.value})}
                            className="text-sm"
                          />
                          <Input
                            type="date"
                            value={editStopForm.scheduledDate}
                            onChange={(e) => setEditStopForm({...editStopForm, scheduledDate: e.target.value})}
                            className="text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input
                            placeholder="Contact Person"
                            value={editStopForm.contactPerson}
                            onChange={(e) => setEditStopForm({...editStopForm, contactPerson: e.target.value})}
                            className="text-sm"
                          />
                          <Input
                            placeholder="Contact Phone"
                            value={editStopForm.contactPhone}
                            onChange={(e) => setEditStopForm({...editStopForm, contactPhone: e.target.value})}
                            className="text-sm"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleUpdateStop(stop.id)}
                            disabled={updateStopMutation.isPending}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelEdit}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between mb-3 gap-3">
                          <div className="flex-1 min-w-0">
                            <h5 className="font-medium text-base text-gray-900 dark:text-white leading-tight">
                              {stop.companyName}
                            </h5>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={`text-xs flex-shrink-0 ${
                                stop.status === "completed"
                                  ? "bg-green-50 text-green-700 border-green-300"
                                  : stop.status === "pending"
                                    ? "bg-yellow-50 text-yellow-700 border-yellow-300"
                                    : "bg-red-50 text-red-700 border-red-300"
                              }`}
                            >
                              {stop.status}
                            </Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditStop(stop)}
                              className="h-6 w-6 p-0 hover:bg-green-100 dark:hover:bg-green-900/20"
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mb-3 flex items-start gap-2">
                          <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed">
                            {stop.address}, {stop.city}, {stop.state} {stop.zipCode}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-500 flex flex-wrap items-center gap-4">
                          <span className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 flex-shrink-0" />
                            {format(new Date(stop.scheduledDate), "MMM dd, yyyy")}
                          </span>
                          {stop.contactPerson && (
                            <span className="flex-shrink-0">Contact: {stop.contactPerson}</span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
                {index < pickups.length - 1 && (
                  <div className="ml-4 w-px h-4 bg-green-300 dark:bg-green-600"></div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Route Connector */}
        {pickups.length > 0 && dropoffs.length > 0 && (
          <div className="flex items-center justify-center py-4">
            <div className="flex items-center gap-3 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-full border border-blue-200 dark:border-blue-700/50">
              <Navigation className="w-5 h-5 text-blue-600 rotate-90" />
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                IN TRANSIT
              </span>
            </div>
          </div>
        )}

        {/* Dropoff Stops */}
        {dropoffs.length > 0 && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-red-700 dark:text-red-300 flex items-center gap-3 bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              DROPOFF LOCATIONS ({dropoffs.length})
            </div>
            {dropoffs.map((stop: any, index: number) => (
              <div key={stop.id} className="relative">
                <div className="flex items-start gap-4 p-5 bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-700/50 hover:shadow-md transition-shadow">
                  <div className="flex-shrink-0 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-white">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    {editingStopId === stop.id ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input
                            placeholder="Company Name"
                            value={editStopForm.companyName}
                            onChange={(e) => setEditStopForm({...editStopForm, companyName: e.target.value})}
                            className="text-sm"
                          />
                          <Select value={editStopForm.status} onValueChange={(value) => setEditStopForm({...editStopForm, status: value})}>
                            <SelectTrigger className="text-sm">
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="failed">Failed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Input
                          placeholder="Address"
                          value={editStopForm.address}
                          onChange={(e) => setEditStopForm({...editStopForm, address: e.target.value})}
                          className="text-sm"
                        />
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <Input
                            placeholder="City"
                            value={editStopForm.city}
                            onChange={(e) => setEditStopForm({...editStopForm, city: e.target.value})}
                            className="text-sm"
                          />
                          <Input
                            placeholder="State"
                            value={editStopForm.state}
                            onChange={(e) => setEditStopForm({...editStopForm, state: e.target.value})}
                            className="text-sm"
                          />
                          <Input
                            placeholder="Zip Code"
                            value={editStopForm.zipCode}
                            onChange={(e) => setEditStopForm({...editStopForm, zipCode: e.target.value})}
                            className="text-sm"
                          />
                          <Input
                            type="date"
                            value={editStopForm.scheduledDate}
                            onChange={(e) => setEditStopForm({...editStopForm, scheduledDate: e.target.value})}
                            className="text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input
                            placeholder="Contact Person"
                            value={editStopForm.contactPerson}
                            onChange={(e) => setEditStopForm({...editStopForm, contactPerson: e.target.value})}
                            className="text-sm"
                          />
                          <Input
                            placeholder="Contact Phone"
                            value={editStopForm.contactPhone}
                            onChange={(e) => setEditStopForm({...editStopForm, contactPhone: e.target.value})}
                            className="text-sm"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleUpdateStop(stop.id)}
                            disabled={updateStopMutation.isPending}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelEdit}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between mb-3 gap-3">
                          <div className="flex-1 min-w-0">
                            <h5 className="font-medium text-base text-gray-900 dark:text-white leading-tight">
                              {stop.companyName}
                            </h5>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={`text-xs flex-shrink-0 ${
                                stop.status === "completed"
                                  ? "bg-green-50 text-green-700 border-green-300"
                                  : stop.status === "pending"
                                    ? "bg-yellow-50 text-yellow-700 border-yellow-300"
                                    : "bg-red-50 text-red-700 border-red-300"
                              }`}
                            >
                              {stop.status}
                            </Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditStop(stop)}
                              className="h-6 w-6 p-0 hover:bg-red-100 dark:hover:bg-red-900/20"
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mb-3 flex items-start gap-2">
                          <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed">
                            {stop.address}, {stop.city}, {stop.state} {stop.zipCode}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-500 flex flex-wrap items-center gap-4">
                          <span className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 flex-shrink-0" />
                            {format(new Date(stop.scheduledDate), "MMM dd, yyyy")}
                          </span>
                          {stop.contactPerson && (
                            <span className="flex-shrink-0">Contact: {stop.contactPerson}</span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
                {index < dropoffs.length - 1 && (
                  <div className="ml-4 w-px h-4 bg-red-300 dark:bg-red-600"></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrderList() {
  const [isAddOrderModalOpen, setIsAddOrderModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [sortField, setSortField] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [editForm, setEditForm] = useState({
    customerName: "",
    purchaseOrder: "",
    shipperCity: "",
    shipperState: "",
    consigneeCity: "",
    consigneeState: "",
    equipmentType: "",
    rate: "",
    pickupDate: "",
    deliveryDate: "",
    status: "",
  });

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["/api/orders"],
  });

  const updateOrderMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("PUT", `/api/orders/${data.id}`, data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      setEditModalOpen(false);

      if (data.status === "delivered") {
        toast({
          title: "Order Delivered!",
          description: "Order has been successfully delivered.",
        });
      } else {
        toast({ title: "Success", description: "Order updated successfully" });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/orders/${id}`);
      if (res.status === 204) {
        return { success: true };
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Success", description: "Order deleted successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const { data: orderStops = [] } = useQuery({
    queryKey: ["/api/orders", expandedOrder, "stops"],
    queryFn: async () => {
      if (!expandedOrder) return [];
      const res = await apiRequest("GET", `/api/orders/${expandedOrder}/stops`);
      return res.json();
    },
    enabled: !!expandedOrder,
  });

  const handleEditOrder = (order: any) => {
    setSelectedOrder(order);
    setEditForm({
      customerName: order.customerName || "",
      purchaseOrder: order.purchaseOrder || "",
      shipperCity: order.shipperCity || order.originCity || "",
      shipperState: order.shipperState || order.originState || "",
      consigneeCity: order.consigneeCity || order.destinationCity || "",
      consigneeState: order.consigneeState || order.destinationState || "",
      equipmentType: order.equipmentType || "",
      rate: order.rate?.toString() || "",
      pickupDate: order.pickupDate || "",
      deliveryDate: order.deliveryDate || "",
      status: order.status || "",
    });
    setEditModalOpen(true);
  };

  const validateEditForm = () => {
    const errors: Record<string, string> = {};

    // Required field validation
    if (!editForm.customerName?.trim()) {
      errors.customerName = "Customer name is required";
    }

    if (!editForm.shipperCity?.trim()) {
      errors.shipperCity = "Shipper city is required";
    }

    if (!editForm.shipperState?.trim()) {
      errors.shipperState = "Shipper state is required";
    }

    if (!editForm.consigneeCity?.trim()) {
      errors.consigneeCity = "Consignee city is required";
    }

    if (!editForm.consigneeState?.trim()) {
      errors.consigneeState = "Consignee state is required";
    }

    if (!editForm.equipmentType?.trim()) {
      errors.equipmentType = "Equipment type is required";
    }

    if (!editForm.rate || parseFloat(editForm.rate) <= 0) {
      errors.rate = "Rate must be greater than 0";
    }

    if (!editForm.pickupDate) {
      errors.pickupDate = "Pickup date is required";
    }

    if (!editForm.deliveryDate) {
      errors.deliveryDate = "Delivery date is required";
    }

    // Date validation
    if (editForm.pickupDate && editForm.deliveryDate) {
      const pickupDate = new Date(editForm.pickupDate);
      const deliveryDate = new Date(editForm.deliveryDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (pickupDate < today) {
        errors.pickupDate = "Pickup date cannot be in the past";
      }

      if (deliveryDate <= pickupDate) {
        errors.deliveryDate = "Delivery date must be after pickup date";
      }
    }

    return errors;
  };

  const handleUpdateOrder = () => {
    if (!selectedOrder) return;

    const validationErrors = validateEditForm();
    if (Object.keys(validationErrors).length > 0) {
      // Show first error
      const firstError = Object.values(validationErrors)[0];
      toast({
        title: "Validation Error",
        description: firstError,
        variant: "destructive",
      });
      return;
    }

    updateOrderMutation.mutate({
      id: selectedOrder.id,
      ...editForm,
      rate: parseFloat(editForm.rate) || 0,
    });
  };

  const handleDeleteOrder = (id: number) => {
    if (window.confirm("Are you sure you want to delete this order?")) {
      deleteOrderMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800";
      case "in_transit":
        return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800";
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Calendar className="w-3 h-3" />;
      case "in_transit":
        return <Truck className="w-3 h-3" />;
      case "delivered":
        return <Package className="w-3 h-3" />;
      case "cancelled":
        return <X className="w-3 h-3" />;
      default:
        return <Calendar className="w-3 h-3" />;
    }
  };

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return "$0.00";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(numAmount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch {
      return "-";
    }
  };

  // Group stops by pickup/delivery pairs
  const groupOrderStops = (stops: any[]) => {
    const pickups = stops.filter((stop) => stop.stopType === "pickup");
    const deliveries = stops.filter((stop) => stop.stopType === "dropoff");

    const pairs = [];
    const maxPairs = Math.max(pickups.length, deliveries.length);

    for (let i = 0; i < maxPairs; i++) {
      pairs.push({
        pickup: pickups[i] || null,
        delivery: deliveries[i] || null,
      });
    }

    return pairs;
  };

  const filteredOrders = orders.filter((order: any) => {
    const matchesSearch =
      order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.purchaseOrder?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shipperCity?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.consigneeCity?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.originCity?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.destinationCity?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  }).sort((a: any, b: any) => {
    if (!sortField) return 0;
    
    let aValue = a[sortField];
    let bValue = b[sortField];
    
    // Handle special cases for sorting
    if (sortField === "rate") {
      aValue = parseFloat(aValue) || 0;
      bValue = parseFloat(bValue) || 0;
    } else if (sortField === "pickupDate" || sortField === "deliveryDate" || sortField === "createdAt") {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    } else {
      aValue = String(aValue || "").toLowerCase();
      bValue = String(bValue || "").toLowerCase();
    }
    
    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    } else {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    }
  });

  const toggleExpansion = (orderId: number) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="w-3 h-3 text-blue-600" />
    ) : (
      <ArrowDown className="w-3 h-3 text-blue-600" />
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div
          className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
          role="status"
        ></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Orders
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Manage freight orders and track shipments
              </p>
            </div>
            <Button
              onClick={() => setIsAddOrderModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Order
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6">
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
              <Select value={sortField} onValueChange={(value) => {
                setSortField(value);
                setSortDirection("asc");
              }}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Sort by..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No sorting</SelectItem>
                  <SelectItem value="orderNumber">Order #</SelectItem>
                  <SelectItem value="purchaseOrder">PO #</SelectItem>
                  <SelectItem value="customerName">Customer</SelectItem>
                  <SelectItem value="equipmentType">Equipment</SelectItem>
                  <SelectItem value="rate">Rate</SelectItem>
                  <SelectItem value="pickupDate">Pickup Date</SelectItem>
                  <SelectItem value="deliveryDate">Delivery Date</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>
              {sortField && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSortDirection(sortDirection === "asc" ? "desc" : "asc")}
                  className="w-full sm:w-auto"
                >
                  {sortDirection === "asc" ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                  <span className="ml-2 hidden sm:inline">
                    {sortDirection === "asc" ? "Ascending" : "Descending"}
                  </span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Orders Content */}
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No orders found
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  {searchTerm || statusFilter !== "all"
                    ? "No orders match your current filters"
                    : "Get started by creating your first order"}
                </p>
                <Button
                  onClick={() => setIsAddOrderModalOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Order
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block lg:hidden space-y-4">
              {filteredOrders.map((order: any) => (
                <Card
                  key={order.id}
                  className="mobile-order-card overflow-hidden border-l-4 border-l-blue-500 float-animation"
                >
                  <CardHeader className="pb-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-3 h-3 rounded-full animate-pulse ${
                            getStatusColor(order.status).includes("bg-green")
                              ? "bg-green-400"
                              : getStatusColor(order.status).includes("bg-blue")
                                ? "bg-blue-400"
                                : getStatusColor(order.status).includes(
                                      "bg-yellow",
                                    )
                                  ? "bg-yellow-400"
                                  : "bg-gray-400"
                          }`}
                        ></div>
                        <div>
                          <CardTitle className="text-sm font-bold text-gray-900 dark:text-white">
                            {order.orderNumber || "N/A"}
                          </CardTitle>
                          <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                            {order.customerName || "Unknown Customer"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          className={`${getStatusColor(order.status)} inline-flex items-center gap-1 status-indicator`}
                        >
                          {getStatusIcon(order.status)}
                          {order.status?.replace("_", " ").toUpperCase() ||
                            "UNKNOWN"}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-800"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleEditOrder(order)}
                            >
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
                      </div>
                    </div>
                    {order.purchaseOrder && (
                      <div className="mt-2 px-2 py-1 bg-blue-100 dark:bg-blue-800 rounded-md text-xs text-blue-800 dark:text-blue-200 font-medium">
                        PO: {order.purchaseOrder}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-4">
                      {/* Route Summary */}
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                        <div className="flex items-center space-x-3 text-sm">
                          <div className="flex items-center space-x-2 flex-1 min-w-0">
                            <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                            <span className="font-medium text-gray-900 dark:text-white truncate">
                              {order.shipperCity ||
                                order.originCity ||
                                "Unknown"}
                              ,{" "}
                              {order.shipperState ||
                                order.originState ||
                                "Unknown"}
                            </span>
                          </div>
                          <Navigation className="w-4 h-4 text-gray-400 animate-pulse flex-shrink-0" />
                          <div className="flex items-center space-x-2 flex-1 min-w-0">
                            <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
                            <span className="font-medium text-gray-900 dark:text-white truncate">
                              {order.consigneeCity ||
                                order.destinationCity ||
                                "Unknown"}
                              ,{" "}
                              {order.consigneeState ||
                                order.destinationState ||
                                "Unknown"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Key Information */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                          <div className="flex items-center space-x-2">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-bold text-green-600 dark:text-green-400">
                              {formatCurrency(order.rate || 0)}
                            </span>
                          </div>
                          <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                            Rate
                          </div>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                          <div className="flex items-center space-x-2">
                            <Truck className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                              {order.equipmentType || "N/A"}
                            </span>
                          </div>
                          <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                            Equipment
                          </div>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                            Pickup Date
                          </div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {formatDate(order.pickupDate)}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                            Delivery Date
                          </div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {formatDate(order.deliveryDate)}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9 text-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          onClick={() => handleEditOrder(order)}
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9 text-xs hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                          onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                        >
                          <Route className="w-3 h-3 mr-1" />
                          {expandedOrderId === order.id ? "Hide" : "Route"}
                          {expandedOrderId === order.id ? (
                            <ChevronUp className="w-3 h-3 ml-1" />
                          ) : (
                            <ChevronDown className="w-3 h-3 ml-1" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9 text-xs hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                          onClick={() => {
                            toast({
                              title: "Track Progress",
                              description: `Tracking order ${order.orderNumber}`,
                              variant: "default",
                            });
                          }}
                        >
                          <Truck className="w-3 h-3 mr-1" />
                          Trackk
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                  
                  {/* Route Details Section */}
                  {expandedOrderId === order.id && (
                    <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                      <MobileRouteDetails orderId={order.id} />
                    </div>
                  )}
                </Card>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <CardTitle className="text-lg">
                      Orders ({filteredOrders.length})
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                        <tr>
                          <th className="w-12 px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"></th>
                          <th 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => handleSort("orderNumber")}
                          >
                            <div className="flex items-center gap-2">
                              Order #
                              {getSortIcon("orderNumber")}
                            </div>
                          </th>
                          <th 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => handleSort("purchaseOrder")}
                          >
                            <div className="flex items-center gap-2">
                              PO #
                              {getSortIcon("purchaseOrder")}
                            </div>
                          </th>
                          <th 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => handleSort("customerName")}
                          >
                            <div className="flex items-center gap-2">
                              Customer
                              {getSortIcon("customerName")}
                            </div>
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Route
                          </th>
                          <th 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => handleSort("equipmentType")}
                          >
                            <div className="flex items-center gap-2">
                              Equipment
                              {getSortIcon("equipmentType")}
                            </div>
                          </th>
                          <th 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => handleSort("rate")}
                          >
                            <div className="flex items-center gap-2">
                              Rate
                              {getSortIcon("rate")}
                            </div>
                          </th>
                          <th 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => handleSort("pickupDate")}
                          >
                            <div className="flex items-center gap-2">
                              Pickup
                              {getSortIcon("pickupDate")}
                            </div>
                          </th>
                          <th 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => handleSort("deliveryDate")}
                          >
                            <div className="flex items-center gap-2">
                              Delivery
                              {getSortIcon("deliveryDate")}
                            </div>
                          </th>
                          <th 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => handleSort("status")}
                          >
                            <div className="flex items-center gap-2">
                              Status
                              {getSortIcon("status")}
                            </div>
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                        {filteredOrders.map((order: any) => (
                          <Collapsible
                            key={order.id}
                            open={expandedOrder === order.id}
                          >
                            <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <CollapsibleTrigger
                                  onClick={() => toggleExpansion(order.id)}
                                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                                >
                                  {expandedOrder === order.id ? (
                                    <ChevronUp className="w-4 h-4 text-gray-500" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-gray-500" />
                                  )}
                                </CollapsibleTrigger>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {order.orderNumber || "N/A"}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                  {order.purchaseOrder || "N/A"}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="text-sm text-gray-900 dark:text-white">
                                  {order.customerName || "Unknown Customer"}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                  <MapPin className="w-4 h-4 flex-shrink-0" />
                                  <span className="truncate">
                                    {order.shipperCity ||
                                      order.originCity ||
                                      "Unknown"}
                                    ,{" "}
                                    {order.shipperState ||
                                      order.originState ||
                                      "Unknown"}
                                  </span>
                                  <Navigation className="w-4 h-4 flex-shrink-0 rotate-90" />
                                  <span className="truncate">
                                    {order.consigneeCity ||
                                      order.destinationCity ||
                                      "Unknown"}
                                    ,{" "}
                                    {order.consigneeState ||
                                      order.destinationState ||
                                      "Unknown"}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <Badge variant="outline" className="text-xs">
                                  {order.equipmentType || "N/A"}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                                  {formatCurrency(order.rate || 0)}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                  {formatDate(order.pickupDate)}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                  {formatDate(order.deliveryDate)}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <Badge
                                  className={`${getStatusColor(order.status)} inline-flex items-center gap-1`}
                                >
                                  {getStatusIcon(order.status)}
                                  <span className="text-xs">
                                    {order.status
                                      ?.replace("_", " ")
                                      .toUpperCase() || "UNKNOWN"}
                                  </span>
                                </Badge>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                    >
                                      <MoreVertical className="w-4 h-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                      onClick={() => handleEditOrder(order)}
                                    >
                                      <Edit className="w-4 h-4 mr-2" />
                                      Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleDeleteOrder(order.id)
                                      }
                                      className="text-red-600 dark:text-red-400"
                                    >
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                            </tr>

                            <CollapsibleContent asChild>
                              <tr>
                                <td
                                  colSpan={11}
                                  className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700"
                                >
                                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div>
                                      <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">
                                        Order Details
                                      </h4>
                                      <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                          <span className="text-gray-600 dark:text-gray-400">
                                            Weight:
                                          </span>
                                          <span className="font-medium text-gray-900 dark:text-white">
                                            {order.weight || "N/A"} lbs
                                          </span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-gray-600 dark:text-gray-400">
                                            Commodity:
                                          </span>
                                          <span className="font-medium text-gray-900 dark:text-white">
                                            {order.commodity || "N/A"}
                                          </span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-gray-600 dark:text-gray-400">
                                            Created:
                                          </span>
                                          <span className="font-medium text-gray-900 dark:text-white">
                                            {formatDate(order.createdAt)}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                    <div>
                                      <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">
                                        Pickup/Delivery Pairs
                                      </h4>
                                      <div className="space-y-3">
                                        {groupOrderStops(orderStops).length >
                                        0 ? (
                                          groupOrderStops(orderStops).map(
                                            (pair, index) => (
                                              <div
                                                key={index}
                                                className="border border-gray-200 dark:border-gray-700 rounded-lg p-3"
                                              >
                                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                                  Pair {index + 1}
                                                </div>
                                                <div className="space-y-2">
                                                  <div className="flex items-center gap-2 text-sm">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                                                    <span className="font-medium text-gray-900 dark:text-white">
                                                      Pickup:
                                                    </span>
                                                    <span className="text-gray-600 dark:text-gray-400 truncate">
                                                      {pair.pickup
                                                        ? `${pair.pickup.address}, ${pair.pickup.city}, ${pair.pickup.state}`
                                                        : "Not assigned"}
                                                    </span>
                                                    {pair.pickup && (
                                                      <Badge
                                                        variant="outline"
                                                        className={`text-xs ml-auto flex-shrink-0 ${
                                                          pair.pickup.status ===
                                                          "completed"
                                                            ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                                                            : pair.pickup
                                                                  .status ===
                                                                "failed"
                                                              ? "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                                                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                                                        }`}
                                                      >
                                                        {pair.pickup.status}
                                                      </Badge>
                                                    )}
                                                  </div>
                                                  <div className="flex items-center gap-2 text-sm">
                                                    <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
                                                    <span className="font-medium text-gray-900 dark:text-white">
                                                      Delivery:
                                                    </span>
                                                    <span className="text-gray-600 dark:text-gray-400 truncate">
                                                      {pair.delivery
                                                        ? `${pair.delivery.address}, ${pair.delivery.city}, ${pair.delivery.state}`
                                                        : "Not assigned"}
                                                    </span>
                                                    {pair.delivery && (
                                                      <Badge
                                                        variant="outline"
                                                        className={`text-xs ml-auto flex-shrink-0 ${
                                                          pair.delivery
                                                            .status ===
                                                          "completed"
                                                            ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                                                            : pair.delivery
                                                                  .status ===
                                                                "failed"
                                                              ? "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                                                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                                                        }`}
                                                      >
                                                        {pair.delivery.status}
                                                      </Badge>
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                            ),
                                          )
                                        ) : (
                                          <p className="text-sm text-gray-500 dark:text-gray-400">
                                            No pickup/delivery pairs defined
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            </CollapsibleContent>
                          </Collapsible>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>

      {/* Edit Order Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customerName">Customer Name</Label>
              <Input
                id="customerName"
                value={editForm.customerName}
                onChange={(e) =>
                  setEditForm({ ...editForm, customerName: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="purchaseOrder">Purchase Order</Label>
              <Input
                id="purchaseOrder"
                value={editForm.purchaseOrder}
                onChange={(e) =>
                  setEditForm({ ...editForm, purchaseOrder: e.target.value })
                }
                className="mt-1"
                placeholder="Enter purchase order number"
              />
            </div>
            <div>
              <Label htmlFor="equipmentType">Equipment Type</Label>
              <Select
                value={editForm.equipmentType}
                onValueChange={(value) =>
                  setEditForm({ ...editForm, equipmentType: value })
                }
              >
                <SelectTrigger className="mt-1">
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
              <Label htmlFor="shipperCity">Shipper City</Label>
              <Input
                id="shipperCity"
                value={editForm.shipperCity}
                onChange={(e) =>
                  setEditForm({ ...editForm, shipperCity: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="shipperState">Shipper State</Label>
              <Input
                id="shipperState"
                value={editForm.shipperState}
                onChange={(e) =>
                  setEditForm({ ...editForm, shipperState: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="consigneeCity">Consignee City</Label>
              <Input
                id="consigneeCity"
                value={editForm.consigneeCity}
                onChange={(e) =>
                  setEditForm({ ...editForm, consigneeCity: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="consigneeState">Consignee State</Label>
              <Input
                id="consigneeState"
                value={editForm.consigneeState}
                onChange={(e) =>
                  setEditForm({ ...editForm, consigneeState: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="rate">Rate ($)</Label>
              <Input
                id="rate"
                type="number"
                step="0.01"
                min="0"
                value={editForm.rate}
                onChange={(e) =>
                  setEditForm({ ...editForm, rate: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={editForm.status}
                onValueChange={(value) =>
                  setEditForm({ ...editForm, status: value })
                }
              >
                <SelectTrigger className="mt-1">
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
                onChange={(e) =>
                  setEditForm({ ...editForm, pickupDate: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="deliveryDate">Delivery Date</Label>
              <Input
                id="deliveryDate"
                type="date"
                value={editForm.deliveryDate}
                onChange={(e) =>
                  setEditForm({ ...editForm, deliveryDate: e.target.value })
                }
                className="mt-1"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row justify-end gap-2 mt-6">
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
        </DialogContent>
      </Dialog>

      <AddOrderModal
        open={isAddOrderModalOpen}
        onOpenChange={setIsAddOrderModalOpen}
      />
    </div>
  );
}
