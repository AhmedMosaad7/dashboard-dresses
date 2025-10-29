export const env = {
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/dress-rental',
  },
  auth: {
    nextAuthUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
    nextAuthSecret: process.env.NEXTAUTH_SECRET || 'default-secret-change-in-production',
    jwtSecret: process.env.JWT_SECRET || 'default-jwt-secret-change-in-production',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  pagination: {
    maxLimit: parseInt(process.env.MAX_PAGE_LIMIT || '100', 10),
    defaultLimit: parseInt(process.env.DEFAULT_PAGE_LIMIT || '10', 10),
  },
};

