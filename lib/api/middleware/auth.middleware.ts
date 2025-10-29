import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { AuthenticationError } from '../utils/errors';
import { verifyToken } from '@/lib/api/utils/jwt';
import { userRepository } from '@/lib/api/repositories/user.repository';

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
  // 1) Try Bearer token first (for Swagger and programmatic access)
  const authHeader = request.headers.get('authorization');
  console.log('authHeader', authHeader);
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    try {
      const payload = verifyToken(token);
      // Fetch full user to get assignedBranches
      const user = await userRepository.findById(payload.userId);
      if (!user) throw new AuthenticationError('Invalid token user');

      const authenticatedRequest = request as AuthenticatedRequest;
      authenticatedRequest.user = {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        assignedBranches: (user.assignedBranches || []).map((id: string) => id.toString()),
      };
      return authenticatedRequest;
    } catch {
      // fallthrough to session auth
    }
  }

  // 2) Fallback to NextAuth session (cookie-based)
  const session = await getServerSession(authOptions);
  if (session && session.user) {
    const authenticatedRequest = request as AuthenticatedRequest;
    authenticatedRequest.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      assignedBranches: session.user.assignedBranches || [],
    };
    return authenticatedRequest;
  }

  throw new AuthenticationError('You must be logged in to access this resource');
}

export async function getAuthUser(): Promise<AuthenticatedRequest['user'] | null> {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role,
    assignedBranches: session.user.assignedBranches || [],
  };
}

