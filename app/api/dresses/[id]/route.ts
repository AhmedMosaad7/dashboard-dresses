import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/config/database';
import { dressController } from '@/lib/api/controllers/dress.controller';
import { requireAuth } from '@/lib/api/middleware/auth.middleware';
import { requirePermission } from '@/lib/api/middleware/permission.middleware';
import { buildSuccess, handleError } from '@/lib/api/utils/response';
import { PERMISSIONS } from '@/lib/constants';
import { cloudinaryService } from '@/lib/api/services/cloudinary.service';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.DRESSES_READ);

    const result = await dressController.findById(params.id);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.DRESSES_UPDATE);

    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData();

      const toMaybe = (key: string) => {
        const v = form.get(key);
        return v === null ? undefined : v.toString();
      };
      const toArray = (key: string) => {
        const items = form.getAll(key);
        return items && items.length > 0 ? items.map((v) => v.toString()) : undefined;
      };

      // Upload any new photos provided
      const fileEntries = form.getAll('photos') as File[];
      let uploadedUrls: string[] | undefined = undefined;
      if (fileEntries && fileEntries.length > 0) {
        const buffers: Buffer[] = [];
        for (const f of fileEntries) {
          const ab = await (f as File).arrayBuffer();
          buffers.push(Buffer.from(ab));
        }
        uploadedUrls = await cloudinaryService.uploadImages(buffers, 'dresses');
      }

      const payload: any = {
        name: toMaybe('name'),
        description: toMaybe('description'),
        dressOwner: toMaybe('dressOwner'),
        category: toMaybe('category'),
        branch: toMaybe('branch'),
        relatedDresses: toArray('relatedDresses'),
        color: toMaybe('color'),
        size: toMaybe('size'),
        rentalPrice: toMaybe('rentalPrice') ? Number(toMaybe('rentalPrice')) : undefined,
        costPrice: toMaybe('costPrice') ? Number(toMaybe('costPrice')) : undefined,
        isAvailable: toMaybe('isAvailable') ? toMaybe('isAvailable') === 'true' : undefined,
      };
      if (uploadedUrls) payload.photos = uploadedUrls;

      const result = await dressController.update(params.id, payload);
      return buildSuccess(result);
    }

    // JSON fallback
    const body = await request.json();
    const result = await dressController.update(params.id, body);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const authenticatedRequest = await requireAuth(request);
    requirePermission(authenticatedRequest.user, PERMISSIONS.DRESSES_DELETE);

    const result = await dressController.delete(params.id);

    return buildSuccess(result);
  } catch (error) {
    return handleError(error);
  }
}

