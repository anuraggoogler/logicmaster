import { useState, useCallback } from "react";
import { useForm, useFieldArray, Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, X, MapPin, Calendar, Package, Truck, Building, Phone, Mail, FileText } from "lucide-react";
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
import { z } from "zod";

interface AddOrderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Define the stop schema
const stopSchema = z.object({
  stopType: z.enum(["pickup", "dropoff"]),
  stopNumber: z.number(),
  companyName: z.string().min(1, "Company name is required"),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required").max(2, "State must be 2 characters").transform((val) => val.toUpperCase()),
  zipCode: z.string().optional(),
  scheduledDate: z.string().optional(),
  notes: z.string().optional(),
});

// Define the main order schema
const orderFormSchema = z.object({
  orderNumber: z.string().min(1, "Order number is required"),
  purchaseOrder: z.string().optional(),
  customerId: z.number().min(1, "Customer is required"),
  equipmentType: z.string().min(1, "Equipment type is required"),
  weight: z.number().min(1, "Weight must be greater than 0"),
  commodity: z.string().min(1, "Commodity is required"),
  rate: z.number().min(1, "Rate must be greater than 0"),
  status: z.string().min(1, "Status is required"),
  specialInstructions: z.string().optional(),
  pickupStops: z.array(stopSchema).min(1, "At least one pickup stop is required"),
  dropoffStops: z.array(stopSchema).min(1, "At least one dropoff stop is required"),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

const equipmentTypes = [
  "Dry Van",
  "Flatbed",
  "Refrigerated",
  "Step Deck",
  "Lowboy",
  "Tanker",
  "Box Truck",
  "Other"
];

const orderStatuses = [
  "Needs Truck",
  "Dispatched",
  "Loaded",
  "In Transit",
  "Delivered",
  "Cancelled"
];

const generateOrderNumber = () => {
  return `ORD-${Date.now()}`;
};

// Separate StopCard component to prevent re-renders
const StopCard = ({ 
  stopType, 
  index, 
  onRemove, 
  canRemove,
  control 
}: { 
  stopType: "pickup" | "dropoff"; 
  index: number; 
  onRemove: () => void; 
  canRemove: boolean; 
  control: Control<OrderFormData>;
}) => {
  const fieldArrayName = stopType === "pickup" ? "pickupStops" : "dropoffStops";
  const stopNumber = index + 1;
  const isPickup = stopType === "pickup";

  return (
    <Card className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            {isPickup ? (
              <MapPin className="w-4 h-4 text-blue-600" />
            ) : (
              <Package className="w-4 h-4 text-green-600" />
            )}
            {isPickup ? "Pickup" : "Dropoff"} Stop #{stopNumber}
          </CardTitle>
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="text-red-600 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.companyName`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1">
                  <Building className="w-3 h-3" />
                  Company Name *
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter company name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.contactPerson`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Person</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter contact person" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.phone`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  Phone
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder="(555) 123-4567" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.email`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  Email
                </FormLabel>
                <FormControl>
                  <Input {...field} type="email" placeholder="contact@company.com" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={control}
          name={`${fieldArrayName}.${index}.address`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Enter street address" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.city`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>City *</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter city" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.state`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>State *</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="CA" 
                    maxLength={2}
                    value={field.value?.toUpperCase() || ""}
                    onChange={(e) => {
                      const value = e.target.value.toUpperCase().slice(0, 2);
                      field.onChange(value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.zipCode`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>ZIP Code</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="12345" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.scheduledDate`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Scheduled Date
                </FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.notes`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  Notes
                </FormLabel>
                <FormControl>
                  <Textarea {...field} placeholder="Additional notes..." rows={2} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default function AddOrderModal({ open, onOpenChange }: AddOrderModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      orderNumber: generateOrderNumber(),
      purchaseOrder: "",
      customerId: 0,
      equipmentType: "",
      weight: 0,
      commodity: "",
      rate: 0,
      status: "Needs Truck",
      specialInstructions: "",
      pickupStops: [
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
          notes: "",
        },
      ],
      dropoffStops: [
        {
          stopType: "dropoff",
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
          notes: "",
        },
      ],
    },
  });

  const {
    fields: pickupFields,
    append: appendPickup,
    remove: removePickup,
  } = useFieldArray({
    control: form.control,
    name: "pickupStops",
  });

  const {
    fields: dropoffFields,
    append: appendDropoff,
    remove: removeDropoff,
  } = useFieldArray({
    control: form.control,
    name: "dropoffStops",
  });

  // Fetch customers
  const { data: customers = [] } = useQuery({
    queryKey: ["/api/customers"],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: OrderFormData) => {
      // Helper function to validate and format state
      const formatState = (state: string): string => {
        if (!state || state.length === 0) return "";
        return state.toUpperCase().slice(0, 2);
      };

      // Helper function to validate and format email
      const formatEmail = (email: string): string | null => {
        if (!email || email.trim() === "") return null;
        return email.trim();
      };

      // Transform data for backend
      const orderData = {
        orderNumber: data.orderNumber,
        purchaseOrder: data.purchaseOrder || null,
        customerId: data.customerId,
        leadId: null, // Set to null when creating orders directly from form
        equipmentType: data.equipmentType,
        weight: data.weight.toString(),
        commodity: data.commodity,
        rate: Number(data.rate), // Ensure rate is a number
        status: data.status,
        specialInstructions: data.specialInstructions || null,
        // For now, use the first pickup and dropoff for the main order fields
        shipperName: data.pickupStops[0]?.companyName || "",
        shipperAddress: data.pickupStops[0]?.address || "",
        shipperCity: data.pickupStops[0]?.city || "",
        shipperState: formatState(data.pickupStops[0]?.state || ""),
        shipperZipCode: data.pickupStops[0]?.zipCode || null,
        shipperContact: data.pickupStops[0]?.contactPerson || null,
        shipperPhone: data.pickupStops[0]?.phone || null,
        shipperEmail: formatEmail(data.pickupStops[0]?.email || ""),
        consigneeName: data.dropoffStops[0]?.companyName || "",
        consigneeAddress: data.dropoffStops[0]?.address || "",
        consigneeCity: data.dropoffStops[0]?.city || "",
        consigneeState: formatState(data.dropoffStops[0]?.state || ""),
        consigneeZipCode: data.dropoffStops[0]?.zipCode || null,
        consigneeContact: data.dropoffStops[0]?.contactPerson || null,
        consigneePhone: data.dropoffStops[0]?.phone || null,
        consigneeEmail: formatEmail(data.dropoffStops[0]?.email || ""),
        pickupDate: data.pickupStops[0]?.scheduledDate || null,
        deliveryDate: data.dropoffStops[0]?.scheduledDate || null,
      };

      // Create the order first
      const orderResponse = await apiRequest("POST", "/api/orders", orderData);
      const order = await orderResponse.json();

      // Create order stops
      const allStops = [
        ...data.pickupStops.map((stop, index) => ({
          orderId: order.id,
          stopType: "pickup",
          stopNumber: index + 1,
          companyName: stop.companyName,
          contactPerson: stop.contactPerson || null,
          phone: stop.phone || null,
          email: formatEmail(stop.email),
          address: stop.address,
          city: stop.city,
          state: formatState(stop.state),
          zipCode: stop.zipCode || null,
          scheduledDate: stop.scheduledDate || null,
          notes: stop.notes || null,
          status: "pending",
        })),
        ...data.dropoffStops.map((stop, index) => ({
          orderId: order.id,
          stopType: "dropoff",
          stopNumber: index + 1,
          companyName: stop.companyName,
          contactPerson: stop.contactPerson || null,
          phone: stop.phone || null,
          email: formatEmail(stop.email),
          address: stop.address,
          city: stop.city,
          state: formatState(stop.state),
          zipCode: stop.zipCode || null,
          scheduledDate: stop.scheduledDate || null,
          notes: stop.notes || null,
          status: "pending",
        })),
      ];

      // Create all stops
      for (const stop of allStops) {
        await apiRequest("POST", `/api/orders/${order.id}/stops`, stop);
      }

      return order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Success",
        description: "Order created successfully",
      });
      onOpenChange(false);
      form.reset({
        orderNumber: generateOrderNumber(),
        purchaseOrder: "",
        customerId: 0,
        equipmentType: "",
        weight: 0,
        commodity: "",
        rate: 0,
        status: "Needs Truck",
        specialInstructions: "",
        pickupStops: [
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
            notes: "",
          },
        ],
        dropoffStops: [
          {
            stopType: "dropoff",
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
            notes: "",
          },
        ],
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create order",
        variant: "destructive",
      });
    },
  });

  const addPickupStop = useCallback(() => {
    appendPickup({
      stopType: "pickup",
      stopNumber: pickupFields.length + 1,
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      scheduledDate: "",
      notes: "",
    });
  }, [appendPickup, pickupFields.length]);

  const addDropoffStop = useCallback(() => {
    appendDropoff({
      stopType: "dropoff",
      stopNumber: dropoffFields.length + 1,
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      scheduledDate: "",
      notes: "",
    });
  }, [appendDropoff, dropoffFields.length]);

  const onSubmit = (data: OrderFormData) => {
    createOrderMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="w-5 h-5" />
            Create New Order
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Order Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="w-5 h-5" />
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
                          <Input {...field} readOnly className="bg-gray-50" />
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
                        <FormLabel>Customer *</FormLabel>
                        <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select customer" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {customers.map((customer: any) => (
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
                  <FormField
                    control={form.control}
                    name="equipmentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Equipment Type *</FormLabel>
                        <Select onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select equipment type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {equipmentTypes.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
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
                        <FormLabel>Weight (lbs) *</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="number" 
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            placeholder="Enter weight"
                          />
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
                        <FormLabel>Commodity *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter commodity" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="rate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer Rate ($) *</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="number" 
                            step="0.01"
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            placeholder="Enter rate"
                          />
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
                        <FormLabel>Status *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {orderStatuses.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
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
                        <Textarea {...field} placeholder="Enter any special instructions..." rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Pickup Locations */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  Pickup Locations
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addPickupStop}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Another Pickup
                </Button>
              </div>
              
              {pickupFields.map((field, index) => (
                <StopCard
                  key={field.id}
                  stopType="pickup"
                  index={index}
                  onRemove={() => removePickup(index)}
                  canRemove={pickupFields.length > 1}
                  control={form.control}
                />
              ))}
            </div>

            {/* Dropoff Locations */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Package className="w-5 h-5 text-green-600" />
                  Dropoff Locations
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDropoffStop}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Another Dropoff
                </Button>
              </div>
              
              {dropoffFields.map((field, index) => (
                <StopCard
                  key={field.id}
                  stopType="dropoff"
                  index={index}
                  onRemove={() => removeDropoff(index)}
                  canRemove={dropoffFields.length > 1}
                  control={form.control}
                />
              ))}
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-4 pt-4 border-t">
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
                className="min-w-[120px]"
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