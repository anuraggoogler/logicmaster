import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '../storage';
import { insertOrderSchema } from '@shared/schema';

describe('Order Creation', () => {
  let testCustomerId: number;

  beforeEach(async () => {
    // Create a test customer first
    const customer = await storage.createCustomer({
      companyName: 'Test Company',
      contactPerson: 'Test Person',
      phone: '555-123-4567',
      email: 'test@company.com',
      address: '123 Test St',
      city: 'Test City',
      state: 'TS',
      zipCode: '12345',
    });
    testCustomerId = customer.id;
  });

  it('should create an order with valid data', async () => {
    const validOrderData = {
      orderNumber: 'ORD-TEST-001',
      purchaseOrder: 'PO-12345',
      customerId: testCustomerId,
      equipmentType: 'Flatbed',
      weight: '5000',
      commodity: 'Steel',
      rate: 1500.00,
      status: 'Needs Truck',
      specialInstructions: 'Handle with care',
      shipperName: 'Test Shipper',
      shipperAddress: '456 Shipper St',
      shipperCity: 'Shipper City',
      shipperState: 'SC',
      shipperZipCode: '67890',
      shipperContact: 'John Shipper',
      shipperPhone: '555-987-6543',
      shipperEmail: 'john@shipper.com',
      consigneeName: 'Test Consignee',
      consigneeAddress: '789 Consignee Ave',
      consigneeCity: 'Consignee City',
      consigneeState: 'CC',
      consigneeZipCode: '54321',
      consigneeContact: 'Jane Consignee',
      consigneePhone: '555-456-7890',
      consigneeEmail: 'jane@consignee.com',
      pickupDate: '2025-01-15',
      deliveryDate: '2025-01-20',
    };

    // Validate the data against the schema
    const validatedData = insertOrderSchema.parse(validOrderData);
    
    // Create the order
    const order = await storage.createOrder(validatedData);
    
    expect(order).toBeDefined();
    expect(order.orderNumber).toBe('ORD-TEST-001');
    expect(order.purchaseOrder).toBe('PO-12345');
    expect(order.customerId).toBe(testCustomerId);
    expect(order.equipmentType).toBe('Flatbed');
    expect(order.weight).toBe('5000');
    expect(order.commodity).toBe('Steel');
    expect(order.rate).toBe('1500.00');
    expect(order.status).toBe('Needs Truck');
  });

  it('should handle optional fields correctly', async () => {
    const minimalOrderData = {
      orderNumber: 'ORD-TEST-002',
      customerId: testCustomerId,
      equipmentType: 'Dry Van',
      weight: '2000',
      commodity: 'Electronics',
      rate: 800.00,
      status: 'Needs Truck',
      shipperName: 'Test Shipper',
      shipperAddress: '456 Shipper St',
      shipperCity: 'Shipper City',
      shipperState: 'SC',
      consigneeName: 'Test Consignee',
      consigneeAddress: '789 Consignee Ave',
      consigneeCity: 'Consignee City',
      consigneeState: 'CC',
      pickupDate: '2025-01-15',
    };

    // Validate the data against the schema
    const validatedData = insertOrderSchema.parse(minimalOrderData);
    
    // Create the order
    const order = await storage.createOrder(validatedData);
    
    expect(order).toBeDefined();
    expect(order.orderNumber).toBe('ORD-TEST-002');
    expect(order.purchaseOrder).toBeNull();
    expect(order.shipperZipCode).toBeNull();
    expect(order.consigneeZipCode).toBeNull();
    expect(order.specialInstructions).toBeNull();
  });

  it('should validate required fields', async () => {
    const invalidOrderData = {
      orderNumber: 'ORD-TEST-003',
      // Missing required customerId
      equipmentType: 'Flatbed',
      weight: '5000',
      commodity: 'Steel',
      rate: 1500.00,
      status: 'Needs Truck',
      shipperName: 'Test Shipper',
      shipperAddress: '456 Shipper St',
      shipperCity: 'Shipper City',
      shipperState: 'SC',
      consigneeName: 'Test Consignee',
      consigneeAddress: '789 Consignee Ave',
      consigneeCity: 'Consignee City',
      consigneeState: 'CC',
      pickupDate: '2025-01-15',
    };

    // Should throw validation error
    expect(() => {
      insertOrderSchema.parse(invalidOrderData);
    }).toThrow();
  });

  it('should validate email format', async () => {
    const invalidEmailData = {
      orderNumber: 'ORD-TEST-004',
      customerId: testCustomerId,
      equipmentType: 'Flatbed',
      weight: '5000',
      commodity: 'Steel',
      rate: 1500.00,
      status: 'Needs Truck',
      shipperName: 'Test Shipper',
      shipperAddress: '456 Shipper St',
      shipperCity: 'Shipper City',
      shipperState: 'SC',
      shipperEmail: 'invalid-email', // Invalid email format
      consigneeName: 'Test Consignee',
      consigneeAddress: '789 Consignee Ave',
      consigneeCity: 'Consignee City',
      consigneeState: 'CC',
      pickupDate: '2025-01-15',
    };

    // Should throw validation error
    expect(() => {
      insertOrderSchema.parse(invalidEmailData);
    }).toThrow();
  });

  it('should validate state format (2 characters)', async () => {
    const invalidStateData = {
      orderNumber: 'ORD-TEST-005',
      customerId: testCustomerId,
      equipmentType: 'Flatbed',
      weight: '5000',
      commodity: 'Steel',
      rate: 1500.00,
      status: 'Needs Truck',
      shipperName: 'Test Shipper',
      shipperAddress: '456 Shipper St',
      shipperCity: 'Shipper City',
      shipperState: 'INVALID', // Should be 2 characters
      consigneeName: 'Test Consignee',
      consigneeAddress: '789 Consignee Ave',
      consigneeCity: 'Consignee City',
      consigneeState: 'CC',
      pickupDate: '2025-01-15',
    };

    // Should throw validation error
    expect(() => {
      insertOrderSchema.parse(invalidStateData);
    }).toThrow();
  });
});