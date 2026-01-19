import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Skip middleware for API routes (they handle auth themselves)
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Skip middleware for public routes
  const publicRoutes = ['/login', '/shop', '/api/public'];
  const isPublicRoute = publicRoutes.some(route => 
    request.nextUrl.pathname === route || 
    request.nextUrl.pathname.startsWith(route + '/')
  );

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Check for JWT token in cookie (client will store token in cookie or localStorage)
  // For dashboard routes, we'll let the client-side handle auth checks
  // The API routes will verify the token properly
  const token = request.cookies.get('auth_token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '');

  if (!token) {
    // Redirect to login if no token
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/dresses/:path*",
    "/categories/:path*",
    "/discounts/:path*",
    "/customers/:path*",
    "/rentals/:path*",
    "/users/:path*",
    "/branches/:path*",
  ],
};













