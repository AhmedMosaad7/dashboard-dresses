export const env = {
  mongodb: {
    uri: process.env.NEXT_PUBLIC_MONGODB_URI || 'mongodb://localhost:27017/dress-rental',
  },
  auth: {
    nextAuthUrl: process.env.NEXT_PUBLIC_NEXTAUTH_URL || 'http://localhost:3000',
    nextAuthSecret: process.env.NEXT_PUBLIC_NEXTAUTH_SECRET || 'default-secret-change-in-production',
    jwtSecret: process.env.NEXT_PUBLIC_JWT_SECRET || 'default-jwt-secret-change-in-production',
  },
  cloudinary: {
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'da3dgvo3t',
    apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || '347864555383198',
  apiSecret: process.env.NEXT_PUBLIC_CLOUDINARY_API_SECRET || 'vgR69VkMb5Rm-d9K3jcSufGevrY',
  },
  pagination: {
    maxLimit: parseInt(process.env.NEXT_PUBLIC_MAX_PAGE_LIMIT || '100', 10),
    defaultLimit: parseInt(process.env.NEXT_PUBLIC_DEFAULT_PAGE_LIMIT || '10', 10),
  },
};











