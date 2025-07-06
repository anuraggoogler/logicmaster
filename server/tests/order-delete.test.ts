import { storage } from '../storage.js';
import { db } from '../db.js';
import { 
  orders, 
  dispatches, 
  invoices, 
  followUps, 
  customers, 
  carriers 
} from '../../shared/schema.js';
import { eq } from 'drizzle-orm';

// Simple test runner
async function runTests() {
  console.log('🧪 Running Order Deletion Tests...\n');
  
  let passed = 0;
  let failed = 0;

  async function test(name: string, testFn: () => Promise<void>) {
    try {
      console.log(`⏳ Running: ${name}`);
      await testFn();
      console.log(`✅ PASSED: ${name}\n`);
      passed++;
    } catch (error) {
      console.log(`❌ FAILED: ${name}`);
      console.log(`   Error: ${error.message}\n`);
      failed++;
    }
  }

  // Test 1: Complete deletion with all related records
  await test('should delete order and all related records without foreign key constraint errors', async () => {
    let testOrderId: number;
    let testCustomerId: number;
    let testCarrierId: number;
    let testDispatchId: number;
    
    try {
      // Create test customer
      const [customer] = await db.insert(customers).values({
        companyName: 'Test Customer',
        contactPerson: 'John Doe',
        email: 'test@customer.com',
        phone: '555-1234',
        address: '123 Test St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345'
      }).returning();
      testCustomerId = customer.id;

      // Create test carrier
      const [carrier] = await db.insert(carriers).values({
        companyName: 'Test Carrier',
        contactPerson: 'Jane Smith',
        email: 'test@carrier.com',
        phone: '555-5678',
        mcNumber: 'MC123456',
        dotNumber: 'DOT123456',
        address: '456 Carrier St',
        city: 'Carrier City',
        state: 'CS',
        zipCode: '54321'
      }).returning();
      testCarrierId = carrier.id;

      // Create test order
      const [order] = await db.insert(orders).values({
        orderNumber: 'TEST-001',
        customerId: testCustomerId,
        originAddress: '123 Origin St',
        originCity: 'Origin City',
        originState: 'OS',
        originZipCode: '11111',
        destinationAddress: '456 Dest Ave',
        destinationCity: 'Dest City',
        destinationState: 'DS',
        destinationZipCode: '22222',
        pickupDate: '2024-01-01',
        equipmentType: 'Van',
        weight: '1000',
        commodity: 'Test Goods',
        customerRate: '1500.00',
        status: 'dispatched'
      }).returning();
      testOrderId = order.id;

      // Create test dispatch
      const [dispatch] = await db.insert(dispatches).values({
        orderId: testOrderId,
        carrierId: testCarrierId,
        carrierRate: '1200.00',
        driverName: 'Test Driver',
        driverPhone: '555-9999',
        status: 'assigned'
      }).returning();
      testDispatchId = dispatch.id;

      // Create test invoices
      await db.insert(invoices).values({
        invoiceNumber: 'INV-CUST-001',
        type: 'customer',
        customerId: testCustomerId,
        orderId: testOrderId,
        dispatchId: testDispatchId,
        amount: '1500.00',
        status: 'draft',
        dueDate: '2024-02-01'
      });

      await db.insert(invoices).values({
        invoiceNumber: 'INV-CARR-001',
        type: 'carrier',
        carrierId: testCarrierId,
        orderId: testOrderId,
        dispatchId: testDispatchId,
        amount: '1200.00',
        status: 'draft',
        dueDate: '2024-02-01'
      });

      // Create test follow-up
      await db.insert(followUps).values({
        title: 'Test Follow-up',
        description: 'Test follow-up for order',
        type: 'call',
        orderId: testOrderId,
        dueDate: new Date('2024-01-15'),
        priority: 'medium'
      });

      // Verify test data exists before deletion
      const beforeDeletion = {
        order: await db.select().from(orders).where(eq(orders.id, testOrderId)),
        dispatches: await db.select().from(dispatches).where(eq(dispatches.orderId, testOrderId)),
        invoices: await db.select().from(invoices).where(eq(invoices.orderId, testOrderId)),
        followUps: await db.select().from(followUps).where(eq(followUps.orderId, testOrderId))
      };

      if (beforeDeletion.order.length !== 1) throw new Error('Order not created');
      if (beforeDeletion.dispatches.length !== 1) throw new Error('Dispatch not created');
      if (beforeDeletion.invoices.length !== 2) throw new Error('Invoices not created');
      if (beforeDeletion.followUps.length !== 1) throw new Error('Follow-up not created');

      // Execute the delete operation
      await storage.deleteOrder(testOrderId);

      // Verify all related records are deleted
      const afterDeletion = {
        order: await db.select().from(orders).where(eq(orders.id, testOrderId)),
        dispatches: await db.select().from(dispatches).where(eq(dispatches.orderId, testOrderId)),
        invoices: await db.select().from(invoices).where(eq(invoices.orderId, testOrderId)),
        followUps: await db.select().from(followUps).where(eq(followUps.orderId, testOrderId))
      };

      if (afterDeletion.order.length !== 0) throw new Error('Order not deleted');
      if (afterDeletion.dispatches.length !== 0) throw new Error('Dispatches not deleted');
      if (afterDeletion.invoices.length !== 0) throw new Error('Invoices not deleted');
      if (afterDeletion.followUps.length !== 0) throw new Error('Follow-ups not deleted');

    } finally {
      // Clean up any remaining test data
      try {
        if (testOrderId) {
          await db.delete(invoices).where(eq(invoices.orderId, testOrderId));
          await db.delete(followUps).where(eq(followUps.orderId, testOrderId));
          await db.delete(dispatches).where(eq(dispatches.orderId, testOrderId));
          await db.delete(orders).where(eq(orders.id, testOrderId));
        }
        if (testCustomerId) {
          await db.delete(customers).where(eq(customers.id, testCustomerId));
        }
        if (testCarrierId) {
          await db.delete(carriers).where(eq(carriers.id, testCarrierId));
        }
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  });

  // Test 2: Simple order deletion
  await test('should handle deletion of order without dispatches', async () => {
    let testOrderId: number;
    let testCustomerId: number;
    
    try {
      // Create test customer
      const [customer] = await db.insert(customers).values({
        companyName: 'Test Customer 2',
        contactPerson: 'Jane Doe',
        email: 'test2@customer.com',
        phone: '555-1234',
        address: '123 Test St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345'
      }).returning();
      testCustomerId = customer.id;

      // Create order without dispatches
      const [simpleOrder] = await db.insert(orders).values({
        orderNumber: 'SIMPLE-001',
        customerId: testCustomerId,
        originAddress: '123 Simple St',
        originCity: 'Origin City',
        originState: 'OS',
        originZipCode: '11111',
        destinationAddress: '456 Simple Ave',
        destinationCity: 'Dest City',
        destinationState: 'DS',
        destinationZipCode: '22222',
        pickupDate: '2024-01-01',
        equipmentType: 'Van',
        customerRate: '1500.00',
        status: 'needs_truck'
      }).returning();
      testOrderId = simpleOrder.id;

      // Should delete without errors
      await storage.deleteOrder(simpleOrder.id);

      // Verify order is deleted
      const deletedOrder = await db.select().from(orders).where(eq(orders.id, simpleOrder.id));
      if (deletedOrder.length !== 0) throw new Error('Order not deleted');

    } finally {
      // Clean up
      try {
        if (testCustomerId) {
          await db.delete(customers).where(eq(customers.id, testCustomerId));
        }
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  });

  // Test 3: Non-existent order
  await test('should handle deletion of non-existent order gracefully', async () => {
    const nonExistentId = 99999;
    
    // Should not throw an error even if order doesn't exist
    await storage.deleteOrder(nonExistentId);
  });

  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`);
  
  if (failed > 0) {
    console.log('❌ Some tests failed');
    process.exit(1);
  } else {
    console.log('✅ All tests passed!');
    process.exit(0);
  }
}

// Run the tests
runTests().catch((error) => {
  console.error('❌ Test runner failed:', error);
  process.exit(1);
});