// Test setup file for Jest
import { config } from 'dotenv';

// Load environment variables for testing
config();

// Increase timeout for database operations
jest.setTimeout(30000);

// Mock console.log to reduce noise during tests
const originalLog = console.log;
console.log = (...args) => {
  // Only log if it's not a routine message
  if (!args[0]?.includes?.('[AUDIT]') && !args[0]?.includes?.('Sample data')) {
    originalLog(...args);
  }
};

// Global test cleanup
afterAll(async () => {
  // Allow time for async operations to complete
  await new Promise(resolve => setTimeout(resolve, 100));
});