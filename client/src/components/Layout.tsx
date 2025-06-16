import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Truck, 
  BarChart3, 
  Users, 
  UserPlus, 
  TruckIcon, 
  ClipboardList, 
  Route, 
  MapPin, 
  File, 
  Bell,
  Settings,
  LogOut
} from "lucide-react";
import Dashboard from "./Dashboard";
import LeadsQuotes from "./LeadsQuotes";
import CustomerList from "./CustomerList";
import CarrierList from "./CarrierList";
import OrderList from "./OrderList";
import DispatchList from "./DispatchList";
import Tracing from "./Tracing";
import Invoices from "./Invoices";
import FollowUp from "./FollowUp";

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3, component: Dashboard },
  { id: 'leads', label: 'Leads & Quotes', icon: UserPlus, component: LeadsQuotes },
  { id: 'customers', label: 'Customer List', icon: Users, component: CustomerList },
  { id: 'carriers', label: 'Carriers', icon: TruckIcon, component: CarrierList },
  { id: 'orders', label: 'Order List', icon: ClipboardList, component: OrderList },
  { id: 'dispatch', label: 'Dispatch List', icon: Route, component: DispatchList },
  { id: 'tracing', label: 'Tracing', icon: MapPin, component: Tracing },
  { id: 'invoices', label: 'Invoices', icon: File, component: Invoices },
  { id: 'followup', label: 'Follow Up', icon: Bell, component: FollowUp },
];

export default function Layout() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const ActiveComponent = navigationItems.find(item => item.id === activeTab)?.component || Dashboard;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
        {/* Logo Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Truck className="text-white h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">EverFlown</h1>
              <p className="text-sm text-gray-500">Logistics</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                  isActive 
                    ? 'text-primary bg-blue-50 font-medium' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-gray-600 text-sm font-medium">
                {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}` 
                  : user?.email || 'User'
                }
              </p>
              <p className="text-xs text-gray-500">{user?.role || 'Admin'}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              className="text-gray-400 hover:text-gray-600"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <ActiveComponent />
      </div>
    </div>
  );
}
