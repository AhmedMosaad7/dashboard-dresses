# Dress Rental Dashboard - Frontend Setup

## Overview
A beautiful, responsive dashboard built with Next.js 16, Tailwind CSS, and shadcn/ui featuring a soft pastel "girly" design theme.

## Stack
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: SWR for server state
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Auth**: NextAuth.js
- **Theme**: Soft pastel (blush pink, lavender, mint)

## Features Implemented

### Authentication & Authorization
- ✅ NextAuth.js integration with credentials provider
- ✅ Protected routes via middleware
- ✅ Role-based permissions (Super Admin, Branch Admin)
- ✅ Permission checks on all pages and actions
- ✅ Login page with gradient styling

### Layout & Navigation
- ✅ Responsive sidebar (desktop) / bottom nav (mobile)
- ✅ Collapsible mobile menu with drawer
- ✅ Role-based menu items (permissions enforced)
- ✅ User profile section in topbar
- ✅ Sign out functionality

### Pages
- ✅ Dashboard - KPIs, revenue charts, top dresses
- ✅ Dresses - List with search, pagination, CRUD operations
- ✅ Categories - List with pagination
- ✅ Customers - List with search and pagination
- ✅ Rentals - List with status indicators
- ✅ Discounts - Placeholder (ready for implementation)
- ✅ Users - Placeholder (ready for implementation)
- ✅ Branches - Placeholder (ready for implementation)

### Components
- ✅ DataTable - Responsive tables (desktop) / cards (mobile)
- ✅ Form components with validation
- ✅ Loading states and skeletons
- ✅ Empty states with icons
- ✅ Toast notifications
- ✅ Dialog/Modal components
- ✅ Button variants (primary, secondary, ghost, outline)
- ✅ Input fields with error states

### Responsive Design
- ✅ Mobile-first approach
- ✅ Breakpoints: xs < 640, sm 640+, md 768+, lg 1024+, xl 1280+
- ✅ Tables convert to cards on mobile
- ✅ Collapsible sidebar → mobile drawer
- ✅ Touch-friendly buttons (min 44px)
- ✅ Responsive charts
- ✅ Optimized layout for all devices

### Theme & Styling
- ✅ Soft pastel color palette
- ✅ Blush pink (#F8D7E6), lavender (#E6D7F8), mint (#D7F8F0)
- ✅ Hot pink accent (#FF4DA6) for CTAs
- ✅ Gradient backgrounds and buttons
- ✅ Glass morphism effects on cards
- ✅ Smooth transitions and animations
- ✅ Respects `prefers-reduced-motion`

## Getting Started

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Environment Variables
Create a `.env.local` file:
\`\`\`env
# Database
MONGODB_URI=your_mongodb_connection_string

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_key_here

# JWT
JWT_SECRET=your_jwt_secret_here

# Cloudinary (optional, for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
\`\`\`

### 3. Seed Database (Optional)
\`\`\`bash
npm run seed
\`\`\`

### 4. Run Development Server
\`\`\`bash
npm run dev
\`\`\`

Visit [http://localhost:3000](http://localhost:3000)

## Default Login Credentials

After seeding, you can log in with:
- **Email**: Check your seed script for created users
- **Password**: Check your seed script

## Project Structure

\`\`\`
app/
├── (dashboard)/          # Protected dashboard routes
│   ├── layout.tsx        # Dashboard layout with sidebar
│   ├── dashboard/        # Main dashboard page
│   ├── dresses/          # Dresses CRUD
│   ├── categories/       # Categories management
│   ├── customers/        # Customers management
│   ├── rentals/          # Rentals management
│   ├── discounts/        # Discounts management
│   ├── users/            # Users management
│   └── branches/         # Branches management
├── api/                  # API routes (existing backend)
├── login/                # Login page
└── layout.tsx            # Root layout

components/
├── ui/                   # shadcn/ui components
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── table.tsx
│   ├── dialog.tsx
│   ├── label.tsx
│   └── toast.tsx
├── sidebar.tsx           # Desktop sidebar
├── topbar.tsx            # Top navigation bar
├── mobile-nav.tsx        # Mobile navigation drawer
├── data-table.tsx        # Reusable data table component
├── empty-state.tsx       # Empty state component
├── loading-spinner.tsx   # Loading spinner
├── form-field.tsx        # Form field wrapper
└── providers.tsx         # App providers (SessionProvider, etc.)

lib/
├── client/
│   ├── http.ts           # API client
│   └── hooks/            # SWR hooks for each resource
│       ├── use-dresses.ts
│       ├── use-categories.ts
│       ├── use-customers.ts
│       ├── use-rentals.ts
│       └── use-dashboard.ts
├── cn.ts                 # Class name utility
└── permissions.ts        # Permission helpers

middleware.ts             # Auth middleware for protected routes
\`\`\`

## Permission System

The dashboard enforces permissions at multiple levels:

1. **Middleware**: Protects routes, redirects to /login if not authenticated
2. **Navigation**: Only shows menu items user has permission to access
3. **Page Level**: Conditional rendering of create/edit/delete buttons
4. **API Level**: Backend validates all permissions

### Permission Mapping
- **Super Admin**: All permissions
- **Branch Admin**: Limited to assigned branches
  - Can manage: dresses, categories, discounts, customers, rentals
  - Cannot manage: users, branches, global settings

## Responsive Patterns

### Navigation
- **Desktop (md+)**: Fixed sidebar
- **Mobile (<md)**: Hidden sidebar, hamburger menu opens drawer

### Data Tables
- **Desktop**: Full table with all columns
- **Mobile**: Card layout with essential info only

### Forms
- **Desktop (lg+)**: Two-column layout
- **Mobile**: Single-column, larger tap targets

### Charts
- **All sizes**: Responsive containers, reduced labels on mobile

## Color Palette

\`\`\`css
--brand-pink: #F8D7E6       /* Blush pink - cards, backgrounds */
--brand-lavender: #E6D7F8   /* Lavender - secondary elements */
--brand-mint: #D7F8F0       /* Mint - success states */
--brand-hot: #FF4DA6        /* Hot pink - CTAs, accents */
--brand-ink: #313244        /* Charcoal - text */
--brand-off-white: #FFFBFE  /* Off-white - backgrounds */
\`\`\`

## Next Steps

To complete the implementation:

1. **Add Form Dialogs**: Create/Edit modals for each resource
2. **Image Upload**: Integrate Cloudinary for dress photos
3. **Advanced Filters**: Add more filter options to tables
4. **Bulk Actions**: Select multiple items for batch operations
5. **Export**: CSV/PDF export for reports
6. **Notifications**: Real-time updates with WebSockets
7. **Dark Mode**: Add theme toggle (optional)

## Performance Optimizations

- ✅ SWR for caching and revalidation
- ✅ Lazy loading with Next.js dynamic imports
- ✅ Optimized images with next/image
- ✅ Pagination to limit data fetching
- ✅ Debounced search inputs

## Accessibility

- ✅ Semantic HTML
- ✅ ARIA labels for interactive elements
- ✅ Keyboard navigation support
- ✅ Focus indicators
- ✅ Reduced motion support
- ✅ Color contrast compliance

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Troubleshooting

### Build Errors
- Clear `.next` folder and rebuild
- Delete `node_modules` and reinstall

### Style Issues
- Ensure Tailwind config is correct
- Check that globals.css is imported in root layout

### API Connection
- Verify MONGODB_URI is set correctly
- Check that API routes are working
- Confirm NEXTAUTH_SECRET is configured

## License
Private - All rights reserved













