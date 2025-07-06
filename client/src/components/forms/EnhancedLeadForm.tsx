import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Truck, User, Phone, Mail, Building, DollarSign, Weight, Clock } from "lucide-react";

const leadFormSchema = z.object({
  // Company Information
  companyName: z.string().min(2, "Company name is required"),
  contactPerson: z.string().min(2, "Contact person is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  title: z.string().optional(),
  website: z.string().optional(),
  
  // Address Information
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  zipCode: z.string().min(5, "ZIP code is required"),
  
  // Shipping Information
  originCity: z.string().min(2, "Origin city is required"),
  originState: z.string().min(2, "Origin state is required"),
  originZip: z.string().min(5, "Origin ZIP is required"),
  destinationCity: z.string().min(2, "Destination city is required"),
  destinationState: z.string().min(2, "Destination state is required"),
  destinationZip: z.string().min(5, "Destination ZIP is required"),
  
  // Shipment Details
  equipmentType: z.string().min(1, "Equipment type is required"),
  weight: z.string().optional(),
  dimensions: z.string().optional(),
  commodityDescription: z.string().min(3, "Commodity description is required"),
  hazmat: z.boolean().optional(),
  
  // Timing and Logistics
  pickupDate: z.string().min(1, "Pickup date is required"),
  deliveryDate: z.string().optional(),
  flexibility: z.string().optional(),
  frequency: z.string().optional(),
  
  // Financial Information
  budgetRange: z.string().optional(),
  paymentTerms: z.string().optional(),
  creditApplication: z.boolean().optional(),
  
  // Lead Source and Classification
  leadSource: z.string().min(1, "Lead source is required"),
  priority: z.string().min(1, "Priority is required"),
  status: z.string().min(1, "Status is required"),
  
  // Notes and Special Requirements
  notes: z.string().optional(),
  specialRequirements: z.string().optional(),
  accessorials: z.string().optional(),
});

type LeadFormData = z.infer<typeof leadFormSchema>;

interface EnhancedLeadFormProps {
  onSubmit: (data: LeadFormData) => void;
  defaultValues?: Partial<LeadFormData>;
  isLoading?: boolean;
}

export default function EnhancedLeadForm({ onSubmit, defaultValues, isLoading }: EnhancedLeadFormProps) {
  const [activeTab, setActiveTab] = useState("company");

  const form = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      priority: "medium",
      status: "new",
      leadSource: "website",
      equipmentType: "dry_van",
      hazmat: false,
      creditApplication: false,
      ...defaultValues,
    },
  });

  const handleSubmit = (data: LeadFormData) => {
    onSubmit(data);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          New Lead Information
        </CardTitle>
        <CardDescription>
          Complete lead information for freight brokerage opportunity
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="company">Company</TabsTrigger>
              <TabsTrigger value="shipping">Shipping</TabsTrigger>
              <TabsTrigger value="shipment">Shipment</TabsTrigger>
              <TabsTrigger value="timing">Timing</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
            </TabsList>

            <TabsContent value="company" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName" className="flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    Company Name *
                  </Label>
                  <Input
                    id="companyName"
                    {...form.register("companyName")}
                    placeholder="Enter company name"
                  />
                  {form.formState.errors.companyName && (
                    <p className="text-sm text-red-500">{form.formState.errors.companyName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactPerson" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Contact Person *
                  </Label>
                  <Input
                    id="contactPerson"
                    {...form.register("contactPerson")}
                    placeholder="Enter contact person name"
                  />
                  {form.formState.errors.contactPerson && (
                    <p className="text-sm text-red-500">{form.formState.errors.contactPerson.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email Address *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register("email")}
                    placeholder="Enter email address"
                  />
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number *
                  </Label>
                  <Input
                    id="phone"
                    {...form.register("phone")}
                    placeholder="Enter phone number"
                  />
                  {form.formState.errors.phone && (
                    <p className="text-sm text-red-500">{form.formState.errors.phone.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Title/Position</Label>
                  <Input
                    id="title"
                    {...form.register("title")}
                    placeholder="Enter job title"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    {...form.register("website")}
                    placeholder="Enter website URL"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Company Address
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Street Address *</Label>
                    <Input
                      id="address"
                      {...form.register("address")}
                      placeholder="Enter street address"
                    />
                    {form.formState.errors.address && (
                      <p className="text-sm text-red-500">{form.formState.errors.address.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      {...form.register("city")}
                      placeholder="Enter city"
                    />
                    {form.formState.errors.city && (
                      <p className="text-sm text-red-500">{form.formState.errors.city.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      {...form.register("state")}
                      placeholder="Enter state"
                    />
                    {form.formState.errors.state && (
                      <p className="text-sm text-red-500">{form.formState.errors.state.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP Code *</Label>
                    <Input
                      id="zipCode"
                      {...form.register("zipCode")}
                      placeholder="Enter ZIP code"
                    />
                    {form.formState.errors.zipCode && (
                      <p className="text-sm text-red-500">{form.formState.errors.zipCode.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="shipping" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-green-600" />
                    Origin Information
                  </h3>
                  <div className="space-y-2">
                    <Label htmlFor="originCity">Origin City *</Label>
                    <Input
                      id="originCity"
                      {...form.register("originCity")}
                      placeholder="Enter origin city"
                    />
                    {form.formState.errors.originCity && (
                      <p className="text-sm text-red-500">{form.formState.errors.originCity.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="originState">Origin State *</Label>
                    <Input
                      id="originState"
                      {...form.register("originState")}
                      placeholder="Enter origin state"
                    />
                    {form.formState.errors.originState && (
                      <p className="text-sm text-red-500">{form.formState.errors.originState.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="originZip">Origin ZIP *</Label>
                    <Input
                      id="originZip"
                      {...form.register("originZip")}
                      placeholder="Enter origin ZIP"
                    />
                    {form.formState.errors.originZip && (
                      <p className="text-sm text-red-500">{form.formState.errors.originZip.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red-600" />
                    Destination Information
                  </h3>
                  <div className="space-y-2">
                    <Label htmlFor="destinationCity">Destination City *</Label>
                    <Input
                      id="destinationCity"
                      {...form.register("destinationCity")}
                      placeholder="Enter destination city"
                    />
                    {form.formState.errors.destinationCity && (
                      <p className="text-sm text-red-500">{form.formState.errors.destinationCity.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="destinationState">Destination State *</Label>
                    <Input
                      id="destinationState"
                      {...form.register("destinationState")}
                      placeholder="Enter destination state"
                    />
                    {form.formState.errors.destinationState && (
                      <p className="text-sm text-red-500">{form.formState.errors.destinationState.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="destinationZip">Destination ZIP *</Label>
                    <Input
                      id="destinationZip"
                      {...form.register("destinationZip")}
                      placeholder="Enter destination ZIP"
                    />
                    {form.formState.errors.destinationZip && (
                      <p className="text-sm text-red-500">{form.formState.errors.destinationZip.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="shipment" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="equipmentType" className="flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    Equipment Type *
                  </Label>
                  <Select onValueChange={(value) => form.setValue("equipmentType", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select equipment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dry_van">Dry Van</SelectItem>
                      <SelectItem value="refrigerated">Refrigerated</SelectItem>
                      <SelectItem value="flatbed">Flatbed</SelectItem>
                      <SelectItem value="step_deck">Step Deck</SelectItem>
                      <SelectItem value="lowboy">Lowboy</SelectItem>
                      <SelectItem value="tanker">Tanker</SelectItem>
                      <SelectItem value="container">Container</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.equipmentType && (
                    <p className="text-sm text-red-500">{form.formState.errors.equipmentType.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight" className="flex items-center gap-2">
                    <Weight className="h-4 w-4" />
                    Weight (lbs)
                  </Label>
                  <Input
                    id="weight"
                    {...form.register("weight")}
                    placeholder="Enter weight in pounds"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dimensions">Dimensions (L x W x H)</Label>
                  <Input
                    id="dimensions"
                    {...form.register("dimensions")}
                    placeholder="Enter dimensions"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="commodityDescription">Commodity Description *</Label>
                  <Input
                    id="commodityDescription"
                    {...form.register("commodityDescription")}
                    placeholder="Describe the commodity"
                  />
                  {form.formState.errors.commodityDescription && (
                    <p className="text-sm text-red-500">{form.formState.errors.commodityDescription.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialRequirements">Special Requirements</Label>
                <Textarea
                  id="specialRequirements"
                  {...form.register("specialRequirements")}
                  placeholder="Any special handling requirements"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accessorials">Accessorials</Label>
                <Textarea
                  id="accessorials"
                  {...form.register("accessorials")}
                  placeholder="Additional services required (liftgate, residential, etc.)"
                  rows={2}
                />
              </div>
            </TabsContent>

            <TabsContent value="timing" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pickupDate" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Pickup Date *
                  </Label>
                  <Input
                    id="pickupDate"
                    type="date"
                    {...form.register("pickupDate")}
                  />
                  {form.formState.errors.pickupDate && (
                    <p className="text-sm text-red-500">{form.formState.errors.pickupDate.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deliveryDate" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Delivery Date
                  </Label>
                  <Input
                    id="deliveryDate"
                    type="date"
                    {...form.register("deliveryDate")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="flexibility">Flexibility</Label>
                  <Select onValueChange={(value) => form.setValue("flexibility", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select flexibility" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="firm">Firm Dates</SelectItem>
                      <SelectItem value="flexible">Flexible (+/- 1 day)</SelectItem>
                      <SelectItem value="very_flexible">Very Flexible (+/- 2-3 days)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select onValueChange={(value) => form.setValue("frequency", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="one_time">One Time</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="ongoing">Ongoing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="details" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="budgetRange" className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Budget Range
                  </Label>
                  <Select onValueChange={(value) => form.setValue("budgetRange", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select budget range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="under_1000">Under $1,000</SelectItem>
                      <SelectItem value="1000_2500">$1,000 - $2,500</SelectItem>
                      <SelectItem value="2500_5000">$2,500 - $5,000</SelectItem>
                      <SelectItem value="5000_10000">$5,000 - $10,000</SelectItem>
                      <SelectItem value="over_10000">Over $10,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentTerms">Payment Terms</Label>
                  <Select onValueChange={(value) => form.setValue("paymentTerms", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment terms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="net_30">Net 30</SelectItem>
                      <SelectItem value="net_15">Net 15</SelectItem>
                      <SelectItem value="cod">COD</SelectItem>
                      <SelectItem value="prepaid">Prepaid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="leadSource">Lead Source *</Label>
                  <Select onValueChange={(value) => form.setValue("leadSource", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select lead source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="website">Website</SelectItem>
                      <SelectItem value="referral">Referral</SelectItem>
                      <SelectItem value="cold_call">Cold Call</SelectItem>
                      <SelectItem value="trade_show">Trade Show</SelectItem>
                      <SelectItem value="advertising">Advertising</SelectItem>
                      <SelectItem value="social_media">Social Media</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority *</Label>
                  <Select onValueChange={(value) => form.setValue("priority", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  {...form.register("notes")}
                  placeholder="Additional notes or comments"
                  rows={4}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-between items-center pt-4 border-t">
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {activeTab === "company" && "1/5"}
                {activeTab === "shipping" && "2/5"}
                {activeTab === "shipment" && "3/5"}
                {activeTab === "timing" && "4/5"}
                {activeTab === "details" && "5/5"}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Complete all sections
              </span>
            </div>
            
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const tabs = ["company", "shipping", "shipment", "timing", "details"];
                  const currentIndex = tabs.indexOf(activeTab);
                  if (currentIndex > 0) {
                    setActiveTab(tabs[currentIndex - 1]);
                  }
                }}
                disabled={activeTab === "company"}
              >
                Previous
              </Button>
              
              {activeTab !== "details" ? (
                <Button
                  type="button"
                  onClick={() => {
                    const tabs = ["company", "shipping", "shipment", "timing", "details"];
                    const currentIndex = tabs.indexOf(activeTab);
                    if (currentIndex < tabs.length - 1) {
                      setActiveTab(tabs[currentIndex + 1]);
                    }
                  }}
                >
                  Next
                </Button>
              ) : (
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Creating Lead..." : "Create Lead"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}