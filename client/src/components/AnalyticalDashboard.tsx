import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  DollarSign, 
  Truck, 
  Package, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  MapPin,
  Calendar,
  BarChart3,
  PieChart,
  Route,
  Building,
  Phone,
  Edit,
  Plus,
  Eye,
  ArrowRight
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { formatCurrency } from "@/lib/currency";

interface DashboardStats {
  totalOrders: number;
  activeOrders: number;
  inTransit: number;
  pending: number;
  delivered: number;
  totalRevenue: number;
  monthlyRevenue: number;
  totalCustomers: number;
  activeLeads: number;
  pendingQuotes: number;
  overdueInvoices: number;
  avgOrderValue: number;
  completionRate: number;
  recentActivity: any[];
}

export default function AnalyticalDashboard() {
  const { data: stats = {} as DashboardStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/dashboard/stats'],
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['/api/orders'],
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['/api/leads'],
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['/api/customers'],
  });

  const { data: quotes = [] } = useQuery({
    queryKey: ['/api/quotes'],
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['/api/invoices'],
  });

  // Calculate analytics
  const recentOrders = orders.slice(0, 5);
  const recentLeads = leads.slice(0, 3);
  const highValueOrders = orders.filter((order: any) => order.rate > 2000).slice(0, 3);
  const urgentOrders = orders.filter((order: any) => {
    const pickupDate = new Date(order.pickupDate);
    const today = new Date();
    const diffTime = pickupDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_transit':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'needs_truck':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'dispatched':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'delivered':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in_transit':
        return 'In Transit';
      case 'needs_truck':
        return 'Needs Truck';
      case 'dispatched':
        return 'Dispatched';
      case 'delivered':
        return 'Delivered';
      default:
        return status;
    }
  };

  if (statsLoading || ordersLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Freight Operations Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Real-time insights into your logistics operations
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Link href="/orders">
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              New Order
            </Button>
          </Link>
          <Link href="/leads">
            <Button>
              <Users className="w-4 h-4 mr-2" />
              Manage Leads
            </Button>
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Orders</p>
                <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">{stats.totalOrders || orders.length}</p>
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                  {stats.activeOrders || orders.filter((o: any) => o.status !== 'delivered').length} active
                </p>
              </div>
              <div className="p-3 bg-blue-600 rounded-full">
                <Package className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Monthly Revenue</p>
                <p className="text-3xl font-bold text-green-900 dark:text-green-100">
                  {formatCurrency(stats.monthlyRevenue || orders.reduce((sum: number, order: any) => sum + (order.rate || 0), 0))}
                </p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600 dark:text-green-400">+12.5%</span>
                </div>
              </div>
              <div className="p-3 bg-green-600 rounded-full">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Active Leads</p>
                <p className="text-3xl font-bold text-purple-900 dark:text-purple-100">{leads.length}</p>
                <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
                  {leads.filter((l: any) => l.status === 'new').length} new this week
                </p>
              </div>
              <div className="p-3 bg-purple-600 rounded-full">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 dark:border-orange-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600 dark:text-orange-400">In Transit</p>
                <p className="text-3xl font-bold text-orange-900 dark:text-orange-100">
                  {stats.inTransit || orders.filter((o: any) => o.status === 'in_transit').length}
                </p>
                <p className="text-sm text-orange-600 dark:text-orange-400 mt-1">Orders moving</p>
              </div>
              <div className="p-3 bg-orange-600 rounded-full">
                <Truck className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="operations" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="operations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Recent Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentOrders.map((order: any) => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {order.orderNumber}
                          </span>
                          <Badge variant="outline" className={getStatusColor(order.status)}>
                            {getStatusLabel(order.status)}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {order.shipperCity}, {order.shipperState} → {order.consigneeCity}, {order.consigneeState}
                        </p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-sm font-medium text-green-600">
                            {formatCurrency(order.rate || 0)}
                          </span>
                          <span className="text-sm text-gray-500">
                            {order.pickupDate ? format(new Date(order.pickupDate), 'MMM dd') : 'TBD'}
                          </span>
                        </div>
                      </div>
                      <Link href="/orders">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                  <Link href="/orders">
                    <Button variant="outline" className="w-full">
                      View All Orders
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Urgent Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  Urgent Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {urgentOrders.map((order: any) => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-red-900 dark:text-red-100">
                            {order.orderNumber}
                          </span>
                          <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                            Urgent
                          </Badge>
                        </div>
                        <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                          Pickup: {order.pickupDate ? format(new Date(order.pickupDate), 'MMM dd, yyyy') : 'TBD'}
                        </p>
                      </div>
                      <Link href="/orders">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                  
                  {/* Recent Leads */}
                  {recentLeads.slice(0, 3 - urgentOrders.length).map((lead: any) => (
                    <div key={lead.id} className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-blue-900 dark:text-blue-100">
                            {lead.companyName}
                          </span>
                          <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                            New Lead
                          </Badge>
                        </div>
                        <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                          {lead.shipperCity}, {lead.shipperState} → {lead.consigneeCity}, {lead.consigneeState}
                        </p>
                      </div>
                      <Link href="/leads">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Order Completion Rate</span>
                    <span className="text-sm text-gray-600">
                      {Math.round((orders.filter((o: any) => o.status === 'delivered').length / orders.length) * 100 || 0)}%
                    </span>
                  </div>
                  <Progress value={Math.round((orders.filter((o: any) => o.status === 'delivered').length / orders.length) * 100 || 0)} className="h-2" />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Lead Conversion Rate</span>
                    <span className="text-sm text-gray-600">
                      {Math.round((orders.length / (leads.length + orders.length)) * 100 || 0)}%
                    </span>
                  </div>
                  <Progress value={Math.round((orders.length / (leads.length + orders.length)) * 100 || 0)} className="h-2" />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">On-Time Delivery</span>
                    <span className="text-sm text-gray-600">94%</span>
                  </div>
                  <Progress value={94} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(orders.reduce((sum: number, order: any) => sum + (order.rate || 0), 0) / orders.length || 0)}
                    </p>
                    <p className="text-sm text-gray-600">Avg Order Value</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{customers.length}</p>
                    <p className="text-sm text-gray-600">Active Customers</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* High Value Orders */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  High Value Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {highValueOrders.map((order: any) => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-green-900 dark:text-green-100">
                            {order.orderNumber}
                          </span>
                          <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                            High Value
                          </Badge>
                        </div>
                        <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                          {order.customerName}
                        </p>
                        <p className="text-lg font-bold text-green-700 dark:text-green-300 mt-2">
                          {formatCurrency(order.rate || 0)}
                        </p>
                      </div>
                      <Link href="/orders">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Customer Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Customer Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {customers.slice(0, 5).map((customer: any) => (
                    <div key={customer.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {customer.companyName || customer.company}
                          </span>
                          <Badge variant="outline">
                            {orders.filter((o: any) => o.customerId === customer.id).length} orders
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {customer.contactName} • {customer.email}
                        </p>
                      </div>
                      <Link href="/customers">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                  <Link href="/customers">
                    <Button variant="outline" className="w-full">
                      View All Customers
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Lead Pipeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Lead Pipeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leads.slice(0, 5).map((lead: any) => (
                    <div key={lead.id} className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-blue-900 dark:text-blue-100">
                            {lead.companyName}
                          </span>
                          <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                            {lead.status || 'New'}
                          </Badge>
                        </div>
                        <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                          {lead.contactPerson} • {lead.phone}
                        </p>
                        <p className="text-sm text-blue-500 dark:text-blue-400 mt-1">
                          {lead.shipperCity}, {lead.shipperState} → {lead.consigneeCity}, {lead.consigneeState}
                        </p>
                      </div>
                      <Link href="/leads">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                  <Link href="/leads">
                    <Button variant="outline" className="w-full">
                      View All Leads
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Route className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/orders">
                  <Button variant="outline" className="w-full justify-start">
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Order
                  </Button>
                </Link>
                <Link href="/leads">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="w-4 h-4 mr-2" />
                    Add New Lead
                  </Button>
                </Link>
                <Link href="/quotes">
                  <Button variant="outline" className="w-full justify-start">
                    <FileText className="w-4 h-4 mr-2" />
                    Create Quote
                  </Button>
                </Link>
                <Link href="/customers">
                  <Button variant="outline" className="w-full justify-start">
                    <Building className="w-4 h-4 mr-2" />
                    Manage Customers
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* System Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  System Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Route Editing</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Multiple Stops</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">Enabled</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Order Tracking</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">Online</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Mobile Experience</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">Optimized</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Updates */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Recent Updates
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="font-medium">Route Editing</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 ml-4">
                    Inline editing for pickup/dropoff stops
                  </p>
                </div>
                <div className="text-sm">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="font-medium">Multiple Stops</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 ml-4">
                    Support for unlimited pickup/dropoff locations
                  </p>
                </div>
                <div className="text-sm">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span className="font-medium">Mobile Cards</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 ml-4">
                    Enhanced mobile experience with animations
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}