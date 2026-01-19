import { NextRequest } from 'next/server';
import { buildSuccess, handleError } from '@/lib/api/utils/response';

export async function POST(request: NextRequest) {
  try {
    // Logout is handled client-side by removing the token
    // This endpoint is for consistency and can be used for server-side cleanup if needed
    return buildSuccess({ message: 'Logged out successfully' });
  } catch (error) {
    return handleError(error);
  }
}
