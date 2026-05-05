import { Link } from "wouter";
import { motion } from "framer-motion";
import { Product } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddToCart } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to Cart",
          description: `${product.name} has been added to your cart.`,
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to add item to cart.",
          variant: "destructive",
        });
      }
    }
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to the product details page
    if (!isAuthenticated) {
      setLocation("/login");
      return;
    }
    addToCart.mutate({ data: { productId: product._id, quantity: 1 } });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link href={`/products/${product._id}`}>
        <Card className="group h-full overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-md cursor-pointer flex flex-col">
          <div className="relative aspect-square overflow-hidden bg-muted">
            {product.discount ? (
              <Badge className="absolute top-2 left-2 z-10 bg-destructive text-destructive-foreground">
                {product.discount}% OFF
              </Badge>
            ) : null}
            <img
              src={product.imageUrl || "https://via.placeholder.com/400?text=Kamla+Poojan"}
              alt={product.name}
              className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <CardContent className="p-4 flex-grow flex flex-col justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">{product.category}</p>
              <h3 className="font-serif font-semibold text-lg line-clamp-1 mb-2 group-hover:text-primary transition-colors">
                {product.name}
              </h3>
            </div>
            
            <div className="flex items-center justify-between mt-4">
              <div className="flex flex-col">
                {product.originalPrice && product.originalPrice > product.price ? (
                  <span className="text-xs text-muted-foreground line-through">₹{product.originalPrice}</span>
                ) : null}
                <span className="text-lg font-bold text-foreground">₹{product.price}</span>
              </div>
              <Button 
                size="sm" 
                variant="secondary" 
                className="rounded-full w-9 h-9 p-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                onClick={handleAddToCart}
                disabled={addToCart.isPending}
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="sr-only">Add to Cart</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
