import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, X, MapPin, Calendar, Package, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertOrderSchema, insertOrderStopSchema, type InsertOrder, type InsertOrderStop } from "@shared/schema";

interface AddOrderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface OrderStop {
  id?: number;
  stopType: "pickup" | "dropoff";
  stopNumber: number;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  scheduledDate: string;
  notes: string;
}

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", 
  "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", 
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", 
  "VA", "WA", "WV", "WI", "WY"
];

export default function AddOrderModal({ open, onOpenChange }: AddOrderModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [orderStops, setOrderStops] = useState<OrderStop[]>([
    {
      stopType: "pickup",
      stopNumber: 1,
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      scheduledDate: "",
      notes: ""
    },
    {
      stopType: "dropoff",
      stopNumber: 2,
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      scheduledDate: "",
      notes: ""
    }
  ]);

  const { data: customers } = useQuery({
    queryKey: ['/api/customers'],
  });

  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: {
      orderNumber: `ORD-${Date.now()}`,
      purchaseOrder: "",
      customerId: null,
      leadId: null,
      originCompany: "",
      originAddress: "",
      originCity: "",
      originState: "",
      originZipCode: "",
      destinationCompany: "",
      destinationAddress: "",
      destinationCity: "",
      destinationState: "",
      destinationZipCode: "",
      pickupDate: "",
      deliveryDate: "",
      equipmentType: "",
      weight: "",
      commodity: "",
      customerRate: "",
      status: "needs_truck",
      specialInstructions: "",
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: InsertOrder) => {
      // Create the order first
      const orderResponse = await apiRequest("POST", "/api/orders", data);
      const orderResult = await orderResponse.json();
      
      // Create order stops
      for (const stop of orderStops) {
        const stopData: InsertOrderStop = {
          orderId: orderResult.id,
          stopType: stop.stopType,
          stopNumber: stop.stopNumber,
          companyName: stop.companyName,
          contactPerson: stop.contactPerson,
          phone: stop.phone,
          email: stop.email,
          address: stop.address,
          city: stop.city,
          state: stop.state,
          zipCode: stop.zipCode,
          scheduledDate: stop.scheduledDate || null,
          notes: stop.notes,
          status: "pending"
        };
        
        await apiRequest("POST", `/api/orders/${orderResult.id}/stops`, stopData);
      }
      
      return orderResult;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Success",
        description: "Order with multiple stops created successfully",
      });
      form.reset();
      setOrderStops([
        {
          stopType: "pickup",
          stopNumber: 1,
          companyName: "",
          contactPerson: "",
          phone: "",
          email: "",
          address: "",
          city: "",
          state: "",
          zipCode: "",
          scheduledDate: "",
          notes: ""
        },
        {
          stopType: "dropoff",
          stopNumber: 2,
          companyName: "",
          contactPerson: "",
          phone: "",
          email: "",
          address: "",
          city: "",
          state: "",
          zipCode: "",
          scheduledDate: "",
          notes: ""
        }
      ]);
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create order",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertOrder) => {
    // Validate that we have at least one pickup and one dropoff
    const pickups = orderStops.filter(stop => stop.stopType === "pickup");
    const dropoffs = orderStops.filter(stop => stop.stopType === "dropoff");
    
    if (pickups.length === 0) {
      toast({
        title: "Error",
        description: "At least one pickup location is required",
        variant: "destructive",
      });
      return;
    }
    
    if (dropoffs.length === 0) {
      toast({
        title: "Error",
        description: "At least one dropoff location is required",
        variant: "destructive",
      });
      return;
    }

    // Set origin and destination from first pickup and dropoff for legacy compatibility
    const firstPickup = pickups[0];
    const firstDropoff = dropoffs[0];
    
    const transformedData = {
      ...data,
      customerId: data.customerId || null,
      leadId: data.leadId || null,
      originCompany: firstPickup.companyName,
      originAddress: firstPickup.address,
      originCity: firstPickup.city,
      originState: firstPickup.state,
      originZipCode: firstPickup.zipCode,
      destinationCompany: firstDropoff.companyName,
      destinationAddress: firstDropoff.address,
      destinationCity: firstDropoff.city,
      destinationState: firstDropoff.state,
      destinationZipCode: firstDropoff.zipCode,
      pickupDate: firstPickup.scheduledDate || null,
      deliveryDate: firstDropoff.scheduledDate || null,
    };
    
    createOrderMutation.mutate(transformedData);
  };

  const addStop = (type: "pickup" | "dropoff") => {
    const newStopNumber = orderStops.length + 1;
    const newStop: OrderStop = {
      stopType: type,
      stopNumber: newStopNumber,
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      scheduledDate: "",
      notes: ""
    };
    setOrderStops([...orderStops, newStop]);
  };

  const removeStop = (index: number) => {
    if (orderStops.length > 2) {
      const newStops = orderStops.filter((_, i) => i !== index);
      // Renumber stops
      const renumberedStops = newStops.map((stop, i) => ({
        ...stop,
        stopNumber: i + 1
      }));
      setOrderStops(renumberedStops);
    }
  };

  const updateStop = (index: number, field: keyof OrderStop, value: string) => {
    const newStops = [...orderStops];
    newStops[index] = {
      ...newStops[index],
      [field]: value
    };
    setOrderStops(newStops);
  };

  const pickupStops = orderStops.filter(stop => stop.stopType === "pickup");
  const dropoffStops = orderStops.filter(stop => stop.stopType === "dropoff");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Create New Order with Multiple Stops
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Order Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Order Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="orderNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Order Number *</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="purchaseOrder"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Purchase Order</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter purchase order number" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer</FormLabel>
                        <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a customer" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {customers?.map((customer: any) => (
                              <SelectItem key={customer.id} value={customer.id.toString()}>
                                {customer.companyName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="equipmentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Equipment Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select equipment" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="dry_van">Dry Van</SelectItem>
                            <SelectItem value="flatbed">Flatbed</SelectItem>
                            <SelectItem value="refrigerated">Refrigerated</SelectItem>
                            <SelectItem value="step_deck">Step Deck</SelectItem>
                            <SelectItem value="lowboy">Lowboy</SelectItem>
                            <SelectItem value="container">Container</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (lbs)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g., 45000" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="commodity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commodity</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g., Electronics" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="customerRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer Rate ($)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g., 2500" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="needs_truck">Needs Truck</SelectItem>
                            <SelectItem value="dispatched">Dispatched</SelectItem>
                            <SelectItem value="in_transit">In Transit</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="specialInstructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Special Instructions</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Any special handling requirements..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Pickup Locations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-green-600" />
                  Pickup Locations
                  <Badge variant="secondary">{pickupStops.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pickupStops.map((stop, index) => (
                  <div key={`pickup-${index}`} className="p-4 border rounded-lg bg-green-50 dark:bg-green-900/10">
                    <div className="flex justify-between items-center mb-4">
                      <h5 className="font-medium text-green-800 dark:text-green-200">
                        Pickup Stop #{stop.stopNumber}
                      </h5>
                      {pickupStops.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeStop(orderStops.indexOf(stop))}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Company Name *</label>
                        <Input
                          value={stop.companyName}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'companyName', e.target.value)}
                          placeholder="Company name"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Contact Person</label>
                        <Input
                          value={stop.contactPerson}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'contactPerson', e.target.value)}
                          placeholder="Contact name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Phone</label>
                        <Input
                          value={stop.phone}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'phone', e.target.value)}
                          placeholder="Phone number"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <Input
                          value={stop.email}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'email', e.target.value)}
                          placeholder="Email address"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Address *</label>
                        <Input
                          value={stop.address}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'address', e.target.value)}
                          placeholder="Street address"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">City *</label>
                        <Input
                          value={stop.city}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'city', e.target.value)}
                          placeholder="City"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">State *</label>
                        <Select 
                          value={stop.state} 
                          onValueChange={(value) => updateStop(orderStops.indexOf(stop), 'state', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select state" />
                          </SelectTrigger>
                          <SelectContent>
                            {US_STATES.map(state => (
                              <SelectItem key={state} value={state}>{state}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">ZIP Code</label>
                        <Input
                          value={stop.zipCode}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'zipCode', e.target.value)}
                          placeholder="ZIP code"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Scheduled Date</label>
                        <Input
                          type="date"
                          value={stop.scheduledDate}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'scheduledDate', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Notes</label>
                        <Input
                          value={stop.notes}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'notes', e.target.value)}
                          placeholder="Special instructions"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addStop("pickup")}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Another Pickup
                </Button>
              </CardContent>
            </Card>

            {/* Dropoff Locations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  Dropoff Locations
                  <Badge variant="secondary">{dropoffStops.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {dropoffStops.map((stop, index) => (
                  <div key={`dropoff-${index}`} className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-900/10">
                    <div className="flex justify-between items-center mb-4">
                      <h5 className="font-medium text-blue-800 dark:text-blue-200">
                        Dropoff Stop #{stop.stopNumber}
                      </h5>
                      {dropoffStops.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeStop(orderStops.indexOf(stop))}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Company Name *</label>
                        <Input
                          value={stop.companyName}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'companyName', e.target.value)}
                          placeholder="Company name"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Contact Person</label>
                        <Input
                          value={stop.contactPerson}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'contactPerson', e.target.value)}
                          placeholder="Contact name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Phone</label>
                        <Input
                          value={stop.phone}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'phone', e.target.value)}
                          placeholder="Phone number"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <Input
                          value={stop.email}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'email', e.target.value)}
                          placeholder="Email address"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Address *</label>
                        <Input
                          value={stop.address}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'address', e.target.value)}
                          placeholder="Street address"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">City *</label>
                        <Input
                          value={stop.city}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'city', e.target.value)}
                          placeholder="City"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">State *</label>
                        <Select 
                          value={stop.state} 
                          onValueChange={(value) => updateStop(orderStops.indexOf(stop), 'state', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select state" />
                          </SelectTrigger>
                          <SelectContent>
                            {US_STATES.map(state => (
                              <SelectItem key={state} value={state}>{state}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">ZIP Code</label>
                        <Input
                          value={stop.zipCode}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'zipCode', e.target.value)}
                          placeholder="ZIP code"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Scheduled Date</label>
                        <Input
                          type="date"
                          value={stop.scheduledDate}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'scheduledDate', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Notes</label>
                        <Input
                          value={stop.notes}
                          onChange={(e) => updateStop(orderStops.indexOf(stop), 'notes', e.target.value)}
                          placeholder="Special instructions"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addStop("dropoff")}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Another Dropoff
                </Button>
              </CardContent>
            </Card>

            <Separator />
            
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createOrderMutation.isPending}
              >
                {createOrderMutation.isPending ? "Creating..." : "Create Order"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}