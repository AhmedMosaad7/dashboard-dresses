import { NextRequest } from 'next/server';
import { AuthenticationError } from '../utils/errors';
import { verifyToken } from '@/lib/api/utils/jwt';
import { userRepository } from '@/lib/api/repositories/user.repository';
import { connectDB } from '@/lib/config/database';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
    assignedBranches: string[];
  };
}

export async function requireAuth(request: NextRequest): Promise<AuthenticatedRequest> {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
    throw new AuthenticationError('Authorization header with Bearer token is required');
  }

  const token = authHeader.slice(7).trim();
  
  if (!token) {
    throw new AuthenticationError('Token is required');
  }

  try {
    await connectDB();
    const payload = verifyToken(token);
    
    // Fetch full user to get assignedBranches and verify user exists and is active
    const user = await userRepository.findById(payload.userId);
    
    if (!user) {
      throw new AuthenticationError('Invalid token - user not found');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Your account has been deactivated');
    }

    const authenticatedRequest = request as AuthenticatedRequest;
    authenticatedRequest.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      assignedBranches: (user.assignedBranches || []).map((id: string) => id.toString()),
    };
    
    return authenticatedRequest;
  } catch (error) {
    if (error instanceof AuthenticationError) {
      throw error;
    }
    throw new AuthenticationError('Invalid or expired token');
  }
}

export async function getAuthUser(request: NextRequest): Promise<AuthenticatedRequest['user'] | null> {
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
    const user = await userRepository.findById(payload.userId);
    
    if (!user || !user.isActive) {
      return null;
    }

    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      assignedBranches: (user.assignedBranches || []).map((id: string) => id.toString()),
    };
  } catch {
    return null;
  }
}

