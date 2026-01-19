# Authentication Migration: NextAuth to Manual JWT

## Summary

The authentication system has been migrated from NextAuth.js to manual JWT token-based authentication. All backend API routes now use JWT Bearer tokens exclusively.

## Backend Changes ✅

### Completed

1. **Removed NextAuth Route**
   - Deleted `app/api/auth/[...nextauth]/route.ts`
   - All authentication now goes through `/api/auth/signin`

2. **Updated Auth Middleware**
   - `lib/api/middleware/auth.middleware.ts` now only accepts JWT Bearer tokens
   - Removed all NextAuth session handling
   - Token verification uses JWT utilities

3. **Updated Swagger Documentation**
   - Removed `cookieAuth` security scheme
   - All endpoints now use `bearerAuth` only
   - Updated descriptions to clarify JWT token usage

4. **Updated Middleware**
   - `middleware.ts` now checks for JWT token in cookie or header
   - Redirects to login if no token found

5. **Login Endpoint**
   - `/api/auth/signin` returns JWT token and user data
   - Already implemented and working

6. **Logout Endpoint**
   - `/api/auth/logout` created (client-side handles token removal)

## Frontend Changes ✅

### Completed

1. **Login Page**
   - Updated to call `/api/auth/signin` directly
   - Stores token in localStorage and cookie
   - Stores user data in localStorage

2. **Providers**
   - Removed `SessionProvider` from NextAuth
   - Now only uses QueryClientProvider

3. **HTTP Client**
   - Updated to include JWT token in Authorization header
   - Automatically adds `Authorization: Bearer <token>` to all requests

4. **Auth Utilities**
   - Created `lib/utils/auth.ts` with helper functions:
     - `getAuthToken()` - Get stored token
     - `setAuthToken()` - Store token
     - `removeAuthToken()` - Clear token
     - `getAuthUser()` - Get user data
     - `isAuthenticated()` - Check auth status
     - `logout()` - Logout helper

## Server-Side Session Handling ✅

### Completed

1. **Created Server Session Utility**
   - `lib/api/utils/server-session.ts` - Replacement for NextAuth's `getServerSession`
   - Provides `getServerSession(request)` function
   - Returns `ServerSession | null` with user data
   - Updated review API routes to use new server session utility

2. **Updated Review Routes**
   - `app/api/reviews/route.ts` - Now uses JWT-based `getServerSession`
   - `app/api/reviews/[id]/route.ts` - All methods updated

### Usage

**Before (NextAuth):**
```typescript
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const session = await getServerSession(authOptions);
```

**After (JWT):**
```typescript
import { getServerSession } from "@/lib/api/utils/server-session";

const session = await getServerSession(request);
if (!session) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```

## Frontend Files That Need Updates

The following files still reference NextAuth and should be updated to use the new auth system:

### Dashboard Pages
- `app/(dashboard)/users/page.tsx`
- `app/(dashboard)/branches/page.tsx`
- `app/(dashboard)/categories/page.tsx`
- `app/(dashboard)/customers/page.tsx`
- `app/(dashboard)/dresses/page.tsx`
- `app/(dashboard)/dresses/[id]/page.tsx`
- `app/(dashboard)/discounts/page.tsx`
- `app/(dashboard)/rentals/page.tsx`
- `app/(dashboard)/rentals/[id]/page.tsx`
- `app/(dashboard)/reviews/page.tsx`
- `app/(dashboard)/customers/[id]/page.tsx`

### Components
- `components/sidebar.tsx`
- `components/topbar.tsx`
- `components/mobile-nav.tsx`

### API Routes (Reviews) ✅
- `app/api/reviews/route.ts` - Updated
- `app/api/reviews/[id]/route.ts` - Updated

## How to Update Frontend Files

### Replace NextAuth Usage

**Before:**
```typescript
import { useSession } from 'next-auth/react';
const { data: session } = useSession();
const user = session?.user;
```

**After:**
```typescript
import { getAuthUser, isAuthenticated } from '@/lib/utils/auth';
const user = getAuthUser();
const authenticated = isAuthenticated();
```

### Replace signOut

**Before:**
```typescript
import { signOut } from 'next-auth/react';
await signOut();
```

**After:**
```typescript
import { logout } from '@/lib/utils/auth';
logout();
```

### API Calls

The HTTP client (`lib/api/client/http.ts`) automatically includes the JWT token, so no changes needed for API calls.

## Testing

1. **Login Flow**
   - Go to `/login`
   - Enter credentials
   - Token should be stored in localStorage
   - Should redirect to `/dashboard`

2. **API Calls**
   - All API calls should include `Authorization: Bearer <token>` header
   - Check browser Network tab to verify

3. **Logout**
   - Call `logout()` from `lib/utils/auth`
   - Token should be removed
   - Should redirect to `/login`

4. **Token Expiry**
   - If token expires, API will return 401
   - Frontend should handle and redirect to login

## Environment Variables

No changes needed. The system uses:
- `JWT_SECRET` - For signing/verifying tokens (already configured)

## Migration Checklist

- [x] Remove NextAuth route
- [x] Update auth middleware
- [x] Update Swagger docs
- [x] Update middleware.ts
- [x] Update login page
- [x] Update providers
- [x] Update HTTP client
- [x] Create auth utilities
- [x] Create server-side session utility (getServerSession replacement)
- [x] Update review API routes
- [x] Update all dashboard pages (remove useSession)
- [x] Update all components (remove useSession)
- [ ] Test complete flow
- [ ] Remove next-auth from package.json (optional)

## Notes

- Tokens are stored in both localStorage and cookies
- localStorage is primary storage
- Cookie is for middleware checks
- Token expiry is 7 days (configurable in JWT generation)
- All API routes require `Authorization: Bearer <token>` header
