import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";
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
import UserManagement from "../pages/UserManagement";
import { getUserPermissions } from "../lib/acl";

// Configuration: Enable/Disable Modules - Version 2.0
const MODULE_CONFIG = {
  dashboard: true,    // Always enabled
  leads: true,        // Core module
  customers: true,    // Core module  
  orders: true,       // Core module
  carriers: false,    // DISABLED - Should show "Coming Soon"
  dispatch: false,    // DISABLED - Should show "Coming Soon"
  tracing: false,     // DISABLED - Should show "Coming Soon"
  invoices: false,    // DISABLED - Should show "Coming Soon"
  followup: false,    // DISABLED - Should show "Coming Soon"
  users: false,       // DISABLED - Should show "Coming Soon"
};

console.log('MODULE_CONFIG loaded:', MODULE_CONFIG);

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3, component: Dashboard, enabled: MODULE_CONFIG.dashboard },
  { id: 'leads', label: 'Leads & Quotes', icon: UserPlus, component: LeadsQuotes, enabled: MODULE_CONFIG.leads },
  { id: 'customers', label: 'Customer List', icon: Users, component: CustomerList, enabled: MODULE_CONFIG.customers },
  { id: 'orders', label: 'Order List', icon: ClipboardList, component: OrderList, enabled: MODULE_CONFIG.orders },
  { id: 'carriers', label: 'Carriers', icon: TruckIcon, component: CarrierList, enabled: MODULE_CONFIG.carriers },
  { id: 'dispatch', label: 'Dispatch List', icon: Route, component: DispatchList, enabled: MODULE_CONFIG.dispatch },
  { id: 'tracing', label: 'Tracing', icon: MapPin, component: Tracing, enabled: MODULE_CONFIG.tracing },
  { id: 'invoices', label: 'Invoices', icon: File, component: Invoices, enabled: MODULE_CONFIG.invoices },
  { id: 'followup', label: 'Follow Up', icon: Bell, component: FollowUp, enabled: MODULE_CONFIG.followup },
  { id: 'users', label: 'User Management', icon: Settings, component: UserManagement, enabled: MODULE_CONFIG.users, requiresAdmin: true },
];

export default function Layout() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const permissions = getUserPermissions(user);
  
  // Filter navigation items based on user permissions and enabled state
  const filteredNavigationItems = navigationItems.filter(item => {
    if (item.requiresAdmin) {
      return permissions.canManageUsers;
    }
    return true; // Show all items (enabled and disabled)
  });
  
  // Get active component, fallback to Dashboard if disabled or not found
  const activeItem = filteredNavigationItems.find(item => item.id === activeTab);
  const ActiveComponent = (activeItem && activeItem.enabled) ? activeItem.component : Dashboard;

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <div className="w-64 bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-700 flex flex-col">
        {/* Logo Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Truck className="text-white h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">EverFlown</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Logistics</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Debug Info */}
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800">
          <div className="text-xs text-yellow-800 dark:text-yellow-200">
            <div>Debug: Module Config Status</div>
            <div>Dashboard: {MODULE_CONFIG.dashboard ? 'ON' : 'OFF'}</div>
            <div>Carriers: {MODULE_CONFIG.carriers ? 'ON' : 'OFF'}</div>
            <div>Dispatch: {MODULE_CONFIG.dispatch ? 'ON' : 'OFF'}</div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {filteredNavigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isEnabled = item.enabled;
            
            // Debug: Log each item's state
            console.log(`Navigation item: ${item.id}, enabled: ${isEnabled}, config: ${MODULE_CONFIG[item.id as keyof typeof MODULE_CONFIG]}`);
            
            // Force debug - if carriers is disabled, this should show in console
            if (item.id === 'carriers') {
              console.log('CARRIERS DEBUG:', {
                id: item.id,
                enabled: isEnabled,
                moduleConfig: MODULE_CONFIG.carriers,
                shouldBeDisabled: !MODULE_CONFIG.carriers
              });
            }
            
            return (
              <button
                key={item.id}
                onClick={isEnabled ? () => setActiveTab(item.id) : undefined}
                disabled={!isEnabled}
                className={`flex items-center justify-between space-x-3 px-4 py-3 w-full text-left rounded-lg transition-colors ${
                  !isEnabled 
                    ? 'text-gray-300 dark:text-gray-700 cursor-not-allowed opacity-40 bg-gray-100 dark:bg-gray-800' 
                    : isActive 
                      ? 'text-primary bg-blue-50 dark:bg-blue-900/20 font-medium' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
                style={!isEnabled ? { pointerEvents: 'none' } : {}}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-5 h-5 ${!isEnabled ? 'text-gray-300 dark:text-gray-700' : ''}`} />
                  <span className={!isEnabled ? 'text-gray-300 dark:text-gray-700' : ''}>{item.label}</span>
                  {/* Debug display */}
                  <span className="text-xs text-gray-500">[{isEnabled ? 'ON' : 'OFF'}]</span>
                </div>
                {!isEnabled ? (
                  <span className="text-xs bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 px-2 py-1 rounded-full font-medium">
                    🚧 Disabled
                  </span>
                ) : (
                  <span className="text-xs bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 px-2 py-1 rounded-full font-medium">
                    ✓ Active
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
              <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">
                {(user as any)?.firstName?.charAt(0) || (user as any)?.email?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {(user as any)?.firstName && (user as any)?.lastName 
                  ? `${(user as any).firstName} ${(user as any).lastName}` 
                  : (user as any)?.email || 'User'
                }
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{(user as any)?.role || 'Admin'}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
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
