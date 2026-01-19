"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Search, Filter, X, ChevronLeft, ChevronRight, Sparkles, Percent, XCircle } from "lucide-react";

interface Category {
  _id: string;
  name: string;
}

interface Dress {
  _id: string;
  name: string;
  description: string;
  code:string;
  color: string;
  size: string;
  photos: string[];
  categories: Array<{ _id: string; name: string }>;
  isAvailable: boolean;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface Discount {
  _id: string;
  type: string;
  value: number;
  applyTo: string;
  targetName: string | null;
  endDate: string;
  displayText: string;
}

export default function ShopPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Initialize state from URL query parameters
  const [dresses, setDresses] = useState<Dress[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get("category") || ""
  );
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get("search") || "");
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  
  // Discount banner state
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [currentDiscountIndex, setCurrentDiscountIndex] = useState(0);
  const [showDiscountBanner, setShowDiscountBanner] = useState(true);

  // Ref for search section to scroll to
  const searchSectionRef = useRef<HTMLDivElement>(null);

  // Function to update URL with current filters and pagination
  const updateURL = useCallback((updates: { page?: number; category?: string; search?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (updates.page !== undefined) {
      if (updates.page === 1) {
        params.delete("page");
      } else {
        params.set("page", updates.page.toString());
      }
    }
    
    if (updates.category !== undefined) {
      if (updates.category === "") {
        params.delete("category");
      } else {
        params.set("category", updates.category);
      }
    }
    
    if (updates.search !== undefined) {
      if (updates.search === "") {
        params.delete("search");
      } else {
        params.set("search", updates.search);
      }
    }

    // Reset to page 1 when filters change (except when explicitly setting page)
    if (updates.page === undefined && (updates.category !== undefined || updates.search !== undefined)) {
      params.delete("page");
    }

    const newURL = params.toString() ? `${pathname}?${params.toString()}` : pathname;
    router.push(newURL, { scroll: false });
  }, [searchParams, pathname, router]);

  // Sync state with URL params on mount and when URL changes (browser back/forward)
  // This effect only runs when searchParams changes (browser navigation), not when we update URL programmatically
  useEffect(() => {
    const urlCategory = searchParams.get("category") || "";
    const urlSearch = searchParams.get("search") || "";
    const urlPageParam = searchParams.get("page");
    const urlPage = urlPageParam ? Number(urlPageParam) : 1;

    // Only update state if URL params differ from current state (prevents unnecessary updates)
    if (urlCategory !== selectedCategory) {
      setSelectedCategory(urlCategory);
    }
    if (urlSearch !== search) {
      setSearch(urlSearch);
      setDebouncedSearch(urlSearch);
    }
    // Only update page if it's actually different and valid
    if (urlPage !== page && urlPage >= 1) {
      setPage(urlPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]); // Use toString() to get a stable reference

  // Debounce search and update URL (only reset page when search actually changes)
  useEffect(() => {
    // Skip if search hasn't actually changed from URL
    const currentUrlSearch = searchParams.get("search") || "";
    if (search === currentUrlSearch) {
      setDebouncedSearch(search);
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      // Only update URL if search value is different from URL (prevents unnecessary updates)
      updateURL({ search, page: 1 });
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]); // Only depend on search

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoadingCategories(true);
      try {
        const res = await fetch("/api/public/categories");
        const data = await res.json();
        if (data.success) {
          setCategories(data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        setCategories([]);
      } finally {
        setIsLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  // Fetch active discounts
  useEffect(() => {
    const fetchDiscounts = async () => {
      try {
        const res = await fetch("/api/public/discounts");
        const data = await res.json();
        if (data.success && data.data.length > 0) {
          setDiscounts(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch discounts:", error);
      }
    };
    fetchDiscounts();
  }, []);

  // Auto-rotate discounts if multiple exist
  useEffect(() => {
    if (discounts.length > 1) {
      const interval = setInterval(() => {
        setCurrentDiscountIndex((prev) => (prev + 1) % discounts.length);
      }, 5000); // Change every 5 seconds
      return () => clearInterval(interval);
    }
  }, [discounts.length]);

  // Fetch dresses
  useEffect(() => {
    const fetchDresses = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "12",
        });
        if (selectedCategory) params.append("categoryId", selectedCategory);
        if (debouncedSearch) params.append("search", debouncedSearch);

        const res = await fetch(`/api/public/dresses?${params}`);
        const data = await res.json();
        if (data.success) {
          setDresses(data.data);
          setPagination(data.pagination);
        }
      } catch (error) {
        console.error("Failed to fetch dresses:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDresses();
  }, [page, selectedCategory, debouncedSearch]);

  // Scroll to search section when filters or pagination change
  useEffect(() => {
    if (searchSectionRef.current) {
      // Small delay to ensure content is rendered
      setTimeout(() => {
        searchSectionRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 100);
    }
  }, [page, selectedCategory, debouncedSearch]);

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    updateURL({ category: categoryId, page: 1 });
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    updateURL({ page: newPage });
    // Scroll is handled by the useEffect that watches page changes
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setSearch("");
    updateURL({ category: "", search: "", page: 1 });
  };

  const hasActiveFilters = selectedCategory || search;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-secondary/10 to-muted/20 py-16 lg:py-24">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/20 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/50 backdrop-blur-sm rounded-full text-sm text-primary mb-6">
            <Sparkles className="h-4 w-4" />
            <span>Discover Your Perfect Dress</span>
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Elegant Dresses
            </span>
            <br />
            for Every Occasion
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Browse our curated collection of stunning dresses. From glamorous evening gowns to chic cocktail dresses, 
            find the perfect outfit that makes you feel extraordinary.
          </p>
        </div>
      </section>

      {/* Discount Banner */}
      {showDiscountBanner && discounts.length > 0 && (
        <section className="relative bg-gradient-to-r from-primary via-accent to-primary py-5 text-white overflow-hidden">
          {/* Animated background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Left side - Icon and offer */}
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {/* Icon with glow effect */}
                <div className="relative shrink-0">
                  <div className="absolute inset-0 bg-white/30 rounded-full blur-xl animate-pulse" />
                  <div className="relative bg-white/20 backdrop-blur-sm rounded-full p-3 border-2 border-white/30">
                    <Percent className="h-6 w-6 animate-bounce" style={{ animationDuration: '2s' }} />
                  </div>
                </div>

                {/* Offer text */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-semibold uppercase tracking-wider text-white/80 bg-white/20 px-3 py-1 rounded-full">
                      Special Offer
                    </span>
                    <span className="font-bold text-xl sm:text-2xl truncate drop-shadow-lg">
                      {discounts[currentDiscountIndex]?.displayText}
                    </span>
                  </div>
                  
                  {discounts[currentDiscountIndex] && (
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      <p className="text-sm text-white/90 font-medium">
                        Valid until {new Date(discounts[currentDiscountIndex].endDate).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right side - Navigation and close */}
              <div className="flex items-center gap-3 shrink-0">
                {/* Navigation dots */}
                {discounts.length > 1 && (
                  <div className="flex gap-2 items-center">
                    {discounts.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentDiscountIndex(idx)}
                        className={`rounded-full transition-all duration-300 ${
                          idx === currentDiscountIndex
                            ? "w-8 h-2 bg-white shadow-lg"
                            : "w-2 h-2 bg-white/50 hover:bg-white/70"
                        }`}
                        aria-label={`View discount ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}

                {/* Close button */}
                <button
                  onClick={() => setShowDiscountBanner(false)}
                  className="shrink-0 p-2 hover:bg-white/20 rounded-full transition-all duration-200 hover:scale-110 active:scale-95"
                  aria-label="Close banner"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom border accent */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        </section>
      )}

      {/* Main Content */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search and Filters */}
          <div ref={searchSectionRef} className="flex flex-col lg:flex-row gap-4 mb-8">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search dresses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>

            {/* Filter Button (Mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-border bg-white hover:bg-muted/50 transition-colors"
            >
              <Filter className="h-5 w-5" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-primary" />
              )}
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside
              className={`lg:w-64 shrink-0 ${
                showFilters ? "block" : "hidden lg:block"
              }`}
            >
              <div className="bg-white rounded-2xl border border-border p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold">Categories</h2>
                  {hasActiveFilters && !isLoadingCategories && (
                    <button
                      onClick={clearFilters}
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      <X className="h-4 w-4" />
                      Clear
                    </button>
                  )}
                </div>

                {isLoadingCategories ? (
                  <div className="space-y-2">
                    {/* Skeleton for "All Categories" button */}
                    <div className="w-full h-10 bg-muted rounded-xl animate-pulse" />
                    {/* Skeleton for category buttons */}
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="w-full h-10 bg-muted rounded-xl animate-pulse"
                        style={{ animationDelay: `${i * 100}ms` }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={() => handleCategoryChange("")}
                      className={`w-full text-left px-4 py-2.5 rounded-xl transition-all ${
                        !selectedCategory
                          ? "bg-primary text-white"
                          : "hover:bg-muted/50 text-foreground"
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.length > 0 ? (
                      categories.map((category) => (
                        <button
                          key={category._id}
                          onClick={() => handleCategoryChange(category._id)}
                          className={`w-full text-left px-4 py-2.5 rounded-xl transition-all ${
                            selectedCategory === category._id
                              ? "bg-primary text-white"
                              : "hover:bg-muted/50 text-foreground"
                          }`}
                        >
                          {category.name}
                        </button>
                      ))
                    ) : (
                      <div className="text-sm text-muted-foreground text-center py-4">
                        No categories available
                      </div>
                    )}
                  </div>
                )}
              </div>
            </aside>

            {/* Dresses Grid */}
            <div className="flex-1">
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-[3/4] bg-muted rounded-2xl" />
                      <div className="mt-4 space-y-2">
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : dresses.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted/50 flex items-center justify-center">
                    <Search className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No dresses found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your search or filter criteria
                  </p>
                  <button
                    onClick={clearFilters}
                    className="px-6 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Results count */}
                  <p className="text-sm text-muted-foreground mb-6">
                    Showing {dresses.length} of {pagination?.total || 0} dresses
                  </p>

                  {/* Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dresses.map((dress) => (
                      <Link
                        key={dress._id}
                        href={`/shop/${dress._id}`}
                        className="group"
                      >
                        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted">
                          {dress.photos && dress.photos.length > 0 ? (
                            <Image
                              src={dress.photos[0]}
                              alt={`Dress #${dress.code} - ${dress.color} ${dress.size}`}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                              No photo
                            </div>
                          )}
                          {/* Overlay on hover */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          <div className="absolute bottom-4 left-4 right-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                            <span className="inline-block px-4 py-2 bg-white text-foreground rounded-full text-sm font-medium">
                              View Details
                            </span>
                          </div>
                        </div>
                        <div className="mt-4 space-y-2">
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                            #{dress.code}
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {dress.categories?.slice(0, 2).map((cat, idx) => (
                              <span
                                key={idx}
                                className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground"
                              >
                                {cat.name}
                              </span>
                            ))}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {dress.color} • Size {dress.size}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination && pagination.totalPages > 1 && (
                    <div className="flex justify-center items-center gap-4 mt-12">
                      <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={!pagination.hasPrev}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-white hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </button>
                      <span className="text-sm text-muted-foreground">
                        Page {page} of {pagination.totalPages}
                      </span>
                      <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={!pagination.hasNext}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-white hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section> 
    </div>
  );
}

