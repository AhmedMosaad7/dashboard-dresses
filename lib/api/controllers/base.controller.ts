/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { handleError } from "../utils/response";
import { PaginationOptions } from "@/types/api.type";

export class BaseController {
  /**
   * Wrapper for handling requests with automatic error handling
   */
  protected async handleRequest<T>(
    handler: () => Promise<NextResponse<T>>
  ): Promise<NextResponse<T>> {
    try {
      return await handler();
    } catch (error) {
      return handleError(error) as any;
    }
  }

  /**
   * Get pagination parameters from request
   */
  protected getPaginationParams(request: NextRequest): PaginationOptions {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const sort = searchParams.get("sort") || "createdAt";
    const order = (searchParams.get("order") as "asc" | "desc") || "desc";
    return {
      page: Math.max(1, page),
      limit: Math.max(1, Math.min(100, limit)),
      sort,
      order,
    };
  }

  /**
   * Success response
   */
  protected success<T>(
    data: T,
    message?: string,
    status: number = 200
  ): NextResponse {
    return NextResponse.json(
      {
        success: true,
        data,
        message,
      },
      { status }
    );
  }

  /**
   * Created response (201)
   */
  protected created<T>(data: T, message?: string): NextResponse {
    return this.success(data, message, 201);
  }

  /**
   * Paginated response
   */
  protected paginated<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
    message?: string
  ): NextResponse {
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        success: true,
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
        message,
      },
      { status: 200 }
    );
  }

  /**
   * Error response
   */
  protected error(
    message: string,
    status: number = 400,
    details?: any
  ): NextResponse {
    return NextResponse.json(
      {
        success: false,
        message,
        error: message,
        details,
      },
      { status }
    );
  }

  /**
   * Not found response (404)
   */
  protected notFound(message: string = "Resource not found"): NextResponse {
    return this.error(message, 404);
  }
}










