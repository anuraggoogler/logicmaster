import { describe, it, expect, beforeEach, beforeAll, afterAll } from '@jest/globals';
import { storage } from '../storage';
import { hashPassword, comparePasswords } from '../auth';
import { insertUserSchema } from '@shared/schema';

describe('User Management', () => {
  let testUserId: string;
  let adminUserId: string;

  beforeAll(async () => {
    // Create a test admin user for testing
    const adminData = {
      id: 'test-admin-' + Date.now(),
      username: 'testadmin',
      email: 'admin@test.com',
      password: await hashPassword('testpassword'),
      firstName: 'Test',
      lastName: 'Admin',
      role: 'admin' as const,
    };
    
    const adminUser = await storage.createUser(adminData);
    adminUserId = adminUser.id;
  });

  afterAll(async () => {
    // Clean up test users
    try {
      if (testUserId) {
        await storage.deleteUser(testUserId);
      }
      if (adminUserId) {
        await storage.deleteUser(adminUserId);
      }
    } catch (error) {
      console.log('Cleanup error (expected):', error);
    }
  });

  describe('User Creation', () => {
    it('should create a new user with all required fields', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'testpassword',
        firstName: 'Test',
        lastName: 'User',
        role: 'user' as const,
      };

      // Test schema validation
      const validatedData = insertUserSchema.parse(userData);
      expect(validatedData.username).toBe('testuser');
      expect(validatedData.email).toBe('test@example.com');
      expect(validatedData.role).toBe('user');

      // Test user creation with generated ID
      const userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const hashedPassword = await hashPassword(userData.password);
      
      const userWithId = {
        ...userData,
        id: userId,
        password: hashedPassword,
      };

      const createdUser = await storage.createUser(userWithId);
      testUserId = createdUser.id;

      expect(createdUser.id).toBe(userId);
      expect(createdUser.username).toBe('testuser');
      expect(createdUser.email).toBe('test@example.com');
      expect(createdUser.role).toBe('user');
      expect(createdUser.password).not.toBe('testpassword'); // Should be hashed
      expect(createdUser.createdAt).toBeDefined();
      expect(createdUser.updatedAt).toBeDefined();
    });

    it('should fail validation with missing required fields', () => {
      const incompleteData = {
        username: 'testuser',
        // Missing email, password, etc.
      };

      expect(() => insertUserSchema.parse(incompleteData)).toThrow();
    });

    it('should fail validation with invalid email format', () => {
      const invalidData = {
        username: 'testuser',
        email: 'invalid-email',
        password: 'testpassword',
        firstName: 'Test',
        lastName: 'User',
        role: 'user' as const,
      };

      expect(() => insertUserSchema.parse(invalidData)).toThrow();
    });

    it('should fail validation with invalid role', () => {
      const invalidData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'testpassword',
        firstName: 'Test',
        lastName: 'User',
        role: 'invalid-role' as any,
      };

      expect(() => insertUserSchema.parse(invalidData)).toThrow();
    });
  });

  describe('User Retrieval', () => {
    beforeEach(async () => {
      // Create a test user for retrieval tests
      const userData = {
        id: `test-user-${Date.now()}`,
        username: 'retrievaltest',
        email: 'retrieval@test.com',
        password: await hashPassword('password'),
        firstName: 'Retrieval',
        lastName: 'Test',
        role: 'broker' as const,
      };

      const user = await storage.createUser(userData);
      testUserId = user.id;
    });

    it('should retrieve user by ID', async () => {
      const user = await storage.getUser(testUserId);
      expect(user).toBeDefined();
      expect(user!.id).toBe(testUserId);
      expect(user!.username).toBe('retrievaltest');
      expect(user!.role).toBe('broker');
    });

    it('should retrieve user by username', async () => {
      const user = await storage.getUserByUsername('retrievaltest');
      expect(user).toBeDefined();
      expect(user!.id).toBe(testUserId);
      expect(user!.username).toBe('retrievaltest');
      expect(user!.role).toBe('broker');
    });

    it('should return undefined for non-existent user ID', async () => {
      const user = await storage.getUser('non-existent-id');
      expect(user).toBeUndefined();
    });

    it('should return undefined for non-existent username', async () => {
      const user = await storage.getUserByUsername('non-existent-username');
      expect(user).toBeUndefined();
    });

    it('should retrieve all users', async () => {
      const users = await storage.getAllUsers();
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
      
      // Find our test user
      const testUser = users.find(u => u.id === testUserId);
      expect(testUser).toBeDefined();
      expect(testUser!.username).toBe('retrievaltest');
    });
  });

  describe('User Updates', () => {
    beforeEach(async () => {
      // Create a test user for update tests
      const userData = {
        id: `test-user-${Date.now()}`,
        username: 'updatetest',
        email: 'update@test.com',
        password: await hashPassword('password'),
        firstName: 'Update',
        lastName: 'Test',
        role: 'user' as const,
      };

      const user = await storage.createUser(userData);
      testUserId = user.id;
    });

    it('should update user fields', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        email: 'updated@test.com',
      };

      const updatedUser = await storage.updateUser(testUserId, updateData);
      expect(updatedUser.firstName).toBe('Updated');
      expect(updatedUser.lastName).toBe('Name');
      expect(updatedUser.email).toBe('updated@test.com');
      expect(updatedUser.username).toBe('updatetest'); // Should remain unchanged
      expect(updatedUser.updatedAt).toBeDefined();
    });

    it('should update user role', async () => {
      const updateData = {
        role: 'admin' as const,
      };

      const updatedUser = await storage.updateUser(testUserId, updateData);
      expect(updatedUser.role).toBe('admin');
    });

    it('should update user password', async () => {
      const newPassword = 'newpassword123';
      const hashedPassword = await hashPassword(newPassword);
      
      const updateData = {
        password: hashedPassword,
      };

      const updatedUser = await storage.updateUser(testUserId, updateData);
      expect(updatedUser.password).toBe(hashedPassword);
      
      // Verify password can be compared
      const isValid = await comparePasswords(newPassword, updatedUser.password);
      expect(isValid).toBe(true);
    });
  });

  describe('User Deletion', () => {
    it('should delete a user', async () => {
      // Create a user to delete
      const userData = {
        id: `test-user-${Date.now()}`,
        username: 'deletetest',
        email: 'delete@test.com',
        password: await hashPassword('password'),
        firstName: 'Delete',
        lastName: 'Test',
        role: 'user' as const,
      };

      const user = await storage.createUser(userData);
      const userIdToDelete = user.id;

      // Verify user exists
      const existingUser = await storage.getUser(userIdToDelete);
      expect(existingUser).toBeDefined();

      // Delete user
      await storage.deleteUser(userIdToDelete);

      // Verify user no longer exists
      const deletedUser = await storage.getUser(userIdToDelete);
      expect(deletedUser).toBeUndefined();
    });

    it('should handle deleting non-existent user gracefully', async () => {
      // Should not throw error when deleting non-existent user
      await expect(storage.deleteUser('non-existent-id')).resolves.not.toThrow();
    });
  });

  describe('Password Management', () => {
    it('should hash passwords correctly', async () => {
      const plainPassword = 'testpassword123';
      const hashedPassword = await hashPassword(plainPassword);

      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(plainPassword);
      expect(hashedPassword.includes('.')).toBe(true); // Should contain salt separator
    });

    it('should compare passwords correctly', async () => {
      const plainPassword = 'testpassword123';
      const hashedPassword = await hashPassword(plainPassword);

      const isValidCorrect = await comparePasswords(plainPassword, hashedPassword);
      expect(isValidCorrect).toBe(true);

      const isValidIncorrect = await comparePasswords('wrongpassword', hashedPassword);
      expect(isValidIncorrect).toBe(false);
    });

    it('should generate unique hashes for same password', async () => {
      const plainPassword = 'testpassword123';
      const hash1 = await hashPassword(plainPassword);
      const hash2 = await hashPassword(plainPassword);

      expect(hash1).not.toBe(hash2); // Different salts should produce different hashes
      
      // But both should validate correctly
      const isValid1 = await comparePasswords(plainPassword, hash1);
      const isValid2 = await comparePasswords(plainPassword, hash2);
      expect(isValid1).toBe(true);
      expect(isValid2).toBe(true);
    });
  });

  describe('User Roles', () => {
    it('should accept valid user roles', () => {
      const validRoles = ['admin', 'broker', 'user'];
      
      validRoles.forEach(role => {
        const userData = {
          username: 'testuser',
          email: 'test@example.com',
          password: 'testpassword',
          firstName: 'Test',
          lastName: 'User',
          role: role as 'admin' | 'broker' | 'user',
        };

        expect(() => insertUserSchema.parse(userData)).not.toThrow();
      });
    });

    it('should reject invalid user roles', () => {
      const invalidRoles = ['superuser', 'guest', 'moderator', ''];
      
      invalidRoles.forEach(role => {
        const userData = {
          username: 'testuser',
          email: 'test@example.com',
          password: 'testpassword',
          firstName: 'Test',
          lastName: 'User',
          role: role as any,
        };

        expect(() => insertUserSchema.parse(userData)).toThrow();
      });
    });
  });
});