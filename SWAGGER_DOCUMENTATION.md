# 📚 Swagger API Documentation

## Interactive API Documentation

Your Dress Rental Management System now includes comprehensive, interactive API documentation powered by Swagger UI.

## 🚀 Access the Documentation

### Option 1: Interactive Swagger UI (Recommended)

Visit: **`http://localhost:3000/api-docs`**

Features:
- ✅ Browse all API endpoints
- ✅ View request/response schemas
- ✅ See example payloads
- ✅ Try out endpoints directly in the browser
- ✅ Authentication support
- ✅ Real-time testing

### Option 2: OpenAPI JSON Specification

Download the spec: **`http://localhost:3000/api/swagger`**

Use with:
- Postman (File → Import)
- Insomnia
- REST Client extensions
- API testing tools
- Code generators

## 📖 Documentation Coverage

All **21 API routes** are fully documented with:

### Authentication
- ✅ POST `/api/auth/signin` - User login
- ✅ POST `/api/auth/change-password` - Change password

### Users (5 endpoints)
- ✅ GET `/api/users` - List users with pagination
- ✅ POST `/api/users` - Create user
- ✅ GET `/api/users/{id}` - Get user details
- ✅ PUT `/api/users/{id}` - Update user
- ✅ DELETE `/api/users/{id}` - Delete user

### Branches (5 endpoints)
- ✅ GET `/api/branches` - List branches
- ✅ POST `/api/branches` - Create branch
- ✅ GET `/api/branches/{id}` - Get branch
- ✅ PUT `/api/branches/{id}` - Update branch
- ✅ DELETE `/api/branches/{id}` - Delete branch

### Categories (5 endpoints)
- ✅ GET `/api/categories` - List categories
- ✅ POST `/api/categories` - Create category
- ✅ GET `/api/categories/{id}` - Get category
- ✅ PUT `/api/categories/{id}` - Update category
- ✅ DELETE `/api/categories/{id}` - Delete category

### Dresses (6 endpoints)
- ✅ GET `/api/dresses` - List dresses with filters
- ✅ POST `/api/dresses` - Create dress
- ✅ GET `/api/dresses/{id}` - Get dress details
- ✅ GET `/api/dresses/{id}/related` - Get related dresses
- ✅ PUT `/api/dresses/{id}` - Update dress
- ✅ DELETE `/api/dresses/{id}` - Delete dress

### Discounts (6 endpoints)
- ✅ GET `/api/discounts` - List discounts
- ✅ POST `/api/discounts` - Create discount
- ✅ GET `/api/discounts/calculate` - Calculate discount
- ✅ GET `/api/discounts/{id}` - Get discount
- ✅ PUT `/api/discounts/{id}` - Update discount
- ✅ DELETE `/api/discounts/{id}` - Delete discount

### Customers (5 endpoints)
- ✅ GET `/api/customers` - List customers
- ✅ POST `/api/customers` - Create customer
- ✅ GET `/api/customers/{id}` - Get customer
- ✅ PUT `/api/customers/{id}` - Update customer
- ✅ DELETE `/api/customers/{id}` - Delete customer

### Rentals (4 endpoints)
- ✅ GET `/api/rentals` - List rentals with filters
- ✅ POST `/api/rentals` - Create rental
- ✅ GET `/api/rentals/{id}` - Get rental
- ✅ PUT `/api/rentals/{id}` - Update rental

### Dashboard (2 endpoints)
- ✅ GET `/api/dashboard/stats` - Dashboard statistics
- ✅ GET `/api/dashboard/revenue` - Revenue by owner

## 🎯 Features of the Documentation

### 1. Complete Schema Definitions

All data models are documented:
- User
- Branch
- Category
- Dress
- Discount
- Customer
- Rental
- Pagination
- Error responses

### 2. Request Examples

Every endpoint includes:
- Required parameters
- Optional parameters
- Request body examples
- Query parameter examples

### 3. Response Examples

Sample responses for:
- Success scenarios
- Error scenarios
- Pagination metadata
- Nested/populated data

### 4. Authentication

Clear documentation of:
- Cookie-based authentication
- NextAuth session handling
- Required authentication for endpoints

### 5. Tags & Organization

Endpoints grouped by:
- Authentication
- Users
- Branches
- Categories
- Dresses
- Discounts
- Customers
- Rentals
- Dashboard

## 🧪 How to Use Swagger UI

### 1. Start the Server

```bash
npm run dev
```

### 2. Open Swagger UI

Navigate to: `http://localhost:3000/api-docs`

### 3. Authenticate

1. Click on any protected endpoint
2. Click "Try it out"
3. First, login via `/api/auth/signin`
4. Session cookie will be set automatically
5. Test other endpoints

### 4. Try Endpoints

1. Select an endpoint (e.g., GET `/api/branches`)
2. Click "Try it out"
3. Modify parameters if needed
4. Click "Execute"
5. View the response

## 📝 Example Workflow

### Create a Complete Rental

1. **Login** - POST `/api/auth/signin`
   ```json
   {
     "email": "admin@example.com",
     "password": "admin123"
   }
   ```

2. **Create Customer** - POST `/api/customers`
   ```json
   {
     "name": "Jane Smith",
     "phone": "+1234567890",
     "nationalId": "123456789",
     "address": "456 Oak Ave"
   }
   ```

3. **Create Dress** - POST `/api/dresses`
   ```json
   {
     "name": "Evening Gown",
     "description": "Beautiful gown",
     "dressOwner": "Owner A",
     "category": "category_id",
     "branch": "branch_id",
     "color": "Blue",
     "size": "M",
     "rentalPrice": 150,
     "costPrice": 500
   }
   ```

4. **Calculate Discount** - GET `/api/discounts/calculate?dressId=XXX&originalPrice=150`

5. **Create Rental** - POST `/api/rentals`
   ```json
   {
     "dress": "dress_id",
     "customer": "customer_id",
     "rentPrice": 120,
     "deposit": 50,
     "startDate": "2024-12-01",
     "endDate": "2024-12-03"
   }
   ```

## 🔧 Integration with Tools

### Postman

1. Open Postman
2. File → Import
3. Enter URL: `http://localhost:3000/api/swagger`
4. Click Import
5. All endpoints will be imported

### Insomnia

1. Open Insomnia
2. Create → Import from → URL
3. Enter: `http://localhost:3000/api/swagger`
4. Import collection

### VS Code REST Client

1. Install REST Client extension
2. Use the examples in API_EXAMPLES.md
3. Or generate requests from swagger spec

## 📊 Response Format

All responses follow this standard:

### Success (Single Item)
```json
{
  "success": true,
  "data": { /* item */ }
}
```

### Success (List)
```json
{
  "success": true,
  "data": [ /* items */ ],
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

### Error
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

## 🎨 Customization

The Swagger configuration is located at:
- **Config**: `lib/config/swagger.ts`
- **UI Page**: `app/api-docs/page.tsx`
- **JSON Endpoint**: `app/api/swagger/route.ts`

You can customize:
- Theme colors
- Logo
- Server URLs
- Additional metadata
- Security schemes

## 📚 Additional Resources

- **API Examples**: See `API_EXAMPLES.md` for curl commands
- **Quick Start**: See `QUICK_START.md` for setup
- **README**: See `README.md` for full documentation

## 🚀 Production Deployment

For production, update the server URL in `lib/config/swagger.ts`:

```typescript
servers: [
  {
    url: 'https://api.yourdomain.com',
    description: 'Production server',
  },
],
```

## 💡 Tips

1. **Use Search**: Swagger UI has a search box to find endpoints quickly
2. **Expand All**: Click "Expand All" to see all endpoints at once
3. **Models**: Check the "Schemas" section for data structure details
4. **Try It Out**: Test endpoints directly without external tools
5. **Copy curl**: Click "Copy" to get curl commands for any request

## 🎉 Benefits

✅ **Faster Development**: Test APIs without writing code
✅ **Better Collaboration**: Share documentation with frontend team
✅ **Reduced Errors**: See expected formats before implementation
✅ **Easy Debugging**: Test endpoints in isolation
✅ **Professional**: Industry-standard documentation format
✅ **Always Up-to-Date**: Documentation is part of the code

---

Happy developing! 🚀

For questions or issues, refer to the main README.md or create an issue.













