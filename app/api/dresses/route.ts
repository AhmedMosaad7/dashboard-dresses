import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { dressController } from '@/lib/api/controllers/dress.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission, getAccessibleBranches } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, buildPaginatedSuccess, handleError } from '@/lib/api/utils/response';
import { parsePaginationParams } from '@/lib/api/utils/query';
import { PERMISSIONS } from '@/lib/constants';
import { DressFilters } from '@/types';
import { cloudinaryService } from '@/lib/api/services/cloudinary.service';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.DRESSES_READ);

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || undefined;
    const { page, limit, skip } = parsePaginationParams(searchParams);

    const filters: DressFilters = {
      branchId: searchParams.get('branchId') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      color: searchParams.get('color') || undefined,
      size: searchParams.get('size') || undefined,
      available: searchParams.get('available') || undefined,
    };

    // Get accessible branches for the user
    const accessibleBranches = getAccessibleBranches(authenticatedRequest.user);

    const result = await dressController.findAll(search, filters, skip, limit, accessibleBranches);

    return buildPaginatedSuccess(result.items, result.total, page, limit);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.DRESSES_CREATE);

    // Support both JSON and multipart/form-data for photo uploads
    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData();

      const toString = (key: string) => (form.get(key) ?? '').toString();
      const toArray = (key: string) => {
        const value = form.getAll(key);
        return value.map((v) => v.toString());
      };

      // Collect files from field name 'photos'
      const fileEntries = form.getAll('photos') as File[];
      let uploadedUrls: string[] = [];
      if (fileEntries && fileEntries.length > 0) {
        const buffers: Buffer[] = [];
        for (const f of fileEntries) {
          const ab = await (f as File).arrayBuffer();
          buffers.push(Buffer.from(ab));
        }
        uploadedUrls = await cloudinaryService.uploadImages(buffers, 'dresses');
      }

      // Build payload (arrays come from repeated fields or JSON-like strings)
      const payload = {
        name: toString('name'),
        description: toString('description'),
        dressOwner: toString('dressOwner'),
        category: toString('category'),
        branch: toString('branch'),
        relatedDresses: toArray('relatedDresses'),
        color: toString('color'),
        size: toString('size'),
        rentalPrice: Number(toString('rentalPrice')),
        costPrice: Number(toString('costPrice')),
        photos: uploadedUrls,
      };

      const result = await dressController.create(payload);
      return buildSuccess(result, 201);
    }

    // JSON fallback (expecting photos as URLs already)
    const body = await request.json();
    const result = await dressController.create(body);

    return buildSuccess(result, 201);
  } catch (error) {
    return handleError(error);
  }
}

