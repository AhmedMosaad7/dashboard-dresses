import { FilterQuery } from 'mongoose';
import { PaginationParams } from '@/types';
import { env } from '@/lib/config/env';

export function parsePaginationParams(searchParams: URLSearchParams): PaginationParams {
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.min(
    env.pagination.maxLimit,
    Math.max(1, parseInt(searchParams.get('limit') || String(env.pagination.defaultLimit), 10))
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export function buildSearchFilter<T>(fields: string[], search?: string): FilterQuery<T> {
  if (!search || !search.trim()) {
    return {};
  }

  const searchRegex = new RegExp(search.trim(), 'i');
  
  return {
    $or: fields.map((field) => ({ [field]: searchRegex })),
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

