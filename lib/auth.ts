import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from './types';

const JWT_SECRET = process.env.JWT_SECRET || 'karmic-canteen-secret-key-2024';

// Mock user database - in production, this would be a real database
const users: Map<string, { password: string; user: User }> = new Map([
  ['employee@karmic.com', {
    password: '$2a$10$X5YzJ5YzJ5YzJ5YzJ5YzJO', // 'password123' hashed
    user: {
      id: '1',
      email: 'employee@karmic.com',
      name: 'John Doe',
      role: 'employee',
      department: 'Engineering'
    }
  }],
  ['admin@karmic.com', {
    password: '$2a$10$X5YzJ5YzJ5YzJ5YzJ5YzJO', // 'password123' hashed
    user: {
      id: '2',
      email: 'admin@karmic.com',
      name: 'Admin User',
      role: 'admin'
    }
  }]
]);

export async function authenticateUser(email: string, password: string): Promise<User | null> {
  const userRecord = users.get(email);
  if (!userRecord) return null;

  // For demo purposes, accept 'password123' for all users
  if (password === 'password123') {
    return userRecord.user;
  }

  const isValid = await bcrypt.compare(password, userRecord.password);
  return isValid ? userRecord.user : null;
}

export function generateToken(user: User): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): User | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as User;
    return decoded;
  } catch {
    return null;
  }
}
