import { useState, useCallback } from "react";
import { useForm, useFieldArray, Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, X, MapPin, Calendar, Package, Truck, Building, Phone, Mail, FileText, Users, DollarSign, Weight, Clipboard } from "lucide-react";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

// Enhanced StopCard component with better styling
const StopCard = ({ 
  control, 
  index, 
  fieldArrayName, 
  onRemove, 
  canRemove, 
  stopType 
}: {
  control: Control<OrderFormData>;
  index: number;
  fieldArrayName: "pickupStops" | "dropoffStops";
  onRemove: () => void;
  canRemove: boolean;
  stopType: "pickup" | "dropoff";
}) => {
  const isPickup = stopType === "pickup";
  const colorScheme = isPickup ? "green" : "red";
  
  return (
    <Card className={`border-2 border-${colorScheme}-100 dark:border-${colorScheme}-900/50 bg-gradient-to-br from-${colorScheme}-50/30 to-transparent dark:from-${colorScheme}-900/10`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className={`text-base flex items-center gap-2 text-${colorScheme}-700 dark:text-${colorScheme}-400`}>
            <div className={`p-1.5 bg-${colorScheme}-100 dark:bg-${colorScheme}-900 rounded-md`}>
              <MapPin className={`w-4 h-4 text-${colorScheme}-600 dark:text-${colorScheme}-400`} />
            </div>
            {isPickup ? "Pickup" : "Dropoff"} Stop {index + 1}
          </CardTitle>
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className={`h-8 w-8 p-0 text-${colorScheme}-600 hover:text-${colorScheme}-800 hover:bg-${colorScheme}-100 dark:hover:bg-${colorScheme}-900`}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.companyName`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2 text-sm font-medium">
                  <Building className="w-4 h-4" />
                  Company Name *
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter company name" className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" />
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
                <FormLabel className="flex items-center gap-2 text-sm font-medium">
                  <Users className="w-4 h-4" />
                  Contact Person
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter contact name" className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.phone`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2 text-sm font-medium">
                  <Phone className="w-4 h-4" />
                  Phone
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder="(555) 123-4567" className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" />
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
                <FormLabel className="flex items-center gap-2 text-sm font-medium">
                  <Mail className="w-4 h-4" />
                  Email
                </FormLabel>
                <FormControl>
                  <Input {...field} type="email" placeholder="contact@company.com" className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" />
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
              <FormLabel className="flex items-center gap-2 text-sm font-medium">
                <MapPin className="w-4 h-4" />
                Address *
              </FormLabel>
              <FormControl>
                <Input {...field} placeholder="123 Main Street" className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.city`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">City *</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="City" className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" />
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
                <FormLabel className="text-sm font-medium">State *</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="CA" 
                    maxLength={2}
                    className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11"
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
                <FormLabel className="text-sm font-medium">ZIP Code</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="12345" className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.scheduledDate`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1 text-sm font-medium">
                  <Calendar className="w-4 h-4" />
                  Scheduled Date
                </FormLabel>
                <FormControl>
                  <Input {...field} type="date" className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-1 gap-5">
          <FormField
            control={control}
            name={`${fieldArrayName}.${index}.notes`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2 text-sm font-medium">
                  <FileText className="w-4 h-4" />
                  Notes
                </FormLabel>
                <FormControl>
                  <Textarea {...field} placeholder="Additional notes..." rows={2} className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors resize-none" />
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
      <DialogContent className="max-w-6xl w-[90vw] max-h-[90vh] p-0 overflow-hidden">
        <div className="flex flex-col h-full max-h-[90vh]">
          {/* Header */}
          <div className="flex-shrink-0 px-6 py-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
            <DialogTitle className="flex items-center gap-2 text-xl font-semibold">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              Create New Order
            </DialogTitle>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-6 py-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Order Information */}
                <Card className="border-2 border-blue-100 dark:border-blue-900/50 shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <div className="p-1.5 bg-blue-100 dark:bg-blue-900 rounded-md">
                        <Package className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      Order Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <FormField
                        control={form.control}
                        name="orderNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Clipboard className="w-4 h-4" />
                              Order Number *
                            </FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                readOnly 
                                className="bg-gray-50 dark:bg-gray-900 font-mono text-sm border-2 border-gray-200 dark:border-gray-700 h-11" 
                              />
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
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <FileText className="w-4 h-4" />
                              Purchase Order
                            </FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="Enter PO number" 
                                className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" 
                              />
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
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Users className="w-4 h-4" />
                              Customer *
                            </FormLabel>
                            <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                              <FormControl>
                                <SelectTrigger className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11">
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
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                      <FormField
                        control={form.control}
                        name="equipmentType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Truck className="w-4 h-4" />
                              Equipment Type *
                            </FormLabel>
                            <Select onValueChange={field.onChange}>
                              <FormControl>
                                <SelectTrigger className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11">
                                  <SelectValue placeholder="Select equipment" />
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
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Weight className="w-4 h-4" />
                              Weight (lbs) *
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="45000"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11"
                              />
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
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <DollarSign className="w-4 h-4" />
                              Rate ($) *
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                placeholder="2500.00"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11"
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
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Package className="w-4 h-4" />
                              Commodity *
                            </FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="General Freight" 
                                className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11" 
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
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <Badge className="w-4 h-4" />
                              Status *
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors h-11">
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {orderStatuses.map((status) => (
                                  <SelectItem key={status} value={status}>
                                    <Badge variant="outline" className="text-xs">
                                      {status}
                                    </Badge>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
                      <FormField
                        control={form.control}
                        name="specialInstructions"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-2 text-sm font-medium">
                              <FileText className="w-4 h-4" />
                              Special Instructions
                            </FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                placeholder="Enter any special handling instructions, requirements, or notes..." 
                                rows={3} 
                                className="border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-colors resize-none" 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Stops Section with Tabs */}
                <Card className="border-2 border-green-100 dark:border-green-900/50 shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <div className="p-1.5 bg-green-100 dark:bg-green-900 rounded-md">
                        <MapPin className="w-4 h-4 text-green-600 dark:text-green-400" />
                      </div>
                      Pickup & Delivery Locations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="pickup" className="w-full">
                      <TabsList className="grid w-full grid-cols-2 mb-4">
                        <TabsTrigger value="pickup" className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-green-600" />
                          Pickup Stops ({pickupFields.length})
                        </TabsTrigger>
                        <TabsTrigger value="dropoff" className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-red-600" />
                          Dropoff Stops ({dropoffFields.length})
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="pickup" className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h3 className="text-lg font-semibold text-green-700 dark:text-green-400">Pickup Locations</h3>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addPickupStop}
                            className="flex items-center gap-1 border-green-200 text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-400 dark:hover:bg-green-900/20"
                          >
                            <Plus className="w-4 h-4" />
                            Add Pickup
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                          {pickupFields.map((field, index) => (
                            <StopCard
                              key={field.id}
                              control={form.control}
                              index={index}
                              fieldArrayName="pickupStops"
                              onRemove={() => removePickup(index)}
                              canRemove={pickupFields.length > 1}
                              stopType="pickup"
                            />
                          ))}
                        </div>
                      </TabsContent>

                      <TabsContent value="dropoff" className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h3 className="text-lg font-semibold text-red-700 dark:text-red-400">Dropoff Locations</h3>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addDropoffStop}
                            className="flex items-center gap-1 border-red-200 text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
                          >
                            <Plus className="w-4 h-4" />
                            Add Dropoff
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                          {dropoffFields.map((field, index) => (
                            <StopCard
                              key={field.id}
                              control={form.control}
                              index={index}
                              fieldArrayName="dropoffStops"
                              onRemove={() => removeDropoff(index)}
                              canRemove={dropoffFields.length > 1}
                              stopType="dropoff"
                            />
                          ))}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </form>
            </Form>
            </div>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 px-6 py-5 border-t bg-gray-50 dark:bg-gray-900/50">
            <div className="flex flex-col sm:flex-row justify-end gap-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                className="order-2 sm:order-1 h-11 px-6 font-medium"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createOrderMutation.isPending}
                onClick={form.handleSubmit(onSubmit)}
                className="order-1 sm:order-2 bg-blue-600 hover:bg-blue-700 text-white h-11 px-6 font-medium"
              >
                {createOrderMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating Order...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4" />
                    Create Order
                  </div>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}