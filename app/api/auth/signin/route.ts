import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { authService } from '@/lib/api/services/auth.service';
import { buildSuccess, handleError } from '@/lib/api/utils/response';

export async function POST(request: NextRequest) {
	try {
		await connectDB();
		const body = await request.json();
		const { email, password } = body || {};

		if (!email || !password) {
			return handleError(new Error('Email and password are required'));
		}

		const { user, token } = await authService.login(email, password);
		return buildSuccess({ user, token });
	} catch (error) {
		return handleError(error);
	}
}
