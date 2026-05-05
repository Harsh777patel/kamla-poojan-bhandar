import { useParams, Link, useLocation } from "wouter";
import { useGetProduct, useAddToCart, getGetCartQueryKey, useGetProductReviews, useCreateReview, useDeleteReview } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ShoppingCart, Truck, ShieldCheck, CheckCircle2, Star, Trash2, MessageSquarePlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { motion } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

function StarRating({ value, onChange, readonly = false }: { value: number; onChange?: (v: number) => void; readonly?: boolean }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange?.(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
          className={`transition-transform ${!readonly ? "cursor-pointer hover:scale-110" : "cursor-default"}`}
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              (hovered || value) >= star
                ? "fill-yellow-400 text-yellow-400"
                : "fill-transparent text-muted-foreground/40"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewCard({ review, canDelete, onDelete }: { review: any; canDelete: boolean; onDelete: () => void }) {
  return (
    <div className="flex gap-3 py-4 border-b last:border-0">
      <Avatar className="h-9 w-9 shrink-0">
        <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
          {review.user?.name?.charAt(0).toUpperCase() || "U"}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div>
            <span className="text-sm font-semibold">{review.user?.name || "User"}</span>
            <span className="text-xs text-muted-foreground ml-2">
              {review.createdAt ? new Date(review.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""}
            </span>
          </div>
          {canDelete && (
            <button onClick={onDelete} className="text-muted-foreground hover:text-destructive transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
        <StarRating value={review.rating} readonly />
        {review.comment && (
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
        )}
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data: product, isLoading } = useGetProduct(id || "", {
    query: { enabled: !!id },
  });

  const { data: reviewsData, queryKey: reviewsQueryKey } = useGetProductReviews(id || "", {
    query: { enabled: !!id },
  });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Added to Cart", description: `${product?.name} has been added to your cart.` });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to add item to cart.", variant: "destructive" });
      },
    },
  });

  const createReview = useCreateReview({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: reviewsQueryKey });
        setRating(0);
        setComment("");
        setShowReviewForm(false);
        toast({ title: "Review Submitted", description: "Thank you for your feedback!" });
      },
      onError: (err: any) => {
        toast({
          title: "Error",
          description: err?.response?.data?.message || "Could not submit review.",
          variant: "destructive",
        });
      },
    },
  });

  const deleteReview = useDeleteReview({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: reviewsQueryKey });
        toast({ title: "Review removed" });
      },
    },
  });

  const handleAddToCart = () => {
    if (!isAuthenticated) { setLocation("/login"); return; }
    if (product) addToCart.mutate({ data: { productId: product._id, quantity } });
  };

  const handleSubmitReview = () => {
    if (!isAuthenticated) { setLocation("/login"); return; }
    if (rating === 0) {
      toast({ title: "Select a rating", description: "Please choose 1–5 stars.", variant: "destructive" });
      return;
    }
    createReview.mutate({ id: id!, data: { rating, comment } });
  };

  const reviews = reviewsData?.reviews || [];
  const averageRating = reviewsData?.averageRating || 0;
  const totalReviews = reviewsData?.total || 0;

  const userReviewId = reviews.find((r: any) => r.user?._id === (user as any)?._id)?._id;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Skeleton className="h-5 w-36 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <div className="space-y-6">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <Link href="/products"><Button>Return to Shop</Button></Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Link href="/products" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="relative aspect-square overflow-hidden rounded-2xl bg-muted border"
        >
          {product.discount ? (
            <Badge className="absolute top-4 left-4 z-10 bg-destructive text-destructive-foreground text-lg px-3 py-1">
              {product.discount}% OFF
            </Badge>
          ) : null}
          <img
            src={product.imageUrl || "https://via.placeholder.com/600?text=Kamla+Poojan"}
            alt={product.name}
            className="object-cover w-full h-full"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col"
        >
          <div className="mb-4">
            <p className="text-sm font-medium text-primary tracking-wider uppercase mb-2">{product.category}</p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-3 leading-tight">
              {product.name}
            </h1>

            {/* Average rating summary */}
            {totalReviews > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <StarRating value={Math.round(averageRating)} readonly />
                <span className="text-sm font-semibold">{averageRating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({totalReviews} review{totalReviews !== 1 ? "s" : ""})</span>
              </div>
            )}

            <div className="flex items-end gap-4 mt-2">
              <span className="text-3xl md:text-4xl font-bold text-foreground">₹{product.price}</span>
              {product.originalPrice && product.originalPrice > product.price ? (
                <span className="text-xl text-muted-foreground line-through mb-1">₹{product.originalPrice}</span>
              ) : null}
            </div>
          </div>

          <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none mb-8 text-muted-foreground">
            <p>{product.description}</p>
          </div>

          <div className="bg-card border rounded-xl p-6 mb-8 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-sm">Free Delivery</p>
                <p className="text-xs text-muted-foreground">On orders over ₹999</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-sm">Sacred & Pure</p>
                <p className="text-xs text-muted-foreground">100% authentic ingredients</p>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-6 border-t flex flex-col sm:flex-row gap-4">
            <div className="flex items-center border rounded-lg h-12 w-full sm:w-32 bg-background">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-full flex items-center justify-center text-foreground hover:bg-muted transition-colors rounded-l-lg"
              >
                -
              </button>
              <div className="flex-1 flex items-center justify-center font-medium">{quantity}</div>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="w-10 h-full flex items-center justify-center text-foreground hover:bg-muted transition-colors rounded-r-lg"
              >
                +
              </button>
            </div>
            <Button
              size="lg"
              className="flex-1 h-12 text-base shadow-md"
              onClick={handleAddToCart}
              disabled={addToCart.isPending || product.stock === 0}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </Button>
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>{product.stock} items in stock</span>
          </div>
        </motion.div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-serif font-bold">
            Customer Reviews
            {totalReviews > 0 && (
              <span className="ml-3 text-base font-normal text-muted-foreground">({totalReviews})</span>
            )}
          </h2>
          {isAuthenticated && !userReviewId && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowReviewForm((v) => !v)}
              className="gap-1.5"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Write a Review
            </Button>
          )}
        </div>

        {/* Average Rating Bar */}
        {totalReviews > 0 && (
          <div className="flex items-center gap-4 p-4 bg-card border rounded-xl mb-6">
            <div className="text-center">
              <p className="text-4xl font-bold">{averageRating.toFixed(1)}</p>
              <StarRating value={Math.round(averageRating)} readonly />
              <p className="text-xs text-muted-foreground mt-1">{totalReviews} reviews</p>
            </div>
            <div className="flex-1 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviews.filter((r: any) => r.rating === star).length;
                const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-3">{star}</span>
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 shrink-0" />
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-yellow-400 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-4 text-muted-foreground">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Write Review Form */}
        {showReviewForm && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border rounded-xl p-5 mb-6"
          >
            <h3 className="font-semibold mb-4">Your Review</h3>
            <div className="mb-4">
              <p className="text-sm text-muted-foreground mb-2">Rating *</p>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <div className="mb-4">
              <p className="text-sm text-muted-foreground mb-2">Comment (optional)</p>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this product..."
                className="resize-none"
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSubmitReview}
                disabled={createReview.isPending}
                size="sm"
              >
                {createReview.isPending ? "Submitting..." : "Submit Review"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setShowReviewForm(false); setRating(0); setComment(""); }}
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border rounded-xl bg-card">
            <Star className="w-10 h-10 mx-auto mb-3 text-muted-foreground/30" />
            <p className="font-medium">No reviews yet</p>
            <p className="text-sm mt-1">Be the first to share your thoughts!</p>
            {isAuthenticated && !showReviewForm && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4 gap-1.5"
                onClick={() => setShowReviewForm(true)}
              >
                <MessageSquarePlus className="w-4 h-4" />
                Write a Review
              </Button>
            )}
          </div>
        ) : (
          <div className="bg-card border rounded-xl px-5 divide-y">
            {reviews.map((review: any) => (
              <ReviewCard
                key={review._id}
                review={review}
                canDelete={isAdmin || review.user?._id === (user as any)?._id}
                onDelete={() => deleteReview.mutate({ reviewId: review._id })}
              />
            ))}
          </div>
        )}

        {!isAuthenticated && (
          <p className="text-sm text-muted-foreground mt-4 text-center">
            <Link href="/login" className="text-primary hover:underline font-medium">Sign in</Link> to write a review
          </p>
        )}
      </div>
    </div>
  );
}
