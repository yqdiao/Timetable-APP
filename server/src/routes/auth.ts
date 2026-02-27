import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs/promises';
import path from 'path';
import { User, AuthResponse, RegisterRequest, LoginRequest } from '../types';

const router = Router();

// Path to users.json file (persistent storage)
const USERS_FILE = path.join(__dirname, '../data/users.json');

/**
 * Helper: Read users from JSON file
 */
const readUsers = async (): Promise<User[]> => {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, return empty array
    return [];
  }
};

/**
 * Helper: Write users to JSON file
 */
const writeUsers = async (users: User[]): Promise<void> => {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
};

/**
 * POST /api/auth/register
 *
 * Registers a new user.
 * - Validates email format and password length
 * - Checks if email already exists
 * - Hashes password with bcrypt (10 salt rounds)
 * - Stores user in users.json
 * - Returns JWT token and user info
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password }: RegisterRequest = req.body;

    // Input validation
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Invalid email format' });
      return;
    }

    // Read existing users to check for duplicates
    const users = await readUsers();
    
    // Check if email already registered
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    // Hash the password with bcrypt (10 salt rounds)
    // bcrypt adds random salt and hashes the password + salt
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user object
    const newUser: User = {
      id: Date.now().toString(), // Simple ID generation using timestamp
      email,
      password: hashedPassword
    };

    // Save new user to file
    users.push(newUser);
    await writeUsers(users);

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' } // Token expires in 7 days
    );

    // Return token and user info (excluding password)
    const response: AuthResponse = {
      token,
      user: {
        id: newUser.id,
        email: newUser.email
      }
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

/**
 * POST /api/auth/login
 *
 * Authenticates an existing user.
 * - Verifies email exists
 * - Compares password hash using bcrypt.compare
 * - Returns JWT token on success
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password }: LoginRequest = req.body;

    // Input validation
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    // Read users from file
    const users = await readUsers();
    
    // Find user by email
    const user = users.find(u => u.email === email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Compare provided password with stored hash
    // bcrypt.compare handles the salt internally
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    // Return token and user info (excluding password)
    const response: AuthResponse = {
      token,
      user: {
        id: user.id,
        email: user.email
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

export default router;
