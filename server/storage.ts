import {
  users,
  leads,
  customers,
  carriers,
  orders,
  dispatches,
  quotes,
  invoices,
  followUps,
  orderStops,
  notifications,
  type User,
  type UpsertUser,
  type Lead,
  type InsertLead,
  type Customer,
  type InsertCustomer,
  type Carrier,
  type InsertCarrier,
  type Order,
  type InsertOrder,
  type Dispatch,
  type InsertDispatch,
  type Quote,
  type InsertQuote,
  type Invoice,
  type InsertInvoice,
  type FollowUp,
  type InsertFollowUp,
  type OrderStop,
  type InsertOrderStop,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sql, and, or, like, ilike } from "drizzle-orm";
import connectPg from "connect-pg-simple";
import session from "express-session";

export interface IStorage {
  // User operations (username/password auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, user: Partial<UpsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  sessionStore: any;

  // Lead operations
  createLead(lead: InsertLead): Promise<Lead>;
  getLeads(): Promise<Lead[]>;
  getLead(id: number): Promise<Lead | undefined>;
  updateLead(id: number, lead: Partial<InsertLead>): Promise<Lead>;
  deleteLead(id: number): Promise<void>;

  // Customer operations
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: number): Promise<Customer | undefined>;
  updateCustomer(id: number, customer: Partial<InsertCustomer>): Promise<Customer>;
  deleteCustomer(id: number): Promise<void>;

  // Carrier operations
  createCarrier(carrier: InsertCarrier): Promise<Carrier>;
  getCarriers(): Promise<Carrier[]>;
  getCarrier(id: number): Promise<Carrier | undefined>;
  updateCarrier(id: number, carrier: Partial<InsertCarrier>): Promise<Carrier>;
  deleteCarrier(id: number): Promise<void>;

  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrders(): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  updateOrder(id: number, order: Partial<InsertOrder>): Promise<Order>;
  deleteOrder(id: number): Promise<void>;
  getOrdersWithDetails(): Promise<any[]>;

  // Order stops operations
  createOrderStop(orderStop: InsertOrderStop): Promise<OrderStop>;
  getOrderStops(orderId: number): Promise<OrderStop[]>;
  getOrderStop(id: number): Promise<OrderStop | undefined>;
  updateOrderStop(id: number, orderStop: Partial<InsertOrderStop>): Promise<OrderStop>;
  deleteOrderStop(id: number): Promise<void>;
  updateOrderStopStatus(id: number, status: string, actualDate?: string): Promise<OrderStop>;

  // Dispatch operations
  createDispatch(dispatch: InsertDispatch): Promise<Dispatch>;
  getDispatches(): Promise<Dispatch[]>;
  getDispatch(id: number): Promise<Dispatch | undefined>;
  updateDispatch(id: number, dispatch: Partial<InsertDispatch>): Promise<Dispatch>;
  deleteDispatch(id: number): Promise<void>;
  getDispatchesWithDetails(): Promise<any[]>;

  // Quote operations
  createQuote(quote: InsertQuote): Promise<Quote>;
  getQuotes(): Promise<Quote[]>;
  getQuote(id: number): Promise<Quote | undefined>;
  updateQuote(id: number, quote: Partial<InsertQuote>): Promise<Quote>;
  deleteQuote(id: number): Promise<void>;

  // Invoice operations
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: number): Promise<Invoice | undefined>;
  updateInvoice(id: number, invoice: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: number): Promise<void>;

  // Follow-up operations
  createFollowUp(followUp: InsertFollowUp): Promise<FollowUp>;
  getFollowUps(): Promise<FollowUp[]>;
  getFollowUp(id: number): Promise<FollowUp | undefined>;
  updateFollowUp(id: number, followUp: Partial<InsertFollowUp>): Promise<FollowUp>;
  deleteFollowUp(id: number): Promise<void>;
  getUrgentFollowUps(): Promise<FollowUp[]>;

  // Dashboard statistics
  getDashboardStats(): Promise<any>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string, limit?: number): Promise<Notification[]>;
  getUnreadNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: number): Promise<Notification>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  deleteNotification(id: number): Promise<void>;
  getNotificationsByPriority(userId: string, priority: string): Promise<Notification[]>;
  getNotificationsByCategory(userId: string, category: string): Promise<Notification[]>;
  cleanupExpiredNotifications(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    const PostgresSessionStore = connectPg(session);
    this.sessionStore = new PostgresSessionStore({
      conString: process.env.DATABASE_URL,
      createTableIfMissing: false, // Don't try to create tables/indexes
      errorLog: () => {}, // Suppress harmless "relation already exists" warnings
    });
  }

  // User operations (username/password auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.createdAt);
  }

  async updateUser(id: string, userData: Partial<UpsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...userData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Lead operations
  async createLead(lead: InsertLead): Promise<Lead> {
    const [newLead] = await db.insert(leads).values(lead).returning();
    return newLead;
  }

  async getLeads(): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async getLead(id: number): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async updateLead(id: number, lead: Partial<InsertLead>): Promise<Lead> {
    const [updatedLead] = await db
      .update(leads)
      .set({ ...lead, updatedAt: new Date() })
      .where(eq(leads.id, id))
      .returning();
    return updatedLead;
  }

  async deleteLead(id: number): Promise<void> {
    // Delete follow-ups first
    await db.delete(followUps).where(eq(followUps.leadId, id));
    
    // Delete quotes
    await db.delete(quotes).where(eq(quotes.leadId, id));
    
    // Update orders to remove lead reference
    await db.update(orders).set({ leadId: null }).where(eq(orders.leadId, id));
    
    // Finally delete the lead
    await db.delete(leads).where(eq(leads.id, id));
  }

  // Customer operations
  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(desc(customers.createdAt));
  }

  async getCustomer(id: number): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async updateCustomer(id: number, customer: Partial<InsertCustomer>): Promise<Customer> {
    const [updatedCustomer] = await db
      .update(customers)
      .set({ ...customer, updatedAt: new Date() })
      .where(eq(customers.id, id))
      .returning();
    return updatedCustomer;
  }

  async deleteCustomer(id: number): Promise<void> {
    // Get all associated orders
    const associatedOrders = await db.select().from(orders).where(eq(orders.customerId, id));
    
    // Delete each order (this will cascade to dispatches and invoices)
    for (const order of associatedOrders) {
      await this.deleteOrder(order.id);
    }
    
    // Delete remaining customer invoices
    await db.delete(invoices).where(eq(invoices.customerId, id));
    
    // Delete customer quotes
    await db.delete(quotes).where(eq(quotes.customerId, id));
    
    // Delete customer follow-ups
    await db.delete(followUps).where(eq(followUps.customerId, id));
    
    // Finally delete the customer
    await db.delete(customers).where(eq(customers.id, id));
  }

  // Carrier operations
  async createCarrier(carrier: InsertCarrier): Promise<Carrier> {
    const [newCarrier] = await db.insert(carriers).values(carrier).returning();
    return newCarrier;
  }

  async getCarriers(): Promise<Carrier[]> {
    return await db.select().from(carriers).orderBy(desc(carriers.createdAt));
  }

  async getCarrier(id: number): Promise<Carrier | undefined> {
    const [carrier] = await db.select().from(carriers).where(eq(carriers.id, id));
    return carrier;
  }

  async updateCarrier(id: number, carrier: Partial<InsertCarrier>): Promise<Carrier> {
    const [updatedCarrier] = await db
      .update(carriers)
      .set({ ...carrier, updatedAt: new Date() })
      .where(eq(carriers.id, id))
      .returning();
    return updatedCarrier;
  }

  async deleteCarrier(id: number): Promise<void> {
    await db.delete(carriers).where(eq(carriers.id, id));
  }

  // Order operations
  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async updateOrder(id: number, order: Partial<InsertOrder>): Promise<Order> {
    // Clean empty date strings to prevent database errors
    const cleanOrder = { ...order };
    if (cleanOrder.pickupDate === '') cleanOrder.pickupDate = null as any;
    if (cleanOrder.deliveryDate === '') cleanOrder.deliveryDate = null as any;
    
    const [updatedOrder] = await db
      .update(orders)
      .set({ ...cleanOrder, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  async deleteOrder(id: number): Promise<void> {
    try {
      // Delete in reverse foreign key order to avoid constraint violations
      console.log(`Deleting order ${id} and all related records...`);
      
      // 1. First, get all dispatches for this order
      const orderDispatches = await db.select({ id: dispatches.id })
        .from(dispatches)
        .where(eq(dispatches.orderId, id));
      
      console.log(`Found ${orderDispatches.length} dispatches for order ${id}`);
      
      // 2. Delete invoices that reference these dispatches
      for (const dispatch of orderDispatches) {
        const deletedInvoices = await db.delete(invoices)
          .where(eq(invoices.dispatchId, dispatch.id))
          .returning({ id: invoices.id });
        console.log(`Deleted ${deletedInvoices.length} invoices for dispatch ${dispatch.id}`);
      }
      
      // 3. Delete invoices that directly reference the order
      const deletedOrderInvoices = await db.delete(invoices)
        .where(eq(invoices.orderId, id))
        .returning({ id: invoices.id });
      console.log(`Deleted ${deletedOrderInvoices.length} direct order invoices`);
      
      // 4. Delete order stops related to this order
      const deletedOrderStops = await db.delete(orderStops)
        .where(eq(orderStops.orderId, id))
        .returning({ id: orderStops.id });
      console.log(`Deleted ${deletedOrderStops.length} order stops`);
      
      // 5. Delete follow-ups related to this order
      const deletedFollowUps = await db.delete(followUps)
        .where(eq(followUps.orderId, id))
        .returning({ id: followUps.id });
      console.log(`Deleted ${deletedFollowUps.length} follow-ups`);
      
      // 6. Delete dispatches for this order
      const deletedDispatches = await db.delete(dispatches)
        .where(eq(dispatches.orderId, id))
        .returning({ id: dispatches.id });
      console.log(`Deleted ${deletedDispatches.length} dispatches`);
      
      // 7. Finally, delete the order itself
      const deletedOrder = await db.delete(orders)
        .where(eq(orders.id, id))
        .returning({ id: orders.id });
      
      if (deletedOrder.length > 0) {
        console.log(`Successfully deleted order ${id}`);
      } else {
        console.log(`Order ${id} not found or already deleted`);
      }
      
    } catch (error) {
      console.error(`Error deleting order ${id}:`, error);
      throw error;
    }
  }

  async getOrdersWithDetails(): Promise<any[]> {
    return await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: customers.companyName,
        shipperCity: orders.shipperCity,
        shipperState: orders.shipperState,
        consigneeCity: orders.consigneeCity,
        consigneeState: orders.consigneeState,
        pickupDate: orders.pickupDate,
        deliveryDate: orders.deliveryDate,
        status: orders.status,
        rate: orders.rate,
        equipmentType: orders.equipmentType,
        commodity: orders.commodity,
        weight: orders.weight,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .orderBy(desc(orders.createdAt));
  }

  // Order stops operations
  async createOrderStop(orderStopData: InsertOrderStop): Promise<OrderStop> {
    const [orderStop] = await db
      .insert(orderStops)
      .values(orderStopData)
      .returning();
    return orderStop;
  }

  async getOrderStops(orderId: number): Promise<OrderStop[]> {
    const orderStopsData = await db
      .select()
      .from(orderStops)
      .where(eq(orderStops.orderId, orderId))
      .orderBy(orderStops.stopNumber);
    return orderStopsData;
  }

  async getOrderStop(id: number): Promise<OrderStop | undefined> {
    const [orderStop] = await db
      .select()
      .from(orderStops)
      .where(eq(orderStops.id, id));
    return orderStop;
  }

  async updateOrderStop(id: number, orderStopData: Partial<InsertOrderStop>): Promise<OrderStop> {
    const [orderStop] = await db
      .update(orderStops)
      .set({ ...orderStopData, updatedAt: new Date() })
      .where(eq(orderStops.id, id))
      .returning();
    return orderStop;
  }

  async deleteOrderStop(id: number): Promise<void> {
    await db.delete(orderStops).where(eq(orderStops.id, id));
  }

  async updateOrderStopStatus(id: number, status: string, actualDate?: string): Promise<OrderStop> {
    const updateData: Partial<InsertOrderStop> = { 
      status, 
      updatedAt: new Date()
    };
    
    if (actualDate) {
      updateData.actualDate = actualDate;
    }

    const [orderStop] = await db
      .update(orderStops)
      .set(updateData)
      .where(eq(orderStops.id, id))
      .returning();
    return orderStop;
  }

  // Dispatch operations
  async createDispatch(dispatch: InsertDispatch): Promise<Dispatch> {
    const [newDispatch] = await db.insert(dispatches).values(dispatch).returning();
    return newDispatch;
  }

  async getDispatches(): Promise<Dispatch[]> {
    return await db.select().from(dispatches).orderBy(desc(dispatches.createdAt));
  }

  async getDispatch(id: number): Promise<Dispatch | undefined> {
    const [dispatch] = await db.select().from(dispatches).where(eq(dispatches.id, id));
    return dispatch;
  }

  async updateDispatch(id: number, dispatch: Partial<InsertDispatch>): Promise<Dispatch> {
    const [updatedDispatch] = await db
      .update(dispatches)
      .set({ ...dispatch, updatedAt: new Date() })
      .where(eq(dispatches.id, id))
      .returning();
    return updatedDispatch;
  }

  async deleteDispatch(id: number): Promise<void> {
    await db.delete(dispatches).where(eq(dispatches.id, id));
  }

  async getDispatchesWithDetails(): Promise<any[]> {
    return await db
      .select({
        id: dispatches.id,
        orderNumber: orders.orderNumber,
        customerName: customers.companyName,
        carrierName: carriers.companyName,
        driverName: dispatches.driverName,
        driverPhone: dispatches.driverPhone,
        originCity: orders.originCity,
        originState: orders.originState,
        destinationCity: orders.destinationCity,
        destinationState: orders.destinationState,
        status: dispatches.status,
        carrierRate: dispatches.carrierRate,
        estimatedPickupTime: dispatches.estimatedPickupTime,
        estimatedDeliveryTime: dispatches.estimatedDeliveryTime,
        createdAt: dispatches.createdAt,
      })
      .from(dispatches)
      .leftJoin(orders, eq(dispatches.orderId, orders.id))
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .leftJoin(carriers, eq(dispatches.carrierId, carriers.id))
      .orderBy(desc(dispatches.createdAt));
  }

  // Quote operations
  async createQuote(quote: InsertQuote): Promise<Quote> {
    const [newQuote] = await db.insert(quotes).values(quote).returning();
    return newQuote;
  }

  async getQuotes(): Promise<Quote[]> {
    return await db.select().from(quotes).orderBy(desc(quotes.createdAt));
  }

  async getQuote(id: number): Promise<Quote | undefined> {
    const [quote] = await db.select().from(quotes).where(eq(quotes.id, id));
    return quote;
  }

  async updateQuote(id: number, quote: Partial<InsertQuote>): Promise<Quote> {
    const [updatedQuote] = await db
      .update(quotes)
      .set({ ...quote, updatedAt: new Date() })
      .where(eq(quotes.id, id))
      .returning();
    return updatedQuote;
  }

  async deleteQuote(id: number): Promise<void> {
    await db.delete(quotes).where(eq(quotes.id, id));
  }

  // Invoice operations
  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const [newInvoice] = await db.insert(invoices).values(invoice).returning();
    return newInvoice;
  }

  async getInvoices(): Promise<Invoice[]> {
    return await db.select().from(invoices).orderBy(desc(invoices.createdAt));
  }

  async getInvoice(id: number): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice;
  }

  async updateInvoice(id: number, invoice: Partial<InsertInvoice>): Promise<Invoice> {
    const [updatedInvoice] = await db
      .update(invoices)
      .set({ ...invoice, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return updatedInvoice;
  }

  async deleteInvoice(id: number): Promise<void> {
    await db.delete(invoices).where(eq(invoices.id, id));
  }

  // Follow-up operations
  async createFollowUp(followUp: InsertFollowUp): Promise<FollowUp> {
    const [newFollowUp] = await db.insert(followUps).values(followUp).returning();
    return newFollowUp;
  }

  async getFollowUps(): Promise<FollowUp[]> {
    return await db.select().from(followUps).orderBy(desc(followUps.dueDate));
  }

  async getFollowUp(id: number): Promise<FollowUp | undefined> {
    const [followUp] = await db.select().from(followUps).where(eq(followUps.id, id));
    return followUp;
  }

  async updateFollowUp(id: number, followUp: Partial<InsertFollowUp>): Promise<FollowUp> {
    const [updatedFollowUp] = await db
      .update(followUps)
      .set({ ...followUp, updatedAt: new Date() })
      .where(eq(followUps.id, id))
      .returning();
    return updatedFollowUp;
  }

  async deleteFollowUp(id: number): Promise<void> {
    await db.delete(followUps).where(eq(followUps.id, id));
  }

  async getUrgentFollowUps(): Promise<FollowUp[]> {
    const now = new Date();
    return await db
      .select()
      .from(followUps)
      .where(
        and(
          eq(followUps.completed, false),
          sql`${followUps.dueDate} <= ${now}`
        )
      )
      .orderBy(desc(followUps.priority), followUps.dueDate);
  }

  // Dashboard statistics
  async getDashboardStats(): Promise<any> {
    const [activeOrdersCount] = await db
      .select({ count: count() })
      .from(orders)
      .where(or(eq(orders.status, "needs_truck"), eq(orders.status, "dispatched")));

    const [inTransitCount] = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, "in_transit"));

    const [pendingQuotesCount] = await db
      .select({ count: count() })
      .from(quotes)
      .where(eq(quotes.status, "pending"));

    const [revenueResult] = await db
      .select({
        revenue: sql<number>`COALESCE(SUM(CAST(${orders.rate} AS DECIMAL)), 0)`
      })
      .from(orders)
      .where(
        and(
          eq(orders.status, "delivered"),
          sql`EXTRACT(MONTH FROM ${orders.createdAt}) = EXTRACT(MONTH FROM CURRENT_DATE)`,
          sql`EXTRACT(YEAR FROM ${orders.createdAt}) = EXTRACT(YEAR FROM CURRENT_DATE)`
        )
      );

    return {
      activeOrders: activeOrdersCount.count,
      inTransit: inTransitCount.count,
      pendingQuotes: pendingQuotesCount.count,
      revenue: revenueResult.revenue || 0,
    };
  }

  // Notification operations
  async createNotification(notificationData: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values(notificationData)
      .returning();
    return notification;
  }

  async getNotifications(userId: string, limit: number = 20): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async getUnreadNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.read, false)
        )
      )
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(id: number): Promise<Notification> {
    const [notification] = await db
      .update(notifications)
      .set({ read: true, readAt: new Date() })
      .where(eq(notifications.id, id))
      .returning();
    return notification;
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true, readAt: new Date() })
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.read, false)
        )
      );
  }

  async deleteNotification(id: number): Promise<void> {
    await db.delete(notifications).where(eq(notifications.id, id));
  }

  async getNotificationsByPriority(userId: string, priority: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.priority, priority)
        )
      )
      .orderBy(desc(notifications.createdAt));
  }

  async getNotificationsByCategory(userId: string, category: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.category, category)
        )
      )
      .orderBy(desc(notifications.createdAt));
  }

  async cleanupExpiredNotifications(): Promise<void> {
    await db
      .delete(notifications)
      .where(
        and(
          sql`${notifications.expiresAt} IS NOT NULL`,
          sql`${notifications.expiresAt} < NOW()`
        )
      );
  }
}

export const storage = new DatabaseStorage();
