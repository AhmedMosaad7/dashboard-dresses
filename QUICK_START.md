# Quick Start Guide

This guide will help you get the Dress Rental Management System up and running in minutes.

## Prerequisites

- Node.js 18 or higher
- MongoDB (local or cloud instance like MongoDB Atlas)
- A Cloudinary account (free tier works)

## Step 1: Environment Setup

Create a `.env.local` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/dress-rental

# Auth (generate strong secrets for production!)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-nextauth-key-change-me
JWT_SECRET=your-super-secret-jwt-key-change-me

# Cloudinary (get these from cloudinary.com/console)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# App Config (optional)
MAX_PAGE_LIMIT=100
DEFAULT_PAGE_LIMIT=10
```

### Getting Cloudinary Credentials

1. Sign up at [cloudinary.com](https://cloudinary.com/)
2. Go to Dashboard
3. Copy Cloud Name, API Key, and API Secret

## Step 2: Install Dependencies

```bash
npm install --legacy-peer-deps
```

## Step 3: Seed the Database

This will create initial admin users, branches, and categories:

```bash
npm run seed
```

**Default Login Credentials:**
- **Super Admin**: 
  - Email: `admin@example.com`
  - Password: `admin123`
- **Branch Admin**: 
  - Email: `branchadmin@example.com`
  - Password: `admin123`

⚠️ **Change these passwords immediately in production!**

## Step 4: Start the Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000/api`

**🎉 Swagger Documentation**: Visit `http://localhost:3000/api-docs` for interactive API documentation!

## Step 5: Test the API

### Login (Get Session Token)

```bash
POST http://localhost:3000/api/auth/signin
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

### Get Branches

```bash
GET http://localhost:3000/api/branches
```

You'll need to authenticate using NextAuth session cookies or implement a custom auth header.

## Common API Endpoints

### Branches
- `GET /api/branches` - List all branches
- `POST /api/branches` - Create a branch
- `GET /api/branches/[id]` - Get branch details
- `PUT /api/branches/[id]` - Update branch
- `DELETE /api/branches/[id]` - Delete branch

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create a category

### Dresses
- `GET /api/dresses` - List all dresses
- `POST /api/dresses` - Create a dress
- `GET /api/dresses/[id]` - Get dress details
- `GET /api/dresses/[id]/related` - Get related dresses

### Customers
- `GET /api/customers` - List all customers
- `POST /api/customers` - Create a customer

### Rentals
- `GET /api/rentals` - List all rentals
- `POST /api/rentals` - Create a rental
- `PUT /api/rentals/[id]` - Update rental

### Discounts
- `GET /api/discounts` - List all discounts
- `POST /api/discounts` - Create a discount
- `GET /api/discounts/calculate?dressId=X&originalPrice=100` - Calculate discounted price

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/revenue` - Get revenue by dress owner

### Users
- `GET /api/users` - List all users
- `POST /api/users` - Create a user
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user

## Example: Create a Complete Rental Flow

### 1. Create a Customer
```json
POST /api/customers
{
  "name": "John Doe",
  "phone": "+1234567890",
  "nationalId": "123456789",
  "address": "123 Main St, City"
}
```

### 2. Create a Dress
```json
POST /api/dresses
{
  "name": "Elegant Evening Gown",
  "description": "Beautiful blue evening gown",
  "dressOwner": "Owner Name",
  "category": "[category_id_from_seed]",
  "branch": "[branch_id_from_seed]",
  "color": "Blue",
  "size": "S",
  "rentalPrice": 150,
  "costPrice": 500,
  "photos": []
}
```

### 3. Check for Discounts
```json
GET /api/discounts/calculate?dressId=[dress_id]&originalPrice=150
```

### 4. Create a Rental
```json
POST /api/rentals
{
  "dress": "[dress_id]",
  "customer": "[customer_id]",
  "rentPrice": 150,
  "deposit": 50,
  "startDate": "2024-12-01",
  "endDate": "2024-12-03",
  "notes": "Special occasion rental"
}
```

## Query Parameters

All list endpoints support:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `search` - Search term

### Filtering Examples

**Dresses:**
```
GET /api/dresses?search=elegant&branchId=X&categoryId=Y&available=true&color=Blue&size=M
```

**Rentals:**
```
GET /api/rentals?status=active&branchId=X&dateFrom=2024-01-01&dateTo=2024-12-31
```

**Discounts:**
```
GET /api/discounts?active=true&branchId=X
```

## Troubleshooting

### Cannot connect to MongoDB
- Ensure MongoDB is running: `mongod` or check MongoDB Atlas connection string
- Verify MONGODB_URI in `.env.local`

### Authentication issues
- Make sure NEXTAUTH_SECRET is set in `.env.local`
- Clear browser cookies and try again

### Cloudinary upload fails
- Verify your Cloudinary credentials
- Check that the free tier hasn't exceeded limits

### Port 3000 already in use
```bash
# Use a different port
PORT=3001 npm run dev
```

## Next Steps

1. Change default admin passwords
2. Create your branches
3. Set up categories for your inventory
4. Start adding dresses
5. Configure discounts
6. Begin processing rentals

## Production Deployment

Before deploying to production:

1. ✅ Change all default passwords
2. ✅ Use strong secrets for NEXTAUTH_SECRET and JWT_SECRET
3. ✅ Set up proper MongoDB with authentication
4. ✅ Configure CORS if frontend is on different domain
5. ✅ Set up proper rate limiting
6. ✅ Enable HTTPS
7. ✅ Set up monitoring and logging
8. ✅ Configure backup strategy for MongoDB

## Need Help?

- Check the main README.md for detailed documentation
- Review the API response formats in README.md
- Look at the TypeScript types in the `types/` directory

Happy renting! 🎉

