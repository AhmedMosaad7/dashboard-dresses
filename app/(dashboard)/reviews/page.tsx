"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "@/lib/hooks/useSession";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Pagination } from "@/components/pagination";
import { Star, Check, X, Edit, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Review {
  _id: string;
  dress: {
    _id: string;
    name: string;
    code: number;
    photos: string[];
  };
  customer: {
    _id: string;
    name: string;
    phone: string;
  };
  rental: {
    _id: string;
    startDate: string;
    endDate: string;
  };
  rating: number;
  comment: string;
  isActive: boolean;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export default function ReviewsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      if (statusFilter !== "all") {
        params.append("status", statusFilter);
      }

      const token = localStorage.getItem('auth_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const res = await fetch(`/api/reviews?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: { message: 'Failed to fetch reviews' } }));
        throw new Error(errorData.error?.message || `HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      
      if (data.success) {
        setReviews(data.data || []);
        setPagination(data.pagination);
      } else {
        throw new Error(data.error?.message || 'Failed to load reviews');
      }
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load reviews",
      });
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, statusFilter, toast]);

  useEffect(() => {
    // Only fetch if session exists and user is authenticated
    if (sessionStatus === "authenticated" && session?.user) {
      fetchReviews();
    } else if (sessionStatus === "unauthenticated") {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?._id, sessionStatus, fetchReviews]);

  const handleActivate = async (reviewId: string, activate: boolean) => {
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: activate }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        toast({
          title: "Success",
          description: activate ? "Review approved and published" : "Review deactivated",
        });
        fetchReviews();
      } else {
        throw new Error(data.error?.message);
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update review",
      });
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      });
      
      const data = await res.json();
      
      if (data.success) {
        toast({
          title: "Success",
          description: "Review deleted successfully",
        });
        fetchReviews();
      } else {
        throw new Error(data.error?.message);
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete review",
      });
    }
  };

  const openEditDialog = (review: Review) => {
    setSelectedReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedReview) return;
    
    setIsSaving(true);
    try {
      const res = await fetch(`/api/reviews/${selectedReview._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: editRating,
          comment: editComment,
        }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        toast({
          title: "Success",
          description: "Review updated successfully",
        });
        setEditDialogOpen(false);
        fetchReviews();
      } else {
        throw new Error(data.error?.message);
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update review",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderStars = (rating: number, interactive = false, onChange?: (r: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(star)}
            className={`${interactive ? "cursor-pointer hover:scale-110" : "cursor-default"} transition-transform`}
          >
            <Star
              className={`h-5 w-5 ${
                star <= rating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-muted-foreground"
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (isLoading && reviews.length === 0) {
    return <LoadingSpinner />;
  }

  const pendingCount = reviews.filter(r => !r.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Reviews
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage customer reviews
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pagination?.total || 0}</div>
          </CardContent>
        </Card>
        <Card className={pendingCount > 0 ? "border-yellow-500" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <Badge variant={pendingCount > 0 ? "default" : "secondary"}>
              {pendingCount}
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {pendingCount > 0 ? "Reviews waiting for approval" : "All caught up!"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Filter</CardTitle>
          </CardHeader>
          <CardContent>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="all">All Reviews</option>
              <option value="pending">Pending</option>
              <option value="active">Approved</option>
            </select>
          </CardContent>
        </Card>
      </div>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No reviews found</h3>
            <p className="text-muted-foreground">
              {statusFilter === "pending" 
                ? "No reviews pending approval" 
                : "No reviews yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review._id} className={!review.isActive ? "border-yellow-500/50" : ""}>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Dress Info */}
                  <div className="flex gap-4 items-start">
                    <div className="relative w-20 h-24 rounded-lg overflow-hidden bg-muted shrink-0">
                      {review.dress?.photos?.[0] ? (
                        <Image
                          src={review.dress.photos[0]}
                          alt={review.dress.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                          No photo
                        </div>
                      )}
                    </div>
                    <div>
                      <Link 
                        href={`/dresses/${review.dress?._id}`}
                        className="font-semibold hover:underline"
                      >
                        {review.dress?.name || "Unknown Dress"}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        Code: {review.dress?.code}
                      </p>
                      <div className="mt-2">
                        <Badge variant={review.isActive ? "default" : "secondary"}>
                          {review.isActive ? "Published" : "Pending"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Review Content */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{review.customer?.name}</p>
                        <p className="text-sm text-muted-foreground">{review.customer?.phone}</p>
                      </div>
                      {renderStars(review.rating)}
                    </div>
                    
                    <p className="text-foreground/80">{review.comment}</p>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>
                        Rental: {new Date(review.rental?.startDate).toLocaleDateString()} - {new Date(review.rental?.endDate).toLocaleDateString()}
                      </span>
                      <span>
                        Submitted: {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex lg:flex-col gap-2 justify-end">
                    {!review.isActive && (
                      <Button
                        size="sm"
                        onClick={() => handleActivate(review._id, true)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                    )}
                    {review.isActive && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleActivate(review._id, false)}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Deactivate
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditDialog(review)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(review._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={limit}
          onLimitChange={(l) => {
            setLimit(l);
            setPage(1);
          }}
          goToPage={setPage}
          canGoPrev={pagination.hasPrev}
          canGoNext={pagination.hasNext}
        />
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Review</DialogTitle>
            <DialogDescription>
              Modify the review content. Changes will be saved immediately.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              {renderStars(editRating, true, setEditRating)}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="comment">Comment</Label>
              <Textarea
                id="comment"
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

