"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Phone, MessageCircle, ArrowUpRight, ChevronLeft, ChevronRight, Star, Send, CheckCircle, AlertCircle } from "lucide-react";

interface Category {
  _id: string;
  name: string;
}

interface RelatedDress {
  _id: string;
  name: string;
  code: string;
  photos: string[];
}

interface Dress {
  _id: string;
  name: string;
  description: string;
  dressOwner: string;
  color: string;
  size: string;
  code: string;
  photos: string[];
  categories: Category[];
  branch: { _id: string; name: string };
  relatedDresses: RelatedDress[];
  isAvailable: boolean;
}

interface Review {
  _id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewsData {
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
}

export default function DressDetailClient() {
  const params = useParams();
  const id = params.id as string;
  const [dress, setDress] = useState<Dress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // Reviews state
  const [reviewsData, setReviewsData] = useState<ReviewsData | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  
  // Review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewPhone, setReviewPhone] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewStep, setReviewStep] = useState<"phone" | "form" | "success">("phone");
  const [reviewError, setReviewError] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [customerName, setCustomerName] = useState("");

  useEffect(() => {
    const fetchDress = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/public/dresses/${id}`);
        const data = await res.json();
        if (data.success) {
          setDress(data.data);
        } else {
          setError(data.error?.message || "Failed to load dress");
        }
      } catch (err) {
        console.error("Failed to fetch dress:", err);
        setError("Failed to load dress");
      } finally {
        setIsLoading(false);
      }
    };
    
    const fetchReviews = async () => {
      setReviewsLoading(true);
      try {
        const res = await fetch(`/api/public/reviews?dressId=${id}`);
        const data = await res.json();
        if (data.success) {
          setReviewsData(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch reviews:", err);
      } finally {
        setReviewsLoading(false);
      }
    };
    
    if(id){
        fetchDress();
        fetchReviews();
    }
  }, [id]);

  // Check if customer can review
  const checkCanReview = async () => {
    setReviewLoading(true);
    setReviewError("");
    
    try {
      const res = await fetch("/api/public/reviews/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dressId: id, phone: reviewPhone }),
      });
      
      const data = await res.json();
      
      if (data.success && data.data.canReview) {
        setCustomerName(data.data.customerName);
        setReviewStep("form");
      } else {
        setReviewError(data.data?.message || "Cannot submit review");
      }
    } catch {
      setReviewError("Failed to verify phone number");
    } finally {
      setReviewLoading(false);
    }
  };

  // Submit review
  const submitReview = async () => {
    setReviewLoading(true);
    setReviewError("");
    
    try {
      const res = await fetch("/api/public/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dressId: id,
          phone: reviewPhone,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setReviewStep("success");
      } else {
        setReviewError(data.error?.message || "Failed to submit review");
      }
    } catch {
      setReviewError("Failed to submit review");
    } finally {
      setReviewLoading(false);
    }
  };

  const renderStars = (rating: number, interactive = false, size = "h-5 w-5") => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && setReviewRating(star)}
            className={`${interactive ? "cursor-pointer hover:scale-110" : "cursor-default"} transition-transform`}
          >
            <Star
              className={`${size} ${
                star <= rating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-muted-foreground/30"
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  const nextPhoto = () => {
    if (dress?.photos && dress.photos.length > 1) {
      setCurrentPhotoIndex((prev) => (prev + 1) % dress.photos.length);
    }
  };

  const prevPhoto = () => {
    if (dress?.photos && dress.photos.length > 1) {
      setCurrentPhotoIndex((prev) =>
        prev === 0 ? dress.photos.length - 1 : prev - 1
      );
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-32 mb-8" />
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="aspect-[3/4] bg-muted rounded-2xl" />
            <div className="space-y-6">
              <div className="h-10 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/4" />
              <div className="h-24 bg-muted rounded" />
              <div className="h-12 bg-muted rounded w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !dress) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-16">
          <h2 className="text-2xl font-semibold mb-4">Dress Not Found</h2>
          <p className="text-muted-foreground mb-6">{error || "The dress you're looking for doesn't exist."}</p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Collection
          </Link>
        </div>
      </div>
    );
  }

  const photos = dress.photos || [];
  const relatedDresses = dress.relatedDresses || [];

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Back Button */}
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Collection</span>
        </Link>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted">
              {photos.length > 0 ? (
                <>
                  <Image
                    src={photos[currentPhotoIndex]}
                    alt={`Dress #${dress.code} - Photo ${currentPhotoIndex + 1}`}
                    fill
                    className="object-cover"
                    priority
                  />
                  {/* Navigation Arrows */}
                  {photos.length > 1 && (
                    <>
                      <button
                        onClick={prevPhoto}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={nextPhoto}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      {/* Photo Counter */}
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded-full text-white text-sm">
                        {currentPhotoIndex + 1} / {photos.length}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  No photo available
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {photos.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {photos.map((photo, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPhotoIndex(index)}
                    className={`relative w-20 h-24 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                      currentPhotoIndex === index
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-transparent hover:border-primary/50"
                    }`}
                    aria-label={`View photo ${index + 1}`}
                  >
                    <Image
                      src={photo}
                      alt={`${dress.code} thumbnail ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dress Info */}
          <div className="space-y-8">
            {/* Header */}
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                {dress.categories?.map((cat, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                  >
                    {cat.name}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                #{dress.code}
              </h1>
              <p className="text-muted-foreground">
                {dress.color} • Size {dress.size}
              </p>
            </div>

            {/* Details */}
            <div className="space-y-4 p-6 bg-muted/30 rounded-2xl border border-border">
              <h3 className="font-semibold text-foreground">Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Color</span>
                  <p className="font-medium text-foreground">{dress.color}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Size</span>
                  <p className="font-medium text-foreground">{dress.size}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Branch</span>
                  <p className="font-medium text-foreground">
                    {dress.branch?.name || "Main Branch"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Availability</span>
                  <p className="font-medium text-green-600">Available</p>
                </div>
              </div>
            </div>

            {/* Contact CTA */}
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Interested in renting this dress? Get in touch with us!
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={`https://wa.me/201143418216?text=${encodeURIComponent(`Hi! I'm interested in renting the dress: ${dress.code}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                >
                  <MessageCircle className="h-5 w-5" />
                  Contact Us to Rent
                </a>
                <a
                  href="tel:+201143418216"
                  className="flex items-center justify-center gap-3 px-6 py-4 border border-border rounded-xl font-medium hover:bg-muted/50 transition-colors"
                >
                  <Phone className="h-5 w-5" />
                  Call Us
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-16 lg:mt-24">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground">
                Customer Reviews
              </h2>
              {reviewsData && reviewsData.totalReviews > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  {renderStars(Math.round(reviewsData.averageRating))}
                  <span className="text-muted-foreground">
                    {reviewsData.averageRating} out of 5 ({reviewsData.totalReviews} reviews)
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setShowReviewForm(true);
                setReviewStep("phone");
                setReviewError("");
                setReviewPhone("");
                setReviewComment("");
                setReviewRating(5);
              }}
              className="px-4 py-2 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors"
            >
              Write a Review
            </button>
          </div>

          {/* Review Form Modal */}
          {showReviewForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
                <button
                  onClick={() => setShowReviewForm(false)}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground text-2xl"
                  aria-label="Close"
                >
                  ×
                </button>

                {reviewStep === "phone" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">Write a Review</h3>
                    <p className="text-muted-foreground text-sm">
                      Enter your phone number to verify you rented this dress.
                    </p>
                    
                    <div>
                      <label className="text-sm font-medium">Phone Number</label>
                      <input
                        type="tel"
                        value={reviewPhone}
                        onChange={(e) => setReviewPhone(e.target.value)}
                        placeholder="Enter your phone number"
                        className="mt-1 w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    {reviewError && (
                      <div className="flex items-center gap-2 text-red-600 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        {reviewError}
                      </div>
                    )}

                    <button
                      onClick={checkCanReview}
                      disabled={!reviewPhone.trim() || reviewLoading}
                      className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                    >
                      {reviewLoading ? "Verifying..." : "Continue"}
                    </button>
                  </div>
                )}

                {reviewStep === "form" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">Write Your Review</h3>
                    <p className="text-muted-foreground text-sm">
                      Hi {customerName}! Share your experience with this dress.
                    </p>

                    <div>
                      <label className="text-sm font-medium">Rating</label>
                      <div className="mt-2">
                        {renderStars(reviewRating, true, "h-8 w-8")}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Your Review</label>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Tell us about your experience..."
                        rows={4}
                        className="mt-1 w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                      />
                    </div>

                    {reviewError && (
                      <div className="flex items-center gap-2 text-red-600 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        {reviewError}
                      </div>
                    )}

                    <button
                      onClick={submitReview}
                      disabled={!reviewComment.trim() || reviewLoading}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                    >
                      {reviewLoading ? (
                        "Submitting..."
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Submit Review
                        </>
                      )}
                    </button>
                  </div>
                )}

                {reviewStep === "success" && (
                  <div className="text-center space-y-4 py-6">
                    <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold">Thank You!</h3>
                    <p className="text-muted-foreground">
                      Your review has been submitted and is pending approval. It will be visible once approved.
                    </p>
                    <button
                      onClick={() => setShowReviewForm(false)}
                      className="px-6 py-2 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Reviews List */}
          {reviewsLoading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="animate-pulse p-6 bg-muted rounded-2xl">
                  <div className="h-4 bg-muted-foreground/20 rounded w-1/4 mb-2" />
                  <div className="h-3 bg-muted-foreground/20 rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : reviewsData && reviewsData.reviews.length > 0 ? (
            <div className="space-y-4">
              {reviewsData.reviews.map((review) => (
                <div key={review._id} className="p-6 bg-white rounded-2xl border border-border">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-foreground">{review.customerName}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {renderStars(review.rating)}
                  </div>
                  <p className="text-foreground/80">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-2xl border border-dashed border-border">
              <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Reviews Yet</h3>
              <p className="text-muted-foreground mb-4">
                Be the first to review this dress!
              </p>
              <button
                onClick={() => {
                  setShowReviewForm(true);
                  setReviewStep("phone");
                }}
                className="px-4 py-2 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors"
              >
                Write a Review
              </button>
            </div>
          )}
        </section>

        {/* Related Dresses */}
        {relatedDresses.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground">
                You May Also Like
              </h2>
              <Link
                href="/shop"
                className="text-primary hover:underline flex items-center gap-1"
              >
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
              {relatedDresses.map((related) => (
                <Link
                  key={related._id}
                  href={`/shop/${related._id}`}
                  className="group"
                >
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-muted">
                    {related.photos && related.photos.length > 0 ? (
                      <Image
                        src={related.photos[0]}
                        alt={`Related dress #${related.code}`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                        No photo
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="mt-3 font-medium text-foreground group-hover:text-primary transition-colors truncate">
                    #{related.code}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

