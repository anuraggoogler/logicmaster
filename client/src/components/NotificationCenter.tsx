import { useState } from "react";
import { Bell, X, Check, CheckCheck, Trash2, AlertCircle, Info, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { formatDistanceToNow } from "date-fns";
import type { Notification } from "@shared/schema";

const priorityColors = {
  low: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  urgent: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
};

const priorityIcons = {
  low: Info,
  medium: AlertCircle,
  high: AlertTriangle,
  urgent: AlertTriangle
};

const categoryColors = {
  system: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  order: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  quote: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  dispatch: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  invoice: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
  followup: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
  deadline: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
};

export default function NotificationCenter() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });

  const { data: unreadNotifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications/unread"],
    enabled: !!user,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PUT", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread"] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PUT", "/api/notifications/mark-all-read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread"] });
    },
  });

  const handleMarkAsRead = (notification: Notification) => {
    if (!notification.read) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const renderNotificationIcon = (priority: string) => {
    const IconComponent = priorityIcons[priority as keyof typeof priorityIcons] || Info;
    return <IconComponent className="h-4 w-4" />;
  };

  const renderNotification = (notification: Notification) => {
    return (
      <Card 
        key={notification.id} 
        className={`mb-2 transition-all hover:shadow-md ${
          !notification.read ? "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800" : ""
        }`}
      >
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {renderNotificationIcon(notification.priority)}
              <CardTitle className="text-sm font-medium">{notification.title}</CardTitle>
              <Badge className={`text-xs ${priorityColors[notification.priority as keyof typeof priorityColors]}`}>
                {notification.priority}
              </Badge>
              <Badge className={`text-xs ${categoryColors[notification.category as keyof typeof categoryColors]}`}>
                {notification.category}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              {!notification.read && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleMarkAsRead(notification)}
                  className="h-6 w-6 p-0"
                >
                  <Check className="h-3 w-3" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(notification.id)}
                className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <CardDescription className="text-sm mb-2">{notification.message}</CardDescription>
          {notification.actionUrl && (
            <Button 
              variant="outline" 
              size="sm" 
              className="mb-2"
              onClick={() => window.location.href = notification.actionUrl!}
            >
              {notification.actionText || "View Details"}
            </Button>
          )}
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
          </div>
        </CardContent>
      </Card>
    );
  };

  const urgentNotifications = notifications.filter(n => n.priority === "urgent");
  const highNotifications = notifications.filter(n => n.priority === "high");
  const mediumNotifications = notifications.filter(n => n.priority === "medium");
  const lowNotifications = notifications.filter(n => n.priority === "low");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadNotifications.length > 0 && (
            <Badge 
              className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs bg-red-500 text-white"
            >
              {unreadNotifications.length > 99 ? "99+" : unreadNotifications.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadNotifications.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                  className="text-xs"
                >
                  <CheckCheck className="h-3 w-3 mr-1" />
                  Mark All Read
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        
        <ScrollArea className="h-96">
          <div className="p-4">
            {notifications.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="urgent">Urgent</TabsTrigger>
                  <TabsTrigger value="high">High</TabsTrigger>
                  <TabsTrigger value="unread">Unread</TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="mt-4">
                  {notifications.map(renderNotification)}
                </TabsContent>
                
                <TabsContent value="urgent" className="mt-4">
                  {urgentNotifications.length > 0 ? (
                    urgentNotifications.map(renderNotification)
                  ) : (
                    <p className="text-center py-4 text-gray-500 dark:text-gray-400">
                      No urgent notifications
                    </p>
                  )}
                </TabsContent>
                
                <TabsContent value="high" className="mt-4">
                  {highNotifications.length > 0 ? (
                    highNotifications.map(renderNotification)
                  ) : (
                    <p className="text-center py-4 text-gray-500 dark:text-gray-400">
                      No high priority notifications
                    </p>
                  )}
                </TabsContent>
                
                <TabsContent value="unread" className="mt-4">
                  {unreadNotifications.length > 0 ? (
                    unreadNotifications.map(renderNotification)
                  ) : (
                    <p className="text-center py-4 text-gray-500 dark:text-gray-400">
                      No unread notifications
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}