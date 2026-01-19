/* eslint-disable @typescript-eslint/no-explicit-any */
export class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
    public data?: any
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit & { params?: Record<string, any> }
): Promise<T> {
  let url = endpoint.startsWith("http")
    ? endpoint
    : `${process.env.NEXT_PUBLIC_NEXT_PUBLIC_API_URL || ""}${endpoint}`;

  // Add query params if provided
  if (options?.params) {
    const queryString = new URLSearchParams(
      Object.entries(options.params)
        .filter(([, value]) => value !== undefined && value !== null && value !== "")
        .map(([key, value]) => [key, String(value)])
    ).toString();
    if (queryString) {
      url += `${url.includes('?') ? '&' : '?'}${queryString}`;
    }
  }

  const { ...fetchOptions } = options || {};

  // Get JWT token from localStorage (client-side) or cookie
  let authToken: string | null = null;
  if (typeof window !== 'undefined') {
    authToken = localStorage.getItem('auth_token') || 
                document.cookie.split('; ').find(row => row.startsWith('auth_token='))?.split('=')[1] || 
                null;
  }

  // Build headers object
  const headersObj: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Merge existing headers if they're a plain object
  if (fetchOptions?.headers) {
    if (fetchOptions.headers instanceof Headers) {
      fetchOptions.headers.forEach((value, key) => {
        headersObj[key] = value;
      });
    } else if (Array.isArray(fetchOptions.headers)) {
      fetchOptions.headers.forEach(([key, value]) => {
        headersObj[key] = value;
      });
    } else {
      Object.assign(headersObj, fetchOptions.headers as Record<string, string>);
    }
  }

  // Add Authorization header if token exists
  if (authToken) {
    headersObj['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: headersObj as HeadersInit,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: response.statusText,
    }));
    throw new ApiError(
      response.status,
      error.message || "An error occurred",
      error
    );
  }

  return response.json();
}

export const api = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    fetchApi<T>(endpoint, { params: options, method: "GET" }),

  post: <T>(endpoint: string, data?: any, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T>(endpoint: string, data?: any, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T>(endpoint: string, data?: any, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T>(endpoint: string, options?: RequestInit) =>
    fetchApi<T>(endpoint, { ...options, method: "DELETE" }),
};




