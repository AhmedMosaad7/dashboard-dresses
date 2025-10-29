import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '@/lib/config/env';

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  [key: string]: unknown;
}

export const generateToken = (payload: JWTPayload, expiresIn = '7d'): string => {
  return jwt.sign(payload, env.auth.jwtSecret, { expiresIn } as SignOptions);
};

export const verifyToken = (token: string): JWTPayload => {
  try {
    return jwt.verify(token, env.auth.jwtSecret) as JWTPayload;
  } catch {
    throw new Error('Invalid or expired token');
  }
};

export const decodeToken = (token: string): JWTPayload | null => {
  try {
    return jwt.decode(token) as JWTPayload;
  } catch {
    return null;
  }
};

