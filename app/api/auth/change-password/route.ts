import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { authController } from '@/lib/api/controllers/auth.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { buildSuccess, handleError } from '@/lib/api/utils/response';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    const body = await request.json();

    const result = await authController.changePassword(authenticatedRequest.user!.id, body);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

