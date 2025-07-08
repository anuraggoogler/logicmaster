import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import type { InsertNotification } from "@shared/schema";

export function useNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const createNotificationMutation = useMutation({
    mutationFn: async (notification: InsertNotification) => {
      await apiRequest("POST", "/api/notifications", notification);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread"] });
    },
  });

  const createNotification = (
    title: string,
    message: string,
    priority: "low" | "medium" | "high" | "urgent" = "medium",
    category: "system" | "order" | "quote" | "dispatch" | "invoice" | "followup" | "deadline" = "system",
    actionUrl?: string,
    actionText?: string,
    expiresAt?: Date
  ) => {
    if (!user) return;

    createNotificationMutation.mutate({
      userId: user.id,
      title,
      message,
      priority,
      category,
      actionUrl,
      actionText,
      expiresAt,
    });
  };

  // Predefined notification helpers
  const createOrderNotification = (orderId: number, customerName: string, type: "created" | "updated" | "delivered") => {
    const messages = {
      created: `New order created for ${customerName}`,
      updated: `Order updated for ${customerName}`,
      delivered: `Order delivered for ${customerName}`,
    };

    createNotification(
      `Order ${type}`,
      messages[type],
      type === "delivered" ? "low" : "medium",
      "order",
      `/orders/${orderId}`,
      "View Order"
    );
  };

  const createQuoteNotification = (quoteId: number, customerName: string, type: "created" | "accepted" | "expired") => {
    const messages = {
      created: `New quote created for ${customerName}`,
      accepted: `Quote accepted by ${customerName}`,
      expired: `Quote expired for ${customerName}`,
    };

    createNotification(
      `Quote ${type}`,
      messages[type],
      type === "expired" ? "high" : "medium",
      "quote",
      `/quotes/${quoteId}`,
      "View Quote"
    );
  };

  const createDispatchNotification = (dispatchId: number, carrierName: string, type: "assigned" | "pickup" | "delivered") => {
    const messages = {
      assigned: `Load assigned to ${carrierName}`,
      pickup: `Load picked up by ${carrierName}`,
      delivered: `Load delivered by ${carrierName}`,
    };

    createNotification(
      `Dispatch ${type}`,
      messages[type],
      type === "delivered" ? "low" : "medium",
      "dispatch",
      `/dispatches/${dispatchId}`,
      "View Dispatch"
    );
  };

  const createInvoiceNotification = (invoiceId: number, customerName: string, type: "created" | "paid" | "overdue") => {
    const messages = {
      created: `Invoice created for ${customerName}`,
      paid: `Invoice paid by ${customerName}`,
      overdue: `Invoice overdue for ${customerName}`,
    };

    createNotification(
      `Invoice ${type}`,
      messages[type],
      type === "overdue" ? "urgent" : "medium",
      "invoice",
      `/invoices/${invoiceId}`,
      "View Invoice"
    );
  };

  const createFollowUpNotification = (followUpId: number, customerName: string, dueDate: Date) => {
    const isOverdue = dueDate < new Date();
    
    createNotification(
      `Follow-up ${isOverdue ? "overdue" : "due"}`,
      `Follow-up ${isOverdue ? "overdue" : "due"} for ${customerName}`,
      isOverdue ? "urgent" : "high",
      "followup",
      `/followups/${followUpId}`,
      "View Follow-up"
    );
  };

  const createSystemNotification = (title: string, message: string, priority: "low" | "medium" | "high" | "urgent" = "medium") => {
    createNotification(title, message, priority, "system");
  };

  const createDeadlineNotification = (title: string, message: string, actionUrl?: string, actionText?: string) => {
    createNotification(title, message, "urgent", "deadline", actionUrl, actionText);
  };

  return {
    createNotification,
    createOrderNotification,
    createQuoteNotification,
    createDispatchNotification,
    createInvoiceNotification,
    createFollowUpNotification,
    createSystemNotification,
    createDeadlineNotification,
    isCreating: createNotificationMutation.isPending,
  };
}