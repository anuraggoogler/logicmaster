import { storage } from "./storage";

export async function seedSampleData() {
  try {
    // Check if data already exists
    const existingLeads = await storage.getLeads();
    if (existingLeads.length > 0) {
      console.log("Sample data already exists, skipping seed");
      return;
    }

    console.log("Seeding sample data...");

    // Create sample leads
    const leads = [
      {
        companyName: "Acme Manufacturing",
        contactPerson: "Bob Wilson",
        email: "bob@acme.com",
        phone: "(555) 123-4567",
        originCity: "Los Angeles",
        originState: "CA",
        destinationCity: "Chicago",
        destinationState: "IL",
        pickupDate: "2024-01-15",
        equipmentType: "Dry Van",
        notes: "Regular monthly shipment",
        status: "contacted",
      },
      {
        companyName: "TechCorp Solutions",
        contactPerson: "Sarah Johnson",
        email: "sarah@techcorp.com",
        phone: "(555) 987-6543",
        originCity: "Seattle",
        originState: "WA",
        destinationCity: "Miami",
        destinationState: "FL",
        pickupDate: "2024-01-20",
        equipmentType: "Refrigerated",
        notes: "Temperature sensitive electronics",
        status: "quoted",
      },
      {
        companyName: "Global Imports LLC",
        contactPerson: "Mike Chen",
        email: "mike@globalimports.com",
        phone: "(555) 456-7890",
        originCity: "Houston",
        originState: "TX",
        destinationCity: "Denver",
        destinationState: "CO",
        pickupDate: "2024-01-25",
        equipmentType: "Flatbed",
        status: "new",
      },
      {
        companyName: "Retail Distribution Co",
        contactPerson: "Amanda Davis",
        email: "amanda@retaildist.com",
        phone: "(555) 321-0987",
        originCity: "Atlanta",
        originState: "GA",
        destinationCity: "Nashville",
        destinationState: "TN",
        pickupDate: "2024-02-01",
        equipmentType: "Dry Van",
        notes: "Urgent shipment needed",
        status: "converted",
      },
    ];

    for (const lead of leads) {
      await storage.createLead(lead);
    }

    // Create sample customers
    const customers = [
      {
        companyName: "Retail Giant Inc",
        contactPerson: "Lisa Anderson",
        email: "lisa@retailgiant.com",
        phone: "(555) 111-2222",
        address: "123 Business Ave",
        city: "Atlanta",
        state: "GA",
        zipCode: "30309",
        billingAddress: "123 Business Ave",
        billingCity: "Atlanta",
        billingState: "GA",
        billingZipCode: "30309",
        creditLimit: "50000.00",
        paymentTerms: "Net 30",
        specialInstructions: "Requires appointment for delivery",
        isActive: true,
      },
      {
        companyName: "Midwest Distribution",
        contactPerson: "Tom Rodriguez",
        email: "tom@midwestdist.com",
        phone: "(555) 333-4444",
        address: "456 Industrial Blvd",
        city: "Kansas City",
        state: "MO",
        zipCode: "64111",
        creditLimit: "75000.00",
        paymentTerms: "Net 15",
        specialInstructions: "Dock hours: 8 AM - 4 PM",
        isActive: true,
      },
      {
        companyName: "Coastal Importers",
        contactPerson: "Jennifer Kim",
        email: "jennifer@coastalimport.com",
        phone: "(555) 777-9999",
        address: "789 Harbor Dr",
        city: "Long Beach",
        state: "CA",
        zipCode: "90802",
        creditLimit: "100000.00",
        paymentTerms: "Net 45",
        isActive: true,
      },
    ];

    for (const customer of customers) {
      await storage.createCustomer(customer);
    }

    // Create sample carriers
    const carriers = [
      {
        companyName: "Swift Logistics",
        contactPerson: "David Miller",
        email: "david@swiftlogistics.com",
        phone: "(555) 555-6666",
        address: "789 Transport Way",
        city: "Dallas",
        state: "TX",
        zipCode: "75201",
        mcNumber: "MC-123456",
        dotNumber: "DOT-789012",
        insuranceExpiry: "2024-12-31",
        w9OnFile: true,
        performanceRating: "4.8",
        preferredLanes: "TX-CA, TX-FL",
        equipmentTypes: "Dry Van, Refrigerated",
        notes: "Reliable carrier with excellent safety record",
        isActive: true,
      },
      {
        companyName: "Mountain Express",
        contactPerson: "Carol White",
        email: "carol@mountainexpress.com",
        phone: "(555) 777-8888",
        address: "321 Highway Dr",
        city: "Denver",
        state: "CO",
        zipCode: "80202",
        mcNumber: "MC-654321",
        dotNumber: "DOT-345678",
        insuranceExpiry: "2024-11-30",
        w9OnFile: true,
        performanceRating: "4.5",
        preferredLanes: "CO-CA, CO-TX",
        equipmentTypes: "Flatbed, Step Deck",
        isActive: true,
      },
      {
        companyName: "Eastern Freight Lines",
        contactPerson: "Robert Johnson",
        email: "robert@easternfreight.com",
        phone: "(555) 444-3333",
        address: "654 Interstate Ave",
        city: "Richmond",
        state: "VA",
        zipCode: "23230",
        mcNumber: "MC-987654",
        dotNumber: "DOT-567890",
        insuranceExpiry: "2024-10-15",
        w9OnFile: false,
        performanceRating: "4.2",
        preferredLanes: "VA-FL, VA-NC",
        equipmentTypes: "Dry Van, Container",
        isActive: true,
      },
    ];

    for (const carrier of carriers) {
      await storage.createCarrier(carrier);
    }

    // Create sample orders
    const orders = [
      {
        orderNumber: "ORD-2024-001",
        customerId: 1,
        originCompany: "Supplier Co",
        originAddress: "100 Factory St",
        originCity: "Los Angeles",
        originState: "CA",
        originZipCode: "90210",
        destinationCompany: "Retail Giant Inc",
        destinationAddress: "123 Business Ave",
        destinationCity: "Atlanta",
        destinationState: "GA",
        destinationZipCode: "30309",
        pickupDate: "2024-01-15",
        deliveryDate: "2024-01-18",
        equipmentType: "Dry Van",
        weight: "25000",
        commodity: "Electronics",
        customerRate: "2500.00",
        status: "dispatched",
        specialInstructions: "Handle with care - fragile items",
      },
      {
        orderNumber: "ORD-2024-002",
        customerId: 2,
        originAddress: "200 Warehouse Rd",
        originCity: "Houston",
        originState: "TX",
        originZipCode: "77001",
        destinationAddress: "456 Industrial Blvd",
        destinationCity: "Kansas City",
        destinationState: "MO",
        destinationZipCode: "64111",
        pickupDate: "2024-01-20",
        equipmentType: "Refrigerated",
        weight: "30000",
        commodity: "Frozen Foods",
        customerRate: "3200.00",
        status: "in_transit",
      },
      {
        orderNumber: "ORD-2024-003",
        originAddress: "300 Port Ave",
        originCity: "Long Beach",
        originState: "CA",
        originZipCode: "90802",
        destinationAddress: "400 Distribution Center",
        destinationCity: "Phoenix",
        destinationState: "AZ",
        destinationZipCode: "85001",
        pickupDate: "2024-01-25",
        equipmentType: "Flatbed",
        weight: "40000",
        commodity: "Steel Coils",
        customerRate: "2800.00",
        status: "needs_truck",
      },
      {
        orderNumber: "ORD-2024-004",
        customerId: 3,
        originAddress: "500 Manufacturing Dr",
        originCity: "Detroit",
        originState: "MI",
        originZipCode: "48201",
        destinationAddress: "789 Harbor Dr",
        destinationCity: "Long Beach",
        destinationState: "CA",
        destinationZipCode: "90802",
        pickupDate: "2024-02-01",
        equipmentType: "Dry Van",
        weight: "28000",
        commodity: "Auto Parts",
        customerRate: "3500.00",
        status: "delivered",
      },
    ];

    for (const order of orders) {
      await storage.createOrder(order);
    }

    // Create sample dispatches
    const dispatches = [
      {
        orderId: 1,
        carrierId: 1,
        carrierRate: "2200.00",
        driverName: "John Trucker",
        driverPhone: "(555) 999-0000",
        truckNumber: "TRK-001",
        trailerNumber: "TRL-001",
        status: "picked_up",
        rateConfirmationSent: true,
        rateConfirmationSigned: true,
        estimatedPickupTime: "2024-01-15T08:00:00Z",
        actualPickupTime: "2024-01-15T08:30:00Z",
        estimatedDeliveryTime: "2024-01-18T14:00:00Z",
        notes: "On time pickup, driver very professional",
      },
      {
        orderId: 2,
        carrierId: 1,
        carrierRate: "2800.00",
        driverName: "Mike Driver",
        driverPhone: "(555) 888-9999",
        truckNumber: "TRK-002",
        trailerNumber: "TRL-002",
        status: "in_transit",
        rateConfirmationSent: true,
        rateConfirmationSigned: true,
        estimatedPickupTime: "2024-01-20T10:00:00Z",
        actualPickupTime: "2024-01-20T09:45:00Z",
        estimatedDeliveryTime: "2024-01-22T16:00:00Z",
      },
      {
        orderId: 4,
        carrierId: 3,
        carrierRate: "3100.00",
        driverName: "Steve Hauler",
        driverPhone: "(555) 666-7777",
        truckNumber: "TRK-003",
        trailerNumber: "TRL-003",
        status: "delivered",
        rateConfirmationSent: true,
        rateConfirmationSigned: true,
        estimatedPickupTime: "2024-02-01T09:00:00Z",
        actualPickupTime: "2024-02-01T09:15:00Z",
        estimatedDeliveryTime: "2024-02-04T15:00:00Z",
        actualDeliveryTime: "2024-02-04T14:30:00Z",
      },
    ];

    for (const dispatch of dispatches) {
      await storage.createDispatch(dispatch);
    }

    // Create sample quotes
    const quotes = [
      {
        quoteNumber: "QUO-2024-001",
        leadId: 1,
        originCity: "Los Angeles",
        originState: "CA",
        destinationCity: "Chicago",
        destinationState: "IL",
        pickupDate: "2024-01-15",
        equipmentType: "Dry Van",
        weight: "25000",
        commodity: "General Freight",
        quotedRate: "2400.00",
        validUntil: "2024-01-30",
        status: "pending",
        notes: "Competitive rate for regular lane",
      },
      {
        quoteNumber: "QUO-2024-002",
        leadId: 2,
        originCity: "Seattle",
        originState: "WA",
        destinationCity: "Miami",
        destinationState: "FL",
        pickupDate: "2024-01-20",
        equipmentType: "Refrigerated",
        quotedRate: "3500.00",
        validUntil: "2024-02-01",
        status: "accepted",
      },
      {
        quoteNumber: "QUO-2024-003",
        customerId: 2,
        originCity: "Houston",
        originState: "TX",
        destinationCity: "Kansas City",
        destinationState: "MO",
        pickupDate: "2024-02-10",
        equipmentType: "Dry Van",
        quotedRate: "1800.00",
        validUntil: "2024-02-15",
        status: "rejected",
      },
    ];

    for (const quote of quotes) {
      await storage.createQuote(quote);
    }

    // Create sample invoices
    const invoices = [
      {
        invoiceNumber: "INV-C-2024-001",
        type: "customer",
        customerId: 1,
        orderId: 1,
        amount: "2500.00",
        status: "sent",
        dueDate: "2024-02-15",
        notes: "Payment terms: Net 30",
      },
      {
        invoiceNumber: "INV-CR-2024-001",
        type: "carrier",
        carrierId: 1,
        orderId: 1,
        dispatchId: 1,
        amount: "2200.00",
        status: "paid",
        dueDate: "2024-01-25",
        paidDate: "2024-01-23",
      },
      {
        invoiceNumber: "INV-C-2024-002",
        type: "customer",
        customerId: 2,
        orderId: 2,
        amount: "3200.00",
        status: "draft",
        dueDate: "2024-02-20",
      },
      {
        invoiceNumber: "INV-C-2024-003",
        type: "customer",
        customerId: 3,
        orderId: 4,
        amount: "3500.00",
        status: "paid",
        dueDate: "2024-02-10",
        paidDate: "2024-02-08",
      },
    ];

    for (const invoice of invoices) {
      await storage.createInvoice(invoice);
    }

    // Create sample follow-ups
    const followUps = [
      {
        title: "Follow up on quote QUO-2024-001",
        description: "Check if customer is ready to book the shipment",
        type: "call",
        leadId: 1,
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        priority: "high",
        assignedTo: "37607709",
        notes: "Customer showed interest, follow up needed",
      },
      {
        title: "Carrier performance review",
        description: "Review performance metrics for Swift Logistics",
        type: "task",
        carrierId: 1,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "medium",
        assignedTo: "37607709",
      },
      {
        title: "Invoice follow-up",
        description: "Payment overdue by 5 days",
        type: "call",
        customerId: 2,
        dueDate: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(),
        priority: "urgent",
        assignedTo: "37607709",
      },
      {
        title: "Rate negotiation",
        description: "Discuss better rates for regular lanes",
        type: "meeting",
        carrierId: 2,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "medium",
        assignedTo: "37607709",
      },
    ];

    for (const followUp of followUps) {
      await storage.createFollowUp(followUp);
    }

    console.log("Sample data seeded successfully!");
  } catch (error) {
    console.error("Error seeding sample data:", error);
  }
}