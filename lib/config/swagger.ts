export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Dress Rental Management API',
    version: '1.0.0',
    description: 'Complete API documentation for the multi-branch dress rental management system',
    contact: {
      name: 'API Support',
      email: 'support@dressrental.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
    {
      url: 'https://mennasdresses.vercel.app',
      description: 'Production server',
    },
  ],
  tags: [
    { name: 'Authentication', description: 'User authentication endpoints' },
    { name: 'Users', description: 'User management endpoints' },
    { name: 'Branches', description: 'Branch management endpoints' },
    { name: 'Categories', description: 'Category management endpoints' },
    { name: 'Dresses', description: 'Dress inventory management endpoints' },
    { name: 'Discounts', description: 'Discount management endpoints' },
    { name: 'Customers', description: 'Customer management endpoints' },
    { name: 'Rentals', description: 'Rental management endpoints' },
    { name: 'Dashboard', description: 'Dashboard and analytics endpoints' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT token returned from POST /api/auth/signin. Include as: Authorization: Bearer <token>'
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Error message' },
              code: { type: 'string', example: 'ERROR_CODE' },
              details: { type: 'object' },
            },
          },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total: { type: 'integer', example: 50 },
          totalPages: { type: 'integer', example: 5 },
          hasNext: { type: 'boolean', example: true },
          hasPrev: { type: 'boolean', example: false },
        },
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          email: { type: 'string', example: 'admin@example.com' },
          name: { type: 'string', example: 'John Doe' },
          role: { type: 'string', enum: ['super_admin', 'branch_admin'], example: 'branch_admin' },
          assignedBranches: { 
            type: 'array', 
            items: { type: 'string' },
            example: ['507f1f77bcf86cd799439011']
          },
          isActive: { type: 'boolean', example: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Branch: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          name: { type: 'string', example: 'Main Branch' },
          address: { type: 'string', example: '123 Main St, City, Country' },
          phone: { type: 'string', example: '+1234567890' },
          isActive: { type: 'boolean', example: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Category: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          name: { type: 'string', example: 'Evening Gowns' },
          description: { type: 'string', example: 'Elegant evening and formal wear' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Dress: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          name: { type: 'string', example: 'Elegant Evening Gown' },
          description: { type: 'string', example: 'Beautiful blue evening gown' },
          dressOwner: { type: 'string', example: 'Owner Name' },
          category: {
            type: 'object',
            properties: {
              _id: { type: 'string' },
              name: { type: 'string', example: 'Evening Gowns' },
            },
          },
          branch: {
            type: 'object',
            properties: {
              _id: { type: 'string' },
              name: { type: 'string', example: 'Main Branch' },
            },
          },
          relatedDresses: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                name: { type: 'string' },
                photos: { type: 'array', items: { type: 'string' } },
              },
            },
          },
          color: { type: 'string', example: 'Blue' },
          size: { type: 'string', example: 'S' },
          rentalPrice: { type: 'number', example: 150 },
          costPrice: { type: 'number', example: 500 },
          photos: { 
            type: 'array', 
            items: { type: 'string' },
            example: ['https://res.cloudinary.com/demo/image/upload/sample.jpg']
          },
          isAvailable: { type: 'boolean', example: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Discount: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          type: { type: 'string', enum: ['fixed', 'percentage'], example: 'percentage' },
          value: { type: 'number', example: 20 },
          applyTo: { type: 'string', enum: ['all', 'category', 'branch'], example: 'category' },
          targetId: { type: 'string', example: '507f1f77bcf86cd799439011' },
          startDate: { type: 'string', format: 'date-time' },
          endDate: { type: 'string', format: 'date-time' },
          isActive: { type: 'boolean', example: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Customer: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          name: { type: 'string', example: 'Jane Smith' },
          phone: { type: 'string', example: '+1234567890' },
          nationalId: { type: 'string', example: '123456789' },
          address: { type: 'string', example: '456 Oak Ave, City' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Rental: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          dress: {
            type: 'object',
            properties: {
              _id: { type: 'string' },
              name: { type: 'string', example: 'Elegant Evening Gown' },
              photos: { type: 'array', items: { type: 'string' } },
              branch: {
                type: 'object',
                properties: {
                  _id: { type: 'string' },
                  name: { type: 'string', example: 'Main Branch' },
                },
              },
            },
          },
          customer: {
            type: 'object',
            properties: {
              _id: { type: 'string' },
              name: { type: 'string', example: 'Jane Smith' },
              phone: { type: 'string', example: '+1234567890' },
            },
          },
          rentPrice: { type: 'number', example: 150 },
          deposit: { type: 'number', example: 50 },
          remainingPrice: { type: 'number', example: 100 },
          startDate: { type: 'string', format: 'date-time' },
          endDate: { type: 'string', format: 'date-time' },
          status: { type: 'string', enum: ['active', 'completed', 'cancelled'], example: 'active' },
          notes: { type: 'string', example: 'Special occasion rental' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/api/auth/signin': {
      post: {
        tags: ['Authentication'],
        summary: 'User login',
        description: 'Authenticate user with email and password. Returns a JWT token that must be included in the Authorization header for subsequent requests as: Authorization: Bearer <token>',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@example.com' },
                  password: { type: 'string', example: 'admin123' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: { $ref: '#/components/schemas/User' },
                    token: { type: 'string' },
                  },
                },
              },
            },
          },
          '401': { description: 'Invalid credentials', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/auth/change-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Change password',
        description: 'Change the authenticated user\'s password',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['currentPassword', 'newPassword'],
                properties: {
                  currentPassword: { type: 'string', example: 'oldpassword123' },
                  newPassword: { type: 'string', example: 'newpassword123' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Password changed successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        message: { type: 'string', example: 'Password changed successfully' },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Authentication'],
        summary: 'Logout',
        description: 'Logout endpoint. Client should remove the JWT token from storage.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Logout successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        message: { type: 'string', example: 'Logged out successfully' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/users': {
      get: {
        tags: ['Users'],
        summary: 'List users',
        description: 'Get a paginated list of users',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Page number' },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 }, description: 'Items per page' },
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search by name or email' },
        ],
        responses: {
          '200': {
            description: 'List of users',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/User' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
      post: {
        tags: ['Users'],
        summary: 'Create user',
        description: 'Create a new user (super admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password', 'name', 'role'],
                properties: {
                  email: { type: 'string', example: 'newuser@example.com' },
                  password: { type: 'string', example: 'password123' },
                  name: { type: 'string', example: 'New User' },
                  role: { type: 'string', enum: ['super_admin', 'branch_admin'], example: 'branch_admin' },
                  assignedBranches: { type: 'array', items: { type: 'string' }, example: ['507f1f77bcf86cd799439011'] },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'User created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          '400': { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Get user by ID',
        description: 'Get detailed information about a specific user',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'User ID' },
        ],
        responses: {
          '200': {
            description: 'User details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          '404': { description: 'User not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Update user',
        description: 'Update user information',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'User ID' },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Updated Name' },
                  role: { type: 'string', enum: ['super_admin', 'branch_admin'] },
                  assignedBranches: { type: 'array', items: { type: 'string' } },
                  isActive: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'User updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          '404': { description: 'User not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
      delete: {
        tags: ['Users'],
        summary: 'Delete user',
        description: 'Delete a user (super admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'User ID' },
        ],
        responses: {
          '200': {
            description: 'User deleted',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        message: { type: 'string', example: 'User deleted successfully' },
                      },
                    },
                  },
                },
              },
            },
          },
          '404': { description: 'User not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/branches': {
      get: {
        tags: ['Branches'],
        summary: 'List branches',
        description: 'Get a paginated list of branches',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search by name or address' },
        ],
        responses: {
          '200': {
            description: 'List of branches',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Branch' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Branches'],
        summary: 'Create branch',
        description: 'Create a new branch (super admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'address', 'phone'],
                properties: {
                  name: { type: 'string', example: 'New Branch' },
                  address: { type: 'string', example: '789 New St, City' },
                  phone: { type: 'string', example: '+9876543210' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Branch created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Branch' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/branches/{id}': {
      get: {
        tags: ['Branches'],
        summary: 'Get branch by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Branch details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Branch' },
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Branches'],
        summary: 'Update branch',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  address: { type: 'string' },
                  phone: { type: 'string' },
                  isActive: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Branch updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Branch' },
                  },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Branches'],
        summary: 'Delete branch',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Branch deleted',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        message: { type: 'string', example: 'Branch deleted successfully' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/categories': {
      get: {
        tags: ['Categories'],
        summary: 'List categories',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'List of categories',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Category' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Categories'],
        summary: 'Create category',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Party Dresses' },
                  description: { type: 'string', example: 'Dresses for parties and celebrations' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Category created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Category' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/categories/{id}': {
      get: {
        tags: ['Categories'],
        summary: 'Get category by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Category details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Category' },
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Categories'],
        summary: 'Update category',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Category updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Category' },
                  },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Categories'],
        summary: 'Delete category',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Category deleted' },
        },
      },
    },
    '/api/dresses': {
      get: {
        tags: ['Dresses'],
        summary: 'List dresses',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'branchId', in: 'query', schema: { type: 'string' } },
          { name: 'categoryId', in: 'query', schema: { type: 'string' } },
          { name: 'color', in: 'query', schema: { type: 'string' } },
          { name: 'size', in: 'query', schema: { type: 'string' } },
          { name: 'available', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: {
          '200': {
            description: 'List of dresses',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Dress' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Dresses'],
        summary: 'Create dress',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'description', 'dressOwner', 'category', 'branch', 'color', 'size', 'rentalPrice', 'costPrice'],
                properties: {
                  name: { type: 'string', example: 'Elegant Evening Gown' },
                  description: { type: 'string', example: 'Beautiful blue evening gown' },
                  dressOwner: { type: 'string', example: 'Owner Name' },
                  category: { type: 'string', example: '507f1f77bcf86cd799439011' },
                  branch: { type: 'string', example: '507f1f77bcf86cd799439011' },
                  relatedDresses: { type: 'array', items: { type: 'string' }, example: [] },
                  color: { type: 'string', example: 'Blue' },
                  size: { type: 'string', example: 'S' },
                  rentalPrice: { type: 'number', example: 150 },
                  costPrice: { type: 'number', example: 500 },
                  photos: { type: 'array', items: { type: 'string' }, example: [] },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Dress created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Dress' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/dresses/{id}': {
      get: {
        tags: ['Dresses'],
        summary: 'Get dress by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Dress details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Dress' },
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Dresses'],
        summary: 'Update dress',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  color: { type: 'string' },
                  size: { type: 'string' },
                  rentalPrice: { type: 'number' },
                  isAvailable: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Dress updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Dress' },
                  },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Dresses'],
        summary: 'Delete dress',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Dress deleted' },
        },
      },
    },
    '/api/dresses/{id}/related': {
      get: {
        tags: ['Dresses'],
        summary: 'Get related dresses',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'List of related dresses',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Dress' } },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/discounts': {
      get: {
        tags: ['Discounts'],
        summary: 'List discounts',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'active', in: 'query', schema: { type: 'boolean' } },
          { name: 'branchId', in: 'query', schema: { type: 'string' } },
          { name: 'categoryId', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'List of discounts',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Discount' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Discounts'],
        summary: 'Create discount',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['type', 'value', 'applyTo', 'startDate', 'endDate'],
                properties: {
                  type: { type: 'string', enum: ['fixed', 'percentage'], example: 'percentage' },
                  value: { type: 'number', example: 20 },
                  applyTo: { type: 'string', enum: ['all', 'category', 'branch'], example: 'category' },
                  targetId: { type: 'string', example: '507f1f77bcf86cd799439011' },
                  startDate: { type: 'string', format: 'date-time', example: '2024-12-01T00:00:00Z' },
                  endDate: { type: 'string', format: 'date-time', example: '2024-12-31T23:59:59Z' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Discount created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Discount' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/discounts/{id}': {
      get: {
        tags: ['Discounts'],
        summary: 'Get discount by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Discount details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Discount' },
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Discounts'],
        summary: 'Update discount',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  value: { type: 'number' },
                  startDate: { type: 'string', format: 'date-time' },
                  endDate: { type: 'string', format: 'date-time' },
                  isActive: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Discount updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Discount' },
                  },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Discounts'],
        summary: 'Delete discount',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Discount deleted' },
        },
      },
    },
    '/api/discounts/calculate': {
      get: {
        tags: ['Discounts'],
        summary: 'Calculate discount',
        description: 'Calculate the final price with applicable discounts',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'dressId', in: 'query', required: true, schema: { type: 'string' }, example: '507f1f77bcf86cd799439011' },
          { name: 'originalPrice', in: 'query', required: true, schema: { type: 'number' }, example: 150 },
        ],
        responses: {
          '200': {
            description: 'Calculated price with discount',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        originalPrice: { type: 'number', example: 150 },
                        discountApplied: { type: 'boolean', example: true },
                        discountAmount: { type: 'number', example: 30 },
                        finalPrice: { type: 'number', example: 120 },
                        discount: { $ref: '#/components/schemas/Discount' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/customers': {
      get: {
        tags: ['Customers'],
        summary: 'List customers',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'List of customers',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Customer' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Customers'],
        summary: 'Create customer',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'phone', 'nationalId', 'address'],
                properties: {
                  name: { type: 'string', example: 'Jane Smith' },
                  phone: { type: 'string', example: '+1234567890' },
                  nationalId: { type: 'string', example: '123456789' },
                  address: { type: 'string', example: '456 Oak Ave, City' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Customer created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Customer' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/customers/{id}': {
      get: {
        tags: ['Customers'],
        summary: 'Get customer by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Customer details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Customer' },
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Customers'],
        summary: 'Update customer',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  phone: { type: 'string' },
                  address: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Customer updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Customer' },
                  },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Customers'],
        summary: 'Delete customer',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Customer deleted' },
        },
      },
    },
    '/api/rentals': {
      get: {
        tags: ['Rentals'],
        summary: 'List rentals',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'completed', 'cancelled'] } },
          { name: 'branchId', in: 'query', schema: { type: 'string' } },
          { name: 'customerId', in: 'query', schema: { type: 'string' } },
          { name: 'dateFrom', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'dateTo', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: {
          '200': {
            description: 'List of rentals',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Rental' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Rentals'],
        summary: 'Create rental',
        description: 'Create a new rental. Discounts are automatically applied to rentPrice if active discounts exist. If rentPrice is not provided, it defaults to the dress rentalPrice with discounts applied.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['dress', 'customer', 'deposit', 'startDate', 'endDate'],
                properties: {
                  dress: { type: 'string', example: '507f1f77bcf86cd799439011', description: 'Dress ID' },
                  customer: { type: 'string', example: '507f1f77bcf86cd799439012', description: 'Customer ID' },
                  rentPrice: { type: 'number', example: 150, description: 'Optional: Rental price. If omitted, uses dress rentalPrice with discounts applied automatically' },
                  deposit: { type: 'number', example: 50, description: 'Deposit amount' },
                  startDate: { type: 'string', format: 'date-time', example: '2024-12-01T00:00:00Z' },
                  endDate: { type: 'string', format: 'date-time', example: '2024-12-03T00:00:00Z' },
                  notes: { type: 'string', example: 'Special occasion rental' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Rental created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Rental' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/rentals/{id}': {
      get: {
        tags: ['Rentals'],
        summary: 'Get rental by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Rental details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Rental' },
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Rentals'],
        summary: 'Update rental',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['active', 'completed', 'cancelled'] },
                  deposit: { type: 'number' },
                  remainingPrice: { type: 'number' },
                  notes: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Rental updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Rental' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/dashboard/stats': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get dashboard statistics',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Dashboard statistics',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        revenue: {
                          type: 'object',
                          properties: {
                            total: { type: 'number', example: 15000 },
                            thisMonth: { type: 'number', example: 3000 },
                            lastMonth: { type: 'number', example: 2500 },
                          },
                        },
                        activeRentals: { type: 'integer', example: 12 },
                        availableDresses: { type: 'integer', example: 45 },
                        upcomingReturns: {
                          type: 'object',
                          properties: {
                            count: { type: 'integer', example: 5 },
                            rentals: {
                              type: 'array',
                              items: {
                                type: 'object',
                                properties: {
                                  _id: { type: 'string' },
                                  dressName: { type: 'string', example: 'Evening Gown' },
                                  customerName: { type: 'string', example: 'Jane Doe' },
                                  endDate: { type: 'string', format: 'date-time' },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/dashboard/revenue': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get revenue by dress owner',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Revenue breakdown by dress owner',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          dressOwner: { type: 'string', example: 'Owner A' },
                          totalRevenue: { type: 'number', example: 5000 },
                          rentalsCount: { type: 'integer', example: 25 },
                          dresses: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                dressId: { type: 'string' },
                                dressName: { type: 'string', example: 'Evening Gown' },
                                revenue: { type: 'number', example: 1200 },
                                rentalsCount: { type: 'integer', example: 8 },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

