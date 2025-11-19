import { NextResponse } from 'next/server';
import { ApiSuccessResponse, ApiPaginatedResponse, ApiErrorResponse, PaginationMeta } from '@/types';
import { AppError } from './errors';

export function buildSuccess<T>(data: T, status: number = 200): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status }
  );
}

export function buildPaginatedSuccess<T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
  status: number = 200
): NextResponse<ApiPaginatedResponse<T>> {
  const totalPages = Math.ceil(total / limit);
  
  const pagination: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };

  return NextResponse.json(
    {
      success: true,
      data: items,
      pagination,
    },
    { status }
  );
}

export function buildError(
  message: string,
  status: number = 500,
  code?: string,
  details?: unknown
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error: {
        message,
        code,
        details,
      },
    },
    { status }
  );
}

export function handleError(error: unknown): NextResponse<ApiErrorResponse> {
  console.error('API Error:', error);

  if (error instanceof AppError) {
    return buildError(error.message, error.statusCode, error.code, error.details);
  }

  if (error instanceof Error) {
    // Mongoose validation errors
    if (error.name === 'ValidationError') {
      return buildError(error.message, 400, 'VALIDATION_ERROR');
    }

    // Mongoose duplicate key error
    if (error.name === 'MongoServerError' && 'code' in error && error.code === 11000) {
      return buildError('Duplicate entry found', 409, 'DUPLICATE_ERROR');
    }

    // Mongoose cast error (invalid ObjectId)
    if (error.name === 'CastError') {
      return buildError('Invalid ID format', 400, 'INVALID_ID');
    }

    return buildError(error.message, 500);
  }

  return buildError('An unexpected error occurred', 500);
}













