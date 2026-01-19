/**
 * Server-side session utilities
 * Replacement for NextAuth's getServerSession
 */

import { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/api/utils/jwt';
import { userRepository } from '@/lib/api/repositories/user.repository';
import { connectDB } from '@/lib/config/database';

export interface ServerSession {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    assignedBranches: string[];
  };
}

/**
 * Get server session from request (replacement for NextAuth's getServerSession)
 * Extracts JWT token from Authorization header and returns user session
 */
export async function getServerSession(request: NextRequest): Promise<ServerSession | null> {
  try {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
      return null;
    }

    const token = authHeader.slice(7).trim();
    
    if (!token) {
      return null;
    }

    await connectDB();
    const payload = verifyToken(token);
    
    // Fetch full user to get assignedBranches and verify user exists and is active
    const user = await userRepository.findById(payload.userId);
    
    if (!user || !user.isActive) {
      return null;
    }

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        assignedBranches: (user.assignedBranches || []).map((id: string) => id.toString()),
      },
    };
  } catch {
    return null;
  }
}

/**
 * Require server session - throws error if not authenticated
 */
export async function requireServerSession(request: NextRequest): Promise<ServerSession> {
  const session = await getServerSession(request);
  
  if (!session) {
    throw new Error('Unauthorized');
  }
  
  return session;
}
