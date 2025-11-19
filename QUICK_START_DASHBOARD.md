# Quick Start - Dress Rental Dashboard 🎀

## Prerequisites
- Node.js 18+ installed
- MongoDB running
- Existing backend API already set up

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Environment File
Create `.env.local` in the root:
```env
MONGODB_URI=mongodb://localhost:27017/dress-rental
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-min-32-chars
JWT_SECRET=your-jwt-secret-key-here
```

### 3. Seed Database (if needed)
```bash
npm run seed
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Open in Browser
Navigate to: **http://localhost:3000**

## First Login

After seeding, use the default credentials:
- **Email**: (check your seed script)
- **Password**: (check your seed script)

Or create a user via API:
```bash
POST /api/users
{
  "email": "admin@example.com",
  "password": "SecurePass123!",
  "name": "Admin User",
  "role": "super_admin"
}
```

## Dashboard Features

### 🏠 Main Dashboard (`/dashboard`)
- Revenue charts
- KPI cards
- Top rented dresses
- Real-time statistics

### 👗 Dresses (`/dresses`)
- View all dresses
- Search by name/code
- See availability status
- Pagination

### 📂 Categories (`/categories`)
- Manage dress categories
- Add/edit/delete (with permissions)

### 👥 Customers (`/customers`)
- Customer list
- Search by name/email/phone
- Contact information

### 📅 Rentals (`/rentals`)
- Active/completed/cancelled rentals
- Rental dates and prices
- Customer and dress details

### 🎁 Other Pages
- Discounts (placeholder)
- Users (placeholder)
- Branches (placeholder)

## Navigation

### Desktop
- Sidebar on the left
- Click menu items to navigate
- User profile in top-right

### Mobile
- Hamburger menu (☰) in top-left
- Tap to open navigation drawer
- Tap outside to close

## Permissions

The dashboard respects your user role:

### Super Admin
- ✅ All pages visible
- ✅ All actions available
- ✅ Can manage users and branches

### Branch Admin
- ✅ Dashboard, dresses, categories, customers, rentals
- ❌ Cannot manage users or branches
- ⚠️ Scoped to assigned branches only

## Responsive Design

The dashboard adapts to your screen:

- **Mobile (<768px)**: Drawer menu, card layouts
- **Tablet (768px+)**: Sidebar appears, tables visible
- **Desktop (1024px+)**: Full layout, two-column forms

## Common Tasks

### View Dresses
1. Click "Dresses" in sidebar
2. Use search to find specific items
3. Click row for details

### Create New Dress (if permission granted)
1. Go to Dresses page
2. Click "Add Dress" button
3. Fill in the form (form dialog to be implemented)

### Search Customers
1. Go to Customers page
2. Type in search box
3. Results filter in real-time

### Check Dashboard Stats
1. Go to Dashboard
2. View KPI cards at top
3. Scroll for revenue chart

## Troubleshooting

### Can't log in?
- Check `.env.local` has NEXTAUTH_SECRET
- Verify MongoDB is running
- Check credentials are correct

### Pages not loading?
- Check API routes are working (`/api/dresses`, etc.)
- Verify MongoDB connection
- Check browser console for errors

### Styling looks wrong?
- Clear browser cache
- Check Tailwind CSS is working
- Rebuild: `rm -rf .next && npm run dev`

### Permission denied?
- Check your user role in database
- Verify role has required permission
- Super admins have all permissions

## Project Structure (Quick Reference)

```
app/(dashboard)/     ← All main pages
components/          ← Reusable UI components
lib/client/hooks/    ← Data fetching hooks
middleware.ts        ← Auth protection
```

## Next Steps

1. ✅ Log in and explore
2. ✅ Check each page
3. ✅ Test on mobile device
4. 🔧 Add create/edit forms (optional)
5. 🔧 Integrate image upload (optional)
6. 🔧 Customize theme colors (optional)

## Color Theme

The dashboard uses a soft pastel "girly" theme:

- **Blush Pink**: `#F8D7E6` - Cards, backgrounds
- **Lavender**: `#E6D7F8` - Secondary elements
- **Mint**: `#D7F8F0` - Success states
- **Hot Pink**: `#FF4DA6` - Buttons, accents
- **Off-White**: `#FFFBFE` - Main background

To customize, edit `tailwind.config.ts`:
```ts
colors: {
  brand: {
    pink: '#YOUR_COLOR',
    // ...
  }
}
```

## Support & Documentation

- **Setup Guide**: See `FRONTEND_SETUP.md`
- **Implementation Details**: See `IMPLEMENTATION_COMPLETE.md`
- **API Examples**: See `API_EXAMPLES.md`
- **Backend Docs**: See `SWAGGER_DOCUMENTATION.md`

## Build for Production

```bash
npm run build
npm start
```

---

**Enjoy your beautiful dashboard! 💖**

For questions or issues, check the documentation files or review the code comments.













