# Dress Rental Management System - Backend API

A comprehensive Next.js 15 backend API for managing a multi-branch dress rental business with role-based access control, dynamic discounts, and revenue tracking.

## Features

- 🔐 **Authentication & Authorization**: NextAuth.js with JWT and role-based permissions
- 🏢 **Multi-Branch Management**: Dynamic branch assignment for admins
- 👗 **Dress Inventory**: Complete dress management with categories, photos (Cloudinary), and related dresses
- 💰 **Discount System**: Flexible discounts (fixed/percentage) applicable to all dresses, categories, or branches
- 📋 **Rental Management**: Track rentals with deposits, remaining payments, and status
- 👥 **Customer Management**: Maintain customer records with unique phone numbers
- 📊 **Dashboard & Analytics**: Revenue by dress owner, active rentals, upcoming returns
- 🔍 **Advanced Filtering**: Pagination, search, and filtering on all list endpoints

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js
- **Validation**: Zod
- **Cloud Storage**: Cloudinary for image uploads
- **TypeScript**: Full type safety

## Project Structure

```
dashboard-dresses/
├── app/api/                    # API routes
│   ├── auth/                   # Authentication endpoints
│   ├── branches/               # Branch management
│   ├── categories/             # Category management
│   ├── dresses/                # Dress inventory
│   ├── discounts/              # Discount management
│   ├── rentals/                # Rental operations
│   ├── customers/              # Customer management
│   ├── dashboard/              # Analytics endpoints
│   └── users/                  # User management
├── lib/
│   ├── api/
│   │   ├── controllers/        # Business logic controllers
│   │   ├── services/           # Service layer
│   │   ├── repositories/       # Data access layer
│   │   ├── middleware/         # Auth, permissions, error handling
│   │   ├── utils/              # Utility functions
│   │   └── validations/        # Zod schemas
│   ├── config/                 # App configuration
│   └── constants/              # App constants
├── models/                     # Mongoose schemas
└── types/                      # TypeScript type definitions
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local or cloud)
- Cloudinary account (for image uploads)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd dashboard-dresses
```

2. Install dependencies:
```bash
npm install --legacy-peer-deps
```

3. Create a `.env.local` file in the root directory:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/dress-rental

# Auth
NEXTAUTH_URL=https://mennasdresses.vercel.app
NEXTAUTH_SECRET=your-nextauth-secret-change-this-in-production
JWT_SECRET=your-jwt-secret-change-this-in-production

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# App Config
MAX_PAGE_LIMIT=100
DEFAULT_PAGE_LIMIT=10
```

4. Start the development server:
```bash
npm run dev
```

The API will be available at `https://mennasdresses.vercel.app/api`

## API Documentation

### Interactive Swagger Documentation

Visit `https://mennasdresses.vercel.app/api-docs` for interactive API documentation with:
- Complete endpoint descriptions
- Request/response examples
- Try-it-out functionality
- Schema definitions

You can also access the raw OpenAPI spec at `https://mennasdresses.vercel.app/api/swagger`

### Manual API Testing

### Authentication

#### Login
```bash
POST /api/auth/signin
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

#### Change Password
```bash
POST /api/auth/change-password
Authorization: Bearer <token>

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}
```

### API Response Format

All endpoints return responses in the following format:

**Success (Single Item)**:
```json
{
  "success": true,
  "data": { ... }
}
```

**Success (List with Pagination)**:
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

**Error**:
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

### Common Query Parameters

All list endpoints support:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `search` - Search term for text fields

## Roles & Permissions

### Super Admin
- Full access to all branches
- Can create/update/delete users, branches, categories
- Access to global analytics

### Branch Admin
- Access only to assigned branches
- Can manage dresses, rentals, customers, discounts within their branches
- Access to branch-specific analytics

## Key Endpoints

### Branches
- `GET /api/branches` - List all branches (filtered by access)
- `POST /api/branches` - Create branch (super admin only)
- `GET /api/branches/[id]` - Get branch details
- `PUT /api/branches/[id]` - Update branch
- `DELETE /api/branches/[id]` - Delete branch

### Dresses
- `GET /api/dresses?branchId=X&categoryId=Y&available=true`
- `POST /api/dresses` - Create dress
- `GET /api/dresses/[id]` - Get dress details
- `GET /api/dresses/[id]/related` - Get related dresses
- `PUT /api/dresses/[id]` - Update dress
- `DELETE /api/dresses/[id]` - Delete dress

### Discounts
- `GET /api/discounts?active=true&branchId=X`
- `POST /api/discounts` - Create discount
- `GET /api/discounts/calculate?dressId=X&originalPrice=100` - Calculate final price
- `PUT /api/discounts/[id]` - Update discount
- `DELETE /api/discounts/[id]` - Delete discount

### Rentals
- `GET /api/rentals?status=active&branchId=X&dateFrom=2024-01-01`
- `POST /api/rentals` - Create rental
- `PUT /api/rentals/[id]` - Update rental status/details

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/revenue` - Get revenue by dress owner

## Development

### Database Seeding

Create a super admin user manually through MongoDB or create a seed script:

```javascript
// Run in MongoDB shell or create a seed script
db.users.insertOne({
  email: "admin@example.com",
  password: "$2a$10$hashedPasswordHere", // Use bcrypt to hash
  name: "Super Admin",
  role: "super_admin",
  assignedBranches: [],
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### Running in Production

```bash
npm run build
npm start
```

## Error Handling

The API uses consistent error handling with appropriate HTTP status codes:
- `400`npm - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate entries)
- `429` - Too Many Requests (rate limiting)
- `500` - Internal Server Error

## Contributing

1. Create a feature branch
2. Make your changes
3. Ensure all TypeScript types are correct
4. Test your changes
5. Submit a pull request

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues or questions, please create an issue in the repository.
