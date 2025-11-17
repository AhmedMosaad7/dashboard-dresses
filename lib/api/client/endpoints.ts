export const apiEndpoints = {
  categories: {
    list: '/api/categories',
    detail: (id: string) => `/api/categories/${id}`,
  },
  dresses: {
    list: '/api/dresses',
    detail: (id: string) => `/api/dresses/${id}`,
    related: (id: string) => `/api/dresses/${id}/related`,
  },
  customers: {
    list: '/api/customers',
    detail: (id: string) => `/api/customers/${id}`,
  },
  rentals: {
    list: '/api/rentals',
    detail: (id: string) => `/api/rentals/${id}`,
  },
  discounts: {
    list: '/api/discounts',
    detail: (id: string) => `/api/discounts/${id}`,
    calculate: '/api/discounts/calculate',
  },
  users: {
    list: '/api/users',
    detail: (id: string) => `/api/users/${id}`,
  },
  branches: {
    list: '/api/branches',
    detail: (id: string) => `/api/branches/${id}`,
  },
  dashboard: {
    stats: '/api/dashboard/stats',
    revenue: '/api/dashboard/revenue',
  },
} as const;

