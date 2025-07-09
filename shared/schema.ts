import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  decimal,
  date,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table with username/password authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  username: varchar("username").unique().notNull(),
  password: varchar("password").notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user").notNull(), // admin, broker, user
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactPerson: text("contact_person").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  shipperCity: text("shipper_city"),
  shipperState: text("shipper_state"),
  consigneeCity: text("consignee_city"),
  consigneeState: text("consignee_state"),
  pickupDate: date("pickup_date"),
  equipmentType: text("equipment_type"),
  notes: text("notes"),
  status: text("status").default("new").notNull(), // new, contacted, quoted, won, lost
  followUpDate: date("follow_up_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
  updatedBy: varchar("updated_by").references(() => users.id),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactPerson: text("contact_person").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  billingAddress: text("billing_address"),
  billingCity: text("billing_city"),
  billingState: text("billing_state"),
  billingZipCode: text("billing_zip_code"),
  creditLimit: decimal("credit_limit", { precision: 10, scale: 2 }),
  paymentTerms: text("payment_terms").default("Net 30"),
  specialInstructions: text("special_instructions"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
  updatedBy: varchar("updated_by").references(() => users.id),
});

export const carriers = pgTable("carriers", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactPerson: text("contact_person").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  mcNumber: text("mc_number"),
  dotNumber: text("dot_number"),
  insuranceExpiry: date("insurance_expiry"),
  w9OnFile: boolean("w9_on_file").default(false),
  performanceRating: decimal("performance_rating", { precision: 3, scale: 2 }).default("0.00"),
  preferredLanes: text("preferred_lanes"),
  equipmentTypes: text("equipment_types"),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
  updatedBy: varchar("updated_by").references(() => users.id),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  purchaseOrder: text("purchase_order"),
  customerId: integer("customer_id").references(() => customers.id),
  leadId: integer("lead_id").references(() => leads.id),
  shipperCompany: text("shipper_company"),
  shipperAddress: text("shipper_address").notNull(),
  shipperCity: text("shipper_city").notNull(),
  shipperState: text("shipper_state").notNull(),
  shipperZipCode: text("shipper_zip_code"),
  consigneeCompany: text("consignee_company"),
  consigneeAddress: text("consignee_address").notNull(),
  consigneeCity: text("consignee_city").notNull(),
  consigneeState: text("consignee_state").notNull(),
  consigneeZipCode: text("consignee_zip_code"),
  pickupDate: date("pickup_date").notNull(),
  deliveryDate: date("delivery_date"),
  equipmentType: text("equipment_type").notNull(),
  weight: text("weight"), // Changed to text to avoid validation issues
  commodity: text("commodity"),
  rate: decimal("rate", { precision: 10, scale: 2 }).notNull(), // Simplified name
  status: text("status").default("pending").notNull(), // pending, in_transit, delivered, cancelled
  specialInstructions: text("special_instructions"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
  updatedBy: varchar("updated_by").references(() => users.id),
});

// Order stops table for multiple pickups and dropoffs
export const orderStops = pgTable("order_stops", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  stopType: text("stop_type").notNull(), // 'pickup' or 'dropoff'
  stopNumber: integer("stop_number").notNull(), // sequence number
  companyName: text("company_name"),
  contactPerson: text("contact_person"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code"),
  scheduledDate: date("scheduled_date"),
  actualDate: date("actual_date"),
  status: text("status").default("pending"), // pending, completed, failed
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
  updatedBy: varchar("updated_by").references(() => users.id),
});

export const dispatches = pgTable("dispatches", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id),
  carrierId: integer("carrier_id").references(() => carriers.id),
  carrierRate: decimal("carrier_rate", { precision: 10, scale: 2 }).notNull(),
  driverName: text("driver_name"),
  driverPhone: text("driver_phone"),
  truckNumber: text("truck_number"),
  trailerNumber: text("trailer_number"),
  status: text("status").default("assigned").notNull(), // assigned, accepted, picked_up, in_transit, delivered
  rateConfirmationSent: boolean("rate_confirmation_sent").default(false),
  rateConfirmationSigned: boolean("rate_confirmation_signed").default(false),
  estimatedPickupTime: timestamp("estimated_pickup_time"),
  actualPickupTime: timestamp("actual_pickup_time"),
  estimatedDeliveryTime: timestamp("estimated_delivery_time"),
  actualDeliveryTime: timestamp("actual_delivery_time"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const quotes = pgTable("quotes", {
  id: serial("id").primaryKey(),
  quoteNumber: text("quote_number").notNull().unique(),
  leadId: integer("lead_id").references(() => leads.id),
  customerId: integer("customer_id").references(() => customers.id),
  originCity: text("origin_city").notNull(),
  originState: text("origin_state").notNull(),
  destinationCity: text("destination_city").notNull(),
  destinationState: text("destination_state").notNull(),
  pickupDate: text("pickup_date"),
  deliveryDate: text("delivery_date"),
  equipmentType: text("equipment_type").notNull(),
  weight: decimal("weight", { precision: 10, scale: 2 }),
  distance: decimal("distance", { precision: 10, scale: 2 }),
  commodity: text("commodity"),
  quotedRate: decimal("quoted_rate", { precision: 10, scale: 2 }).notNull(),
  validUntil: text("valid_until").notNull(),
  status: text("status").default("draft").notNull(), // draft, sent, accepted, rejected, expired
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  invoiceNumber: text("invoice_number").notNull().unique(),
  type: text("type").notNull(), // customer, carrier
  customerId: integer("customer_id").references(() => customers.id),
  carrierId: integer("carrier_id").references(() => carriers.id),
  orderId: integer("order_id").references(() => orders.id),
  dispatchId: integer("dispatch_id").references(() => dispatches.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").default("draft").notNull(), // draft, sent, paid, overdue
  dueDate: date("due_date").notNull(),
  paidDate: date("paid_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const followUps = pgTable("follow_ups", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // call, email, task, meeting
  leadId: integer("lead_id").references(() => leads.id),
  customerId: integer("customer_id").references(() => customers.id),
  carrierId: integer("carrier_id").references(() => carriers.id),
  orderId: integer("order_id").references(() => orders.id),
  dueDate: timestamp("due_date").notNull(),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  priority: text("priority").default("medium").notNull(), // low, medium, high, urgent
  assignedTo: varchar("assigned_to").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  priority: varchar("priority").default("medium"), // low, medium, high, urgent
  category: varchar("category").default("system"), // system, order, quote, dispatch, invoice, followup, deadline
  read: boolean("read").default(false),
  readAt: timestamp("read_at"),
  actionUrl: text("action_url"),
  actionText: varchar("action_text"),
  context: jsonb("context"), // Additional context data
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const leadsRelations = relations(leads, ({ many }) => ({
  quotes: many(quotes),
  orders: many(orders),
  followUps: many(followUps),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
  quotes: many(quotes),
  invoices: many(invoices),
  followUps: many(followUps),
}));

export const carriersRelations = relations(carriers, ({ many }) => ({
  dispatches: many(dispatches),
  invoices: many(invoices),
  followUps: many(followUps),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  lead: one(leads, {
    fields: [orders.leadId],
    references: [leads.id],
  }),
  dispatch: one(dispatches),
  invoices: many(invoices),
  followUps: many(followUps),
  orderStops: many(orderStops),
}));

export const orderStopsRelations = relations(orderStops, ({ one }) => ({
  order: one(orders, {
    fields: [orderStops.orderId],
    references: [orders.id],
  }),
}));

export const dispatchesRelations = relations(dispatches, ({ one, many }) => ({
  order: one(orders, {
    fields: [dispatches.orderId],
    references: [orders.id],
  }),
  carrier: one(carriers, {
    fields: [dispatches.carrierId],
    references: [carriers.id],
  }),
  invoices: many(invoices),
}));

export const quotesRelations = relations(quotes, ({ one }) => ({
  lead: one(leads, {
    fields: [quotes.leadId],
    references: [leads.id],
  }),
  customer: one(customers, {
    fields: [quotes.customerId],
    references: [customers.id],
  }),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  customer: one(customers, {
    fields: [invoices.customerId],
    references: [customers.id],
  }),
  carrier: one(carriers, {
    fields: [invoices.carrierId],
    references: [carriers.id],
  }),
  order: one(orders, {
    fields: [invoices.orderId],
    references: [orders.id],
  }),
  dispatch: one(dispatches, {
    fields: [invoices.dispatchId],
    references: [dispatches.id],
  }),
}));

export const followUpsRelations = relations(followUps, ({ one }) => ({
  lead: one(leads, {
    fields: [followUps.leadId],
    references: [leads.id],
  }),
  customer: one(customers, {
    fields: [followUps.customerId],
    references: [customers.id],
  }),
  carrier: one(carriers, {
    fields: [followUps.carrierId],
    references: [carriers.id],
  }),
  order: one(orders, {
    fields: [followUps.orderId],
    references: [orders.id],
  }),
  assignedUser: one(users, {
    fields: [followUps.assignedTo],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

// Insert Schemas with Enhanced Validations
export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  companyName: z.string().min(2, "Company name must be at least 2 characters").max(100, "Company name must be less than 100 characters"),
  contactPerson: z.string().min(2, "Contact person must be at least 2 characters").max(50, "Contact person must be less than 50 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 characters").max(20, "Phone number must be less than 20 characters"),
  shipperCity: z.string().optional(),
  shipperState: z.string().optional(),
  consigneeCity: z.string().optional(),
  consigneeState: z.string().optional(),
  notes: z.string().max(500, "Notes must be less than 500 characters").optional(),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCarrierSchema = createInsertSchema(carriers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  leadId: z.number().optional().nullable(),
  shipperEmail: z.string().email("Please enter a valid email address").optional().or(z.literal("")).or(z.null()),
  consigneeEmail: z.string().email("Please enter a valid email address").optional().or(z.literal("")).or(z.null()),
  shipperState: z.string().max(2, "State must be 2 characters").transform((val) => val ? val.toUpperCase() : "").optional().or(z.literal("")),
  consigneeState: z.string().max(2, "State must be 2 characters").transform((val) => val ? val.toUpperCase() : "").optional().or(z.literal("")),
  rate: z.union([z.number(), z.string()]).transform((val) => typeof val === 'string' ? parseFloat(val) : val).pipe(z.number().min(0, "Rate must be greater than or equal to 0")),
  weight: z.string().optional(),
});

export const insertOrderStopSchema = createInsertSchema(orderStops).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDispatchSchema = createInsertSchema(dispatches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuoteSchema = createInsertSchema(quotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFollowUpSchema = createInsertSchema(followUps).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;
export type InsertCarrier = z.infer<typeof insertCarrierSchema>;
export type Carrier = typeof carriers.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export type InsertOrderStop = z.infer<typeof insertOrderStopSchema>;
export type OrderStop = typeof orderStops.$inferSelect;
export type InsertDispatch = z.infer<typeof insertDispatchSchema>;
export type Dispatch = typeof dispatches.$inferSelect;
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotes.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InsertFollowUp = z.infer<typeof insertFollowUpSchema>;
export type FollowUp = typeof followUps.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
