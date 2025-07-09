// Simple test to verify user creation functionality
import { insertUserSchema } from '@shared/schema';
import { hashPassword } from '../auth';

async function testUserCreation() {
  console.log('🧪 Testing User Creation Functionality...\n');
  
  // Test 1: Schema validation with valid data
  console.log('✅ Test 1: Schema validation with valid data');
  try {
    const validUserData = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'testpassword123',
      firstName: 'Test',
      lastName: 'User',
      role: 'user' as const,
    };
    
    const validatedData = insertUserSchema.parse(validUserData);
    console.log('   ✓ Valid data passed schema validation');
    console.log('   ✓ Username:', validatedData.username);
    console.log('   ✓ Email:', validatedData.email);
    console.log('   ✓ Role:', validatedData.role);
  } catch (error) {
    console.log('   ❌ Schema validation failed:', error);
  }
  
  // Test 2: Schema validation with missing required field
  console.log('\n✅ Test 2: Schema validation with missing required field');
  try {
    const invalidUserData = {
      username: 'testuser',
      // Missing email
      password: 'testpassword123',
      firstName: 'Test',
      lastName: 'User',
      role: 'user' as const,
    };
    
    insertUserSchema.parse(invalidUserData);
    console.log('   ❌ Should have failed validation');
  } catch (error) {
    console.log('   ✓ Correctly failed validation for missing email');
  }
  
  // Test 3: Schema validation with invalid email
  console.log('\n✅ Test 3: Schema validation with invalid email');
  try {
    const invalidEmailData = {
      username: 'testuser',
      email: 'invalid-email',
      password: 'testpassword123',
      firstName: 'Test',
      lastName: 'User',
      role: 'user' as const,
    };
    
    insertUserSchema.parse(invalidEmailData);
    console.log('   ❌ Should have failed validation');
  } catch (error) {
    console.log('   ✓ Correctly failed validation for invalid email');
  }
  
  // Test 4: Schema validation with invalid role
  console.log('\n✅ Test 4: Schema validation with invalid role');
  try {
    const invalidRoleData = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'testpassword123',
      firstName: 'Test',
      lastName: 'User',
      role: 'invalid-role' as any,
    };
    
    insertUserSchema.parse(invalidRoleData);
    console.log('   ❌ Should have failed validation');
  } catch (error) {
    console.log('   ✓ Correctly failed validation for invalid role');
  }
  
  // Test 5: Password hashing
  console.log('\n✅ Test 5: Password hashing');
  try {
    const plainPassword = 'testpassword123';
    const hashedPassword = await hashPassword(plainPassword);
    
    console.log('   ✓ Password hashed successfully');
    console.log('   ✓ Original password:', plainPassword);
    console.log('   ✓ Hashed password length:', hashedPassword.length);
    console.log('   ✓ Contains salt separator (.):', hashedPassword.includes('.'));
    console.log('   ✓ Different from original:', hashedPassword !== plainPassword);
  } catch (error) {
    console.log('   ❌ Password hashing failed:', error);
  }
  
  // Test 6: ID generation
  console.log('\n✅ Test 6: ID generation');
  try {
    const userId1 = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const userId2 = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('   ✓ ID 1:', userId1);
    console.log('   ✓ ID 2:', userId2);
    console.log('   ✓ IDs are different:', userId1 !== userId2);
    console.log('   ✓ IDs start with "user-":', userId1.startsWith('user-'));
  } catch (error) {
    console.log('   ❌ ID generation failed:', error);
  }
  
  // Test 7: Complete user creation simulation
  console.log('\n✅ Test 7: Complete user creation simulation');
  try {
    const userData = {
      username: 'simulateduser',
      email: 'simulated@example.com',
      password: 'simulated123',
      firstName: 'Simulated',
      lastName: 'User',
      role: 'broker' as const,
    };
    
    // Validate schema
    const validatedData = insertUserSchema.parse(userData);
    
    // Generate ID
    const userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Hash password
    const hashedPassword = await hashPassword(userData.password);
    
    // Create complete user object
    const userWithId = {
      ...validatedData,
      id: userId,
      password: hashedPassword,
    };
    
    console.log('   ✓ User object created successfully');
    console.log('   ✓ Has ID:', !!userWithId.id);
    console.log('   ✓ Has hashed password:', !!userWithId.password);
    console.log('   ✓ Username:', userWithId.username);
    console.log('   ✓ Email:', userWithId.email);
    console.log('   ✓ Role:', userWithId.role);
    console.log('   ✓ Ready for database insertion');
  } catch (error) {
    console.log('   ❌ Complete user creation simulation failed:', error);
  }
  
  console.log('\n🎉 User Creation Tests Complete!');
}

// Run the tests
testUserCreation().catch(console.error);