# API Examples & Testing Guide

This document provides practical examples for testing all API endpoints.

## 📚 Interactive Documentation

**Visit: `http://localhost:3000/api-docs`** for interactive Swagger UI documentation where you can test all endpoints directly in your browser!

## 🔐 Authentication

All authenticated endpoints require a valid NextAuth session cookie. You can:
1. Login via `/api/auth/signin` 
2. The session cookie will be automatically set
3. Use that cookie for subsequent requests

### Login

```bash
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }' \
  -c cookies.txt
```

**Response:**
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "admin@example.com",
    "name": "Super Admin",
    "role": "super_admin",
    "assignedBranches": [],
    "isActive": true
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Change Password

```bash
curl -X POST http://localhost:3000/api/auth/change-password \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "currentPassword": "admin123",
    "newPassword": "newpassword456"
  }'
```

---

## 👥 Users Management

### List Users

```bash
curl -X GET "http://localhost:3000/api/users?page=1&limit=10&search=admin" \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "email": "admin@example.com",
      "name": "Super Admin",
      "role": "super_admin",
      "assignedBranches": [],
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

### Create User

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "email": "newadmin@example.com",
    "password": "password123",
    "name": "New Admin",
    "role": "branch_admin",
    "assignedBranches": ["507f1f77bcf86cd799439011"]
  }'
```

### Get User by ID

```bash
curl -X GET http://localhost:3000/api/users/507f1f77bcf86cd799439011 \
  -b cookies.txt
```

### Update User

```bash
curl -X PUT http://localhost:3000/api/users/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Updated Name",
    "isActive": true
  }'
```

### Delete User

```bash
curl -X DELETE http://localhost:3000/api/users/507f1f77bcf86cd799439011 \
  -b cookies.txt
```

---

## 🏢 Branches

### List Branches

```bash
curl -X GET "http://localhost:3000/api/branches?page=1&limit=10" \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Main Branch",
      "address": "123 Main St, City",
      "phone": "+1234567890",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 3,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

### Create Branch

```bash
curl -X POST http://localhost:3000/api/branches \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "New Branch",
    "address": "456 New St, City",
    "phone": "+9876543210"
  }'
```

### Update Branch

```bash
curl -X PUT http://localhost:3000/api/branches/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Updated Branch Name",
    "isActive": true
  }'
```

---

## 📁 Categories

### List Categories

```bash
curl -X GET "http://localhost:3000/api/categories?page=1&limit=10" \
  -b cookies.txt
```

### Create Category

```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Party Dresses",
    "description": "Dresses for parties and celebrations"
  }'
```

---

## 👗 Dresses

### List Dresses with Filters

```bash
curl -X GET "http://localhost:3000/api/dresses?page=1&limit=10&branchId=507f1f77bcf86cd799439011&categoryId=507f1f77bcf86cd799439012&available=true&color=Blue&size=M" \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Elegant Evening Gown",
      "description": "Beautiful blue evening gown",
      "dressOwner": "Owner Name",
      "category": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Evening Gowns"
      },
      "branch": {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Main Branch"
      },
      "relatedDresses": [],
      "color": "Blue",
      "size": "S",
      "rentalPrice": 150,
      "costPrice": 500,
      "photos": ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
      "isAvailable": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

### Create Dress

```bash
curl -X POST http://localhost:3000/api/dresses \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Elegant Evening Gown",
    "description": "Beautiful blue evening gown",
    "dressOwner": "Owner Name",
    "category": "507f1f77bcf86cd799439012",
    "branch": "507f1f77bcf86cd799439013",
    "relatedDresses": [],
    "color": "Blue",
    "size": "S",
    "rentalPrice": 150,
    "costPrice": 500,
    "photos": ["https://res.cloudinary.com/demo/image/upload/sample.jpg"]
  }'
```

### Get Dress by ID

```bash
curl -X GET http://localhost:3000/api/dresses/507f1f77bcf86cd799439011 \
  -b cookies.txt
```

### Get Related Dresses

```bash
curl -X GET http://localhost:3000/api/dresses/507f1f77bcf86cd799439011/related \
  -b cookies.txt
```

### Update Dress

```bash
curl -X PUT http://localhost:3000/api/dresses/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "rentalPrice": 175,
    "isAvailable": false
  }'
```

---

## 💰 Discounts

### List Discounts

```bash
curl -X GET "http://localhost:3000/api/discounts?active=true&page=1&limit=10" \
  -b cookies.txt
```

### Create Discount

```bash
curl -X POST http://localhost:3000/api/discounts \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "type": "percentage",
    "value": 20,
    "applyTo": "category",
    "targetId": "507f1f77bcf86cd799439012",
    "startDate": "2024-12-01T00:00:00Z",
    "endDate": "2024-12-31T23:59:59Z"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "type": "percentage",
    "value": 20,
    "applyTo": "category",
    "targetId": "507f1f77bcf86cd799439012",
    "startDate": "2024-12-01T00:00:00.000Z",
    "endDate": "2024-12-31T23:59:59.000Z",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### Calculate Discount for a Dress

```bash
curl -X GET "http://localhost:3000/api/discounts/calculate?dressId=507f1f77bcf86cd799439011&originalPrice=150" \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": {
    "originalPrice": 150,
    "discountApplied": true,
    "discountAmount": 30,
    "finalPrice": 120,
    "discount": {
      "_id": "507f1f77bcf86cd799439011",
      "type": "percentage",
      "value": 20,
      "applyTo": "category",
      "isActive": true
    }
  }
}
```

### Update Discount

```bash
curl -X PUT http://localhost:3000/api/discounts/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "value": 25,
    "isActive": true
  }'
```

---

## 👤 Customers

### List Customers

```bash
curl -X GET "http://localhost:3000/api/customers?page=1&limit=10&search=Jane" \
  -b cookies.txt
```

### Create Customer

```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Jane Smith",
    "phone": "+1234567890",
    "nationalId": "123456789",
    "address": "456 Oak Ave, City"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Jane Smith",
    "phone": "+1234567890",
    "nationalId": "123456789",
    "address": "456 Oak Ave, City",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### Update Customer

```bash
curl -X PUT http://localhost:3000/api/customers/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "address": "789 New Address, City",
    "phone": "+9876543210"
  }'
```

---

## 📋 Rentals

### List Rentals with Filters

```bash
curl -X GET "http://localhost:3000/api/rentals?status=active&page=1&limit=10&dateFrom=2024-01-01&dateTo=2024-12-31" \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "dress": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Elegant Evening Gown",
        "photos": ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
        "branch": {
          "_id": "507f1f77bcf86cd799439013",
          "name": "Main Branch"
        }
      },
      "customer": {
        "_id": "507f1f77bcf86cd799439014",
        "name": "Jane Smith",
        "phone": "+1234567890"
      },
      "rentPrice": 150,
      "deposit": 50,
      "remainingPrice": 100,
      "startDate": "2024-12-01T00:00:00.000Z",
      "endDate": "2024-12-03T00:00:00.000Z",
      "status": "active",
      "notes": "Special occasion rental",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

### Create Rental

```bash
curl -X POST http://localhost:3000/api/rentals \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "dress": "507f1f77bcf86cd799439012",
    "customer": "507f1f77bcf86cd799439014",
    "rentPrice": 150,
    "deposit": 50,
    "startDate": "2024-12-01T00:00:00Z",
    "endDate": "2024-12-03T00:00:00Z",
    "notes": "Special occasion rental"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "dress": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Elegant Evening Gown",
      "photos": ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
      "branch": {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Main Branch"
      }
    },
    "customer": {
      "_id": "507f1f77bcf86cd799439014",
      "name": "Jane Smith",
      "phone": "+1234567890"
    },
    "rentPrice": 150,
    "deposit": 50,
    "remainingPrice": 100,
    "startDate": "2024-12-01T00:00:00.000Z",
    "endDate": "2024-12-03T00:00:00.000Z",
    "status": "active",
    "notes": "Special occasion rental",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### Update Rental Status

```bash
curl -X PUT http://localhost:3000/api/rentals/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "status": "completed",
    "remainingPrice": 0
  }'
```

---

## 📊 Dashboard

### Get Dashboard Statistics

```bash
curl -X GET http://localhost:3000/api/dashboard/stats \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": {
    "revenue": {
      "total": 15000,
      "thisMonth": 3000,
      "lastMonth": 2500
    },
    "activeRentals": 12,
    "availableDresses": 45,
    "upcomingReturns": {
      "count": 5,
      "rentals": [
        {
          "_id": "507f1f77bcf86cd799439011",
          "dressName": "Evening Gown",
          "customerName": "Jane Doe",
          "endDate": "2024-12-05T00:00:00.000Z"
        }
      ]
    }
  }
}
```

### Get Revenue by Dress Owner

```bash
curl -X GET http://localhost:3000/api/dashboard/revenue \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "dressOwner": "Owner A",
      "totalRevenue": 5000,
      "rentalsCount": 25,
      "dresses": [
        {
          "dressId": "507f1f77bcf86cd799439011",
          "dressName": "Evening Gown",
          "revenue": 1200,
          "rentalsCount": 8
        },
        {
          "dressId": "507f1f77bcf86cd799439012",
          "dressName": "Wedding Dress",
          "revenue": 3800,
          "rentalsCount": 17
        }
      ]
    },
    {
      "dressOwner": "Owner B",
      "totalRevenue": 3500,
      "rentalsCount": 18,
      "dresses": [
        {
          "dressId": "507f1f77bcf86cd799439013",
          "dressName": "Cocktail Dress",
          "revenue": 3500,
          "rentalsCount": 18
        }
      ]
    }
  ]
}
```

---

## 🔍 Common Query Parameters

All list endpoints support these query parameters:

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `search` - Search term for text fields

### Additional Filters

**Dresses:**
- `branchId` - Filter by branch
- `categoryId` - Filter by category
- `color` - Filter by color
- `size` - Filter by size
- `available` - Filter by availability (true/false)

**Discounts:**
- `active` - Filter active discounts (true/false)
- `branchId` - Filter by branch
- `categoryId` - Filter by category

**Rentals:**
- `status` - Filter by status (active/completed/cancelled)
- `branchId` - Filter by branch
- `customerId` - Filter by customer
- `dateFrom` - Filter rentals starting from date (YYYY-MM-DD)
- `dateTo` - Filter rentals ending before date (YYYY-MM-DD)

---

## 🔄 Response Format

All API responses follow this standard format:

### Success Response (Single Item)
```json
{
  "success": true,
  "data": { /* item */ }
}
```

### Success Response (List with Pagination)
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

### Error Response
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

---

## 🧪 Testing with Postman

1. Import the OpenAPI spec from `http://localhost:3000/api/swagger`
2. Create an environment with base URL: `http://localhost:3000`
3. Login to get session cookie
4. Postman will automatically handle cookies for subsequent requests

---

## 📖 Additional Resources

- **Interactive Swagger UI**: `http://localhost:3000/api-docs`
- **OpenAPI Spec (JSON)**: `http://localhost:3000/api/swagger`
- **README**: Full documentation in README.md
- **Quick Start**: Setup guide in QUICK_START.md

Happy testing! 🚀













