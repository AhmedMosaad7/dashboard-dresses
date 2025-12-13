import { FilterQuery } from 'mongoose';
import { PaginationParams } from '@/types';
import { env } from '@/lib/config/env';

export function parsePaginationParams(searchParams: URLSearchParams): PaginationParams {
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.min(
    env.pagination.maxLimit,
    Math.max(1, parseInt(searchParams.get('limit') || String(env.pagination.defaultLimit), 10))
  );

  return { page, limit };
}

export function buildSearchFilter<T>(fields: string[], search?: string): FilterQuery<T> {
  if (!search || !search.trim()) {
    return {};
  }

  const searchTerm = search.trim();
  const searchRegex = new RegExp(searchTerm, 'i');
  const searchAsNumber = parseInt(searchTerm, 10);
  const isNumericSearch = !isNaN(searchAsNumber);
  
  // Build search conditions for each field
  const conditions = fields.map((field) => {
    // For 'code' field (numeric), use exact number match if search is numeric
    if (field === 'code' && isNumericSearch) {
      return { [field]: searchAsNumber };
    }
    // For other fields, use regex search
    return { [field]: searchRegex };
  }).filter((condition) => {
    // Filter out code conditions if search is not numeric
    const key = Object.keys(condition)[0];
    if (key === 'code' && !isNumericSearch) {
      return false;
    }
    return true;
  });
  
  if (conditions.length === 0) {
    return {};
  }
  
  return {
    $or: conditions,
  } as FilterQuery<T>;
}

export function parseBoolean(value: string | null | undefined): boolean | undefined {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  return value === 'true' || value === '1';
}

export function parseDate(value: string | null | undefined): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return isNaN(date.getTime()) ? undefined : date;
}













