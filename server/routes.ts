import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, requireRole, createDefaultAdmin, isAuthenticated, hashPassword } from "./auth";
import {
  insertLeadSchema,
  insertCustomerSchema,
  insertCarrierSchema,
  insertOrderSchema,
  insertDispatchSchema,
  insertQuoteSchema,
  insertInvoiceSchema,
  insertFollowUpSchema,
  insertUserSchema,
  insertOrderStopSchema,
  insertNotificationSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint for Docker
  app.get("/health", (req, res) => {
    res.status(200).json({ 
      status: "healthy", 
      timestamp: new Date().toISOString(),
      version: "1.0.0"
    });
  });

  // Create default admin user
  await createDefaultAdmin();
  
  // Auth middleware
  setupAuth(app);

  // Dashboard routes
  app.get("/api/dashboard/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Lead routes
  app.get("/api/leads", isAuthenticated, async (req, res) => {
    try {
      const leads = await storage.getLeads();
      res.json(leads);
    } catch (error) {
      console.error("Error fetching leads:", error);
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  app.post("/api/leads", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const leadData = insertLeadSchema.parse(req.body);
      console.log(`[AUDIT] User ${(req as any).user?.username} creating lead: ${leadData.companyName}`);
      const lead = await storage.createLead(leadData);
      res.status(201).json(lead);
    } catch (error) {
      console.error("Error creating lead:", error);
      res.status(400).json({ message: "Failed to create lead", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.get("/api/leads/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const lead = await storage.getLead(id);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      res.json(lead);
    } catch (error) {
      console.error("Error fetching lead:", error);
      res.status(500).json({ message: "Failed to fetch lead" });
    }
  });

  app.put("/api/leads/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const leadData = insertLeadSchema.partial().parse(req.body);
      const lead = await storage.updateLead(id, leadData);
      res.json(lead);
    } catch (error) {
      console.error("Error updating lead:", error);
      res.status(400).json({ message: "Failed to update lead" });
    }
  });

  app.delete("/api/leads/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteLead(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting lead:", error);
      res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  // Customer routes
  app.get("/api/customers", isAuthenticated, async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.post("/api/customers", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const customerData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(customerData);
      res.status(201).json(customer);
    } catch (error) {
      console.error("Error creating customer:", error);
      res.status(400).json({ message: "Failed to create customer" });
    }
  });

  app.get("/api/customers/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const customer = await storage.getCustomer(id);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      console.error("Error fetching customer:", error);
      res.status(500).json({ message: "Failed to fetch customer" });
    }
  });

  app.put("/api/customers/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const customerData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(id, customerData);
      res.json(customer);
    } catch (error) {
      console.error("Error updating customer:", error);
      res.status(400).json({ message: "Failed to update customer" });
    }
  });

  app.delete("/api/customers/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteCustomer(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting customer:", error);
      res.status(500).json({ message: "Failed to delete customer" });
    }
  });

  // Carrier routes
  app.get("/api/carriers", isAuthenticated, async (req, res) => {
    try {
      const carriers = await storage.getCarriers();
      res.json(carriers);
    } catch (error) {
      console.error("Error fetching carriers:", error);
      res.status(500).json({ message: "Failed to fetch carriers" });
    }
  });

  app.post("/api/carriers", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const carrierData = insertCarrierSchema.parse(req.body);
      const carrier = await storage.createCarrier(carrierData);
      res.status(201).json(carrier);
    } catch (error) {
      console.error("Error creating carrier:", error);
      res.status(400).json({ message: "Failed to create carrier" });
    }
  });

  app.get("/api/carriers/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const carrier = await storage.getCarrier(id);
      if (!carrier) {
        return res.status(404).json({ message: "Carrier not found" });
      }
      res.json(carrier);
    } catch (error) {
      console.error("Error fetching carrier:", error);
      res.status(500).json({ message: "Failed to fetch carrier" });
    }
  });

  app.put("/api/carriers/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const carrierData = insertCarrierSchema.partial().parse(req.body);
      const carrier = await storage.updateCarrier(id, carrierData);
      res.json(carrier);
    } catch (error) {
      console.error("Error updating carrier:", error);
      res.status(400).json({ message: "Failed to update carrier" });
    }
  });

  app.delete("/api/carriers/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      console.log(`[AUDIT] User ${(req as any).user?.username} deleting carrier ${id}`);
      await storage.deleteCarrier(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting carrier:", error);
      res.status(500).json({ message: "Failed to delete carrier" });
    }
  });

  // Order routes
  app.get("/api/orders", isAuthenticated, async (req, res) => {
    try {
      const orders = await storage.getOrdersWithDetails();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post("/api/orders", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      // Pre-process the request data
      const rawData = req.body;
      
      // Convert string IDs to numbers and handle empty values
      if (rawData.customerId && typeof rawData.customerId === 'string') {
        rawData.customerId = parseInt(rawData.customerId) || null;
      }
      if (rawData.leadId && typeof rawData.leadId === 'string') {
        rawData.leadId = parseInt(rawData.leadId) || null;
      }
      
      // Validate foreign key references BEFORE parsing with Zod
      if (rawData.customerId) {
        const customer = await storage.getCustomer(rawData.customerId);
        if (!customer) {
          return res.status(400).json({ message: "Invalid customer ID - customer does not exist" });
        }
      }
      
      // Ensure leadId is null if not provided or invalid
      if (rawData.leadId === undefined || rawData.leadId === null || rawData.leadId === '') {
        rawData.leadId = null;
      } else if (rawData.leadId) {
        const lead = await storage.getLead(rawData.leadId);
        if (!lead) {
          console.log(`Lead ID ${rawData.leadId} not found, setting to null`);
          rawData.leadId = null; // Set to null if lead doesn't exist
        }
      }
      
      // Transform and validate the data
      const transformedData = {
        ...rawData,
        weight: rawData.weight ? rawData.weight.toString() : null,
        rate: rawData.rate ? rawData.rate.toString() : null,
        // Map origin/destination to shipper/consignee if needed
        shipperCity: rawData.originCity || rawData.shipperCity,
        shipperState: rawData.originState || rawData.shipperState,
        consigneeCity: rawData.destinationCity || rawData.consigneeCity,
        consigneeState: rawData.destinationState || rawData.consigneeState,
      };
      
      // Remove old field names if they exist
      delete transformedData.originCity;
      delete transformedData.originState;
      delete transformedData.destinationCity;
      delete transformedData.destinationState;
      
      const orderData = insertOrderSchema.parse(transformedData);
      console.log(`[AUDIT] User ${(req as any).user?.username} creating order:`, orderData);
      
      const order = await storage.createOrder(orderData);
      
      // If order is created from a quote, update quote status to 'accepted'
      if (orderData.leadId) {
        const quotes = await storage.getQuotes();
        const relatedQuote = quotes.find(q => q.leadId === orderData.leadId);
        if (relatedQuote) {
          await storage.updateQuote(relatedQuote.id, { status: 'accepted' });
        }
      }
      
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(400).json({ message: "Failed to create order", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.get("/api/orders/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const order = await storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  app.put("/api/orders/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Transform and validate the data
      const transformedData = {
        ...req.body,
        weight: req.body.weight ? req.body.weight.toString() : null,
        rate: req.body.rate ? req.body.rate.toString() : null,
        // Map origin/destination to shipper/consignee if needed
        shipperCity: req.body.originCity || req.body.shipperCity,
        shipperState: req.body.originState || req.body.shipperState,
        consigneeCity: req.body.destinationCity || req.body.consigneeCity,
        consigneeState: req.body.destinationState || req.body.consigneeState,
      };
      
      // Remove old field names if they exist
      delete transformedData.originCity;
      delete transformedData.originState;
      delete transformedData.destinationCity;
      delete transformedData.destinationState;
      
      const orderData = insertOrderSchema.partial().parse(transformedData);
      const order = await storage.updateOrder(id, orderData);
      res.json(order);
    } catch (error) {
      console.error("Error updating order:", error);
      res.status(400).json({ message: "Failed to update order", error: error.message });
    }
  });

  app.delete("/api/orders/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteOrder(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting order:", error);
      res.status(500).json({ message: "Failed to delete order" });
    }
  });

  // Order stops routes
  app.get("/api/orders/:orderId/stops", isAuthenticated, async (req, res) => {
    try {
      const orderId = parseInt(req.params.orderId);
      const orderStops = await storage.getOrderStops(orderId);
      res.json(orderStops);
    } catch (error) {
      console.error("Error fetching order stops:", error);
      res.status(500).json({ message: "Failed to fetch order stops" });
    }
  });

  app.post("/api/orders/:orderId/stops", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const orderId = parseInt(req.params.orderId);
      console.log(`Creating order stop for order ${orderId}:`, req.body);
      const orderStopData = insertOrderStopSchema.parse({ ...req.body, orderId });
      console.log(`Parsed order stop data:`, orderStopData);
      const orderStop = await storage.createOrderStop(orderStopData);
      console.log(`Created order stop:`, orderStop);
      res.status(201).json(orderStop);
    } catch (error) {
      console.error("Error creating order stop:", error);
      if (error instanceof Error) {
        console.error("Error details:", error.message);
      }
      res.status(400).json({ message: "Failed to create order stop", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.get("/api/order-stops/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const orderStop = await storage.getOrderStop(id);
      if (!orderStop) {
        return res.status(404).json({ message: "Order stop not found" });
      }
      res.json(orderStop);
    } catch (error) {
      console.error("Error fetching order stop:", error);
      res.status(500).json({ message: "Failed to fetch order stop" });
    }
  });

  app.put("/api/order-stops/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const orderStopData = insertOrderStopSchema.partial().parse(req.body);
      const orderStop = await storage.updateOrderStop(id, orderStopData);
      res.json(orderStop);
    } catch (error) {
      console.error("Error updating order stop:", error);
      res.status(400).json({ message: "Failed to update order stop" });
    }
  });

  app.delete("/api/order-stops/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteOrderStop(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting order stop:", error);
      res.status(500).json({ message: "Failed to delete order stop" });
    }
  });

  app.put("/api/order-stops/:id/status", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, actualDate } = req.body;
      const orderStop = await storage.updateOrderStopStatus(id, status, actualDate);
      res.json(orderStop);
    } catch (error) {
      console.error("Error updating order stop status:", error);
      res.status(400).json({ message: "Failed to update order stop status" });
    }
  });

  // Dispatch routes
  app.get("/api/dispatches", isAuthenticated, async (req, res) => {
    try {
      const dispatches = await storage.getDispatchesWithDetails();
      res.json(dispatches);
    } catch (error) {
      console.error("Error fetching dispatches:", error);
      res.status(500).json({ message: "Failed to fetch dispatches" });
    }
  });

  app.get("/api/dispatches/:id/rate-confirmation", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const dispatch = await storage.getDispatch(id);
      if (!dispatch) {
        return res.status(404).json({ message: "Dispatch not found" });
      }

      // Generate rate confirmation PDF content
      const pdfContent = `
        RATE CONFIRMATION
        
        Dispatch ID: ${id}
        Status: ${dispatch.status}
        Driver: ${dispatch.driverName || 'TBD'}
        Truck: ${dispatch.truckNumber || 'TBD'}
        Rate: $${dispatch.carrierRate}
        
        Generated on: ${new Date().toLocaleDateString()}
      `;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="rate-confirmation-${id}.pdf"`);
      res.send(Buffer.from(pdfContent, 'utf8'));
    } catch (error) {
      console.error("Error generating rate confirmation:", error);
      res.status(500).json({ message: "Failed to generate rate confirmation" });
    }
  });

  app.post("/api/dispatches", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const dispatchData = insertDispatchSchema.parse(req.body);
      
      // Validate foreign key references
      if (dispatchData.orderId) {
        const order = await storage.getOrder(dispatchData.orderId);
        if (!order) {
          return res.status(400).json({ message: "Invalid order ID - order does not exist" });
        }
      }
      
      if (dispatchData.carrierId) {
        const carrier = await storage.getCarrier(dispatchData.carrierId);
        if (!carrier) {
          return res.status(400).json({ message: "Invalid carrier ID - carrier does not exist" });
        }
      }
      
      console.log(`[AUDIT] User ${(req as any).user?.username} creating dispatch:`, dispatchData);
      const dispatch = await storage.createDispatch(dispatchData);
      res.status(201).json(dispatch);
    } catch (error) {
      console.error("Error creating dispatch:", error);
      res.status(400).json({ message: "Failed to create dispatch" });
    }
  });

  app.put("/api/dispatches/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const dispatchData = insertDispatchSchema.partial().parse(req.body);
      console.log(`[AUDIT] User ${(req as any).user?.username} updating dispatch ${id}:`, dispatchData);
      
      const dispatch = await storage.updateDispatch(id, dispatchData);
      
      // Auto-generate customer invoice when dispatch is marked as delivered
      if (dispatchData.status === 'delivered' && dispatch.orderId) {
        try {
          const order = await storage.getOrder(dispatch.orderId);
          if (order) {
            const invoiceData = {
              invoiceNumber: `INV-C-${Date.now()}`,
              type: 'customer',
              customerId: order.customerId,
              orderId: order.id,
              dispatchId: dispatch.id,
              amount: (order.customerRate || 0).toString(),
              status: 'sent',
              dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
              notes: `Invoice for completed order ${order.orderNumber}`
            };
            
            await storage.createInvoice(invoiceData);
            console.log(`[AUDIT] Auto-generated customer invoice for completed order ${order.orderNumber}`);
          }
        } catch (invoiceError) {
          console.error("Error auto-generating invoice:", invoiceError);
          // Don't fail the dispatch update if invoice creation fails
        }
      }
      
      res.json(dispatch);
    } catch (error) {
      console.error("Error updating dispatch:", error);
      res.status(400).json({ message: "Failed to update dispatch" });
    }
  });

  // Quote routes
  app.get("/api/quotes", isAuthenticated, async (req, res) => {
    try {
      const quotes = await storage.getQuotes();
      res.json(quotes);
    } catch (error) {
      console.error("Error fetching quotes:", error);
      res.status(500).json({ message: "Failed to fetch quotes" });
    }
  });

  app.post("/api/quotes", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      // Pre-process the request data
      const rawData = req.body;
      
      // Convert string IDs to numbers and handle empty values
      if (rawData.customerId && typeof rawData.customerId === 'string') {
        rawData.customerId = parseInt(rawData.customerId) || null;
      }
      if (rawData.leadId && typeof rawData.leadId === 'string') {
        rawData.leadId = parseInt(rawData.leadId) || null;
      }
      
      // Validate foreign key references BEFORE parsing with Zod
      if (rawData.leadId) {
        const lead = await storage.getLead(rawData.leadId);
        if (!lead) {
          console.log(`Lead ID ${rawData.leadId} not found, setting to null`);
          rawData.leadId = null;
        }
      }
      
      if (rawData.customerId) {
        const customer = await storage.getCustomer(rawData.customerId);
        if (!customer) {
          return res.status(400).json({ message: "Invalid customer ID - customer does not exist" });
        }
      }
      
      const quoteData = insertQuoteSchema.parse(rawData);
      
      // Clean up numeric fields - convert empty strings to null
      const cleanedData = { ...quoteData };
      
      if (cleanedData.distance === '' || cleanedData.distance === undefined) {
        delete cleanedData.distance;
      }
      if (cleanedData.weight === '' || cleanedData.weight === undefined) {
        delete cleanedData.weight;
      }
      
      console.log(`[AUDIT] User ${(req as any).user?.username} creating quote:`, cleanedData);
      const quote = await storage.createQuote(cleanedData);
      res.status(201).json(quote);
    } catch (error) {
      console.error("Error creating quote:", error);
      res.status(400).json({ message: "Failed to create quote", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.put("/api/quotes/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const quoteData = insertQuoteSchema.partial().parse(req.body);
      
      // Clean up numeric fields - convert empty strings to null
      const cleanedData = { ...quoteData };
      
      if (cleanedData.distance === '' || cleanedData.distance === undefined) {
        delete cleanedData.distance;
      }
      if (cleanedData.weight === '' || cleanedData.weight === undefined) {
        delete cleanedData.weight;
      }
      
      console.log(`[AUDIT] User ${(req as any).user?.username} updating quote ${id}:`, cleanedData);
      const quote = await storage.updateQuote(id, cleanedData);
      res.json(quote);
    } catch (error) {
      console.error("Error updating quote:", error);
      res.status(400).json({ message: "Failed to update quote", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.delete("/api/quotes/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      console.log(`[AUDIT] User ${(req as any).user?.username} deleting quote ${id}`);
      await storage.deleteQuote(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting quote:", error);
      res.status(500).json({ message: "Failed to delete quote" });
    }
  });

  // Invoice routes
  app.get("/api/invoices", isAuthenticated, async (req, res) => {
    try {
      const invoices = await storage.getInvoices();
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.post("/api/invoices", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const invoiceData = insertInvoiceSchema.parse(req.body);
      
      // Validate foreign key references
      if (invoiceData.customerId) {
        const customer = await storage.getCustomer(invoiceData.customerId);
        if (!customer) {
          return res.status(400).json({ message: "Invalid customer ID - customer does not exist" });
        }
      }
      
      if (invoiceData.carrierId) {
        const carrier = await storage.getCarrier(invoiceData.carrierId);
        if (!carrier) {
          return res.status(400).json({ message: "Invalid carrier ID - carrier does not exist" });
        }
      }
      
      if (invoiceData.orderId) {
        const order = await storage.getOrder(invoiceData.orderId);
        if (!order) {
          return res.status(400).json({ message: "Invalid order ID - order does not exist" });
        }
      }
      
      if (invoiceData.dispatchId) {
        const dispatch = await storage.getDispatch(invoiceData.dispatchId);
        if (!dispatch) {
          return res.status(400).json({ message: "Invalid dispatch ID - dispatch does not exist" });
        }
      }
      
      console.log(`[AUDIT] User ${(req as any).user?.username} creating invoice:`, invoiceData);
      const invoice = await storage.createInvoice(invoiceData);
      res.status(201).json(invoice);
    } catch (error) {
      console.error("Error creating invoice:", error);
      res.status(400).json({ message: "Failed to create invoice" });
    }
  });

  app.put("/api/invoices/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const invoiceData = insertInvoiceSchema.partial().parse(req.body);
      const invoice = await storage.updateInvoice(id, invoiceData);
      res.json(invoice);
    } catch (error) {
      console.error("Error updating invoice:", error);
      res.status(400).json({ message: "Failed to update invoice" });
    }
  });

  app.delete("/api/invoices/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      console.log(`[AUDIT] User ${(req as any).user?.username} deleting invoice ${id}`);
      await storage.deleteInvoice(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting invoice:", error);
      res.status(500).json({ message: "Failed to delete invoice" });
    }
  });

  app.get("/api/invoices/:id/pdf", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const invoice = await storage.getInvoice(id);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      // Enhanced PDF content with proper styling and customer details
      const pdfContent = `
═══════════════════════════════════════════════════════════════════
                           EVERFLOWN LOGISTICS
                          FREIGHT INVOICE
═══════════════════════════════════════════════════════════════════

Invoice Number: ${invoice.invoiceNumber || `INV-${id}`}
Invoice Date: ${new Date().toLocaleDateString()}
Due Date: ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '30 days from invoice date'}

───────────────────────────────────────────────────────────────────
BILL TO:
${invoice.type === 'customer' ? 'Customer Information' : 'Carrier Information'}
Type: ${invoice.type?.toUpperCase() || 'CUSTOMER'}
───────────────────────────────────────────────────────────────────

SERVICE DETAILS:
${invoice.orderId ? `Order ID: ${invoice.orderId}` : 'General Service'}
${invoice.dispatchId ? `Dispatch ID: ${invoice.dispatchId}` : ''}

AMOUNT DUE: $${(invoice.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
Status: ${(invoice.status || 'draft').toUpperCase()}

${invoice.notes ? `\nNotes: ${invoice.notes}` : ''}

───────────────────────────────────────────────────────────────────
Thank you for your business!
Payment Terms: ${invoice.type === 'customer' ? 'Net 30 days' : 'Net 15 days'}
───────────────────────────────────────────────────────────────────
Generated on: ${new Date().toLocaleString()}
      `;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoiceNumber || id}.pdf"`);
      res.send(Buffer.from(pdfContent, 'utf8'));
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // Follow-up routes
  app.get("/api/followups", isAuthenticated, async (req, res) => {
    try {
      const followUps = await storage.getFollowUps();
      res.json(followUps);
    } catch (error) {
      console.error("Error fetching follow-ups:", error);
      res.status(500).json({ message: "Failed to fetch follow-ups" });
    }
  });

  // User management routes (Admin only)
  app.get("/api/users", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      console.log(`[AUDIT] User ${(req as any).user?.username} fetching all users`);
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/users", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      // Generate unique ID for the user
      const userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Hash the password before creating the user
      if (userData.password) {
        userData.password = await hashPassword(userData.password);
      }
      
      const userWithId = {
        ...userData,
        id: userId,
      };
      
      console.log(`[AUDIT] User ${(req as any).user?.username} creating user: ${userData.username} with role: ${userData.role}`);
      const user = await storage.createUser(userWithId);
      res.status(201).json(user);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.put("/api/users/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const id = req.params.id;
      const userData = req.body;
      // Hash password if it's being updated
      if (userData.password && userData.password.trim() !== '') {
        userData.password = await hashPassword(userData.password);
      } else {
        // Remove password field if it's empty (keep existing password)
        delete userData.password;
      }
      const user = await storage.updateUser(id, userData);
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.put("/api/users/:id/password", isAuthenticated, async (req, res) => {
    try {
      const id = req.params.id;
      const { currentPassword, newPassword } = req.body;
      
      // Get current user to verify password
      const user = await storage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Verify current password
      const authModule = await import('./auth');
      const isValidPassword = await authModule.comparePasswords(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      
      // Hash new password and update
      const hashedPassword = await hashPassword(newPassword);
      await storage.updateUser(id, { password: hashedPassword });
      
      res.json({ message: "Password updated successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  app.delete("/api/users/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const id = req.params.id;
      await storage.deleteUser(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // Settings routes
  app.get("/api/settings", isAuthenticated, async (req, res) => {
    try {
      // For now, return default settings - in production, store in database per user
      const defaultSettings = {
        baseCurrency: 'USD',
        displayCurrency: 'USD',
        darkMode: false,
        exchangeRates: {
          USD: 1,
          EUR: 0.85,
          GBP: 0.73,
          CAD: 1.25,
          AUD: 1.35,
          JPY: 110,
          CNY: 6.5,
          INR: 75,
          MXN: 20,
          BRL: 5.2,
        },
        lastUpdated: new Date(),
      };
      res.json(defaultSettings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", isAuthenticated, async (req, res) => {
    try {
      const settings = req.body;
      console.log(`[AUDIT] User ${(req as any).user?.username} updating settings:`, settings);
      // In production, save to database per user
      // For now, just return the settings back
      res.json({ ...settings, lastUpdated: new Date() });
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  app.get("/api/followups/urgent", isAuthenticated, async (req, res) => {
    try {
      const urgentFollowUps = await storage.getUrgentFollowUps();
      res.json(urgentFollowUps);
    } catch (error) {
      console.error("Error fetching urgent follow-ups:", error);
      res.status(500).json({ message: "Failed to fetch urgent follow-ups" });
    }
  });

  app.post("/api/followups", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const followUpData = insertFollowUpSchema.parse(req.body);
      
      // Validate foreign key references
      if (followUpData.leadId) {
        const lead = await storage.getLead(followUpData.leadId);
        if (!lead) {
          console.log(`Lead ID ${followUpData.leadId} not found, setting to null`);
          followUpData.leadId = null;
        }
      }
      
      if (followUpData.customerId) {
        const customer = await storage.getCustomer(followUpData.customerId);
        if (!customer) {
          return res.status(400).json({ message: "Invalid customer ID - customer does not exist" });
        }
      }
      
      if (followUpData.carrierId) {
        const carrier = await storage.getCarrier(followUpData.carrierId);
        if (!carrier) {
          return res.status(400).json({ message: "Invalid carrier ID - carrier does not exist" });
        }
      }
      
      if (followUpData.orderId) {
        const order = await storage.getOrder(followUpData.orderId);
        if (!order) {
          return res.status(400).json({ message: "Invalid order ID - order does not exist" });
        }
      }
      
      if (followUpData.assignedTo) {
        const user = await storage.getUser(followUpData.assignedTo);
        if (!user) {
          return res.status(400).json({ message: "Invalid user ID - user does not exist" });
        }
      }
      
      console.log(`[AUDIT] User ${(req as any).user?.username} creating follow-up:`, followUpData);
      const followUp = await storage.createFollowUp(followUpData);
      res.status(201).json(followUp);
    } catch (error) {
      console.error("Error creating follow-up:", error);
      res.status(400).json({ message: "Failed to create follow-up" });
    }
  });

  app.put("/api/followups/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const followUpData = insertFollowUpSchema.partial().parse(req.body);
      const followUp = await storage.updateFollowUp(id, followUpData);
      res.json(followUp);
    } catch (error) {
      console.error("Error updating follow-up:", error);
      res.status(400).json({ message: "Failed to update follow-up" });
    }
  });

  // Notification routes
  app.get("/api/notifications", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const notifications = await storage.getNotifications(userId, limit);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get("/api/notifications/unread", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const notifications = await storage.getUnreadNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching unread notifications:", error);
      res.status(500).json({ message: "Failed to fetch unread notifications" });
    }
  });

  app.post("/api/notifications", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const notificationData = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification(notificationData);
      res.status(201).json(notification);
    } catch (error) {
      console.error("Error creating notification:", error);
      res.status(400).json({ message: "Failed to create notification" });
    }
  });

  app.put("/api/notifications/:id/read", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const notification = await storage.markNotificationAsRead(id);
      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.put("/api/notifications/mark-all-read", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      await storage.markAllNotificationsAsRead(userId);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Failed to mark all notifications as read" });
    }
  });

  app.delete("/api/notifications/:id", isAuthenticated, requireRole("broker"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteNotification(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ message: "Failed to delete notification" });
    }
  });

  app.get("/api/notifications/priority/:priority", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const priority = req.params.priority;
      const notifications = await storage.getNotificationsByPriority(userId, priority);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications by priority:", error);
      res.status(500).json({ message: "Failed to fetch notifications by priority" });
    }
  });

  app.get("/api/notifications/category/:category", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const category = req.params.category;
      const notifications = await storage.getNotificationsByCategory(userId, category);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications by category:", error);
      res.status(500).json({ message: "Failed to fetch notifications by category" });
    }
  });

  app.post("/api/notifications/cleanup", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.cleanupExpiredNotifications();
      res.json({ message: "Expired notifications cleaned up successfully" });
    } catch (error) {
      console.error("Error cleaning up expired notifications:", error);
      res.status(500).json({ message: "Failed to cleanup expired notifications" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
