import { Link, useLocation } from "wouter";
import { 
  useGetCart, 
  useUpdateCartItem, 
  useRemoveFromCart, 
  useClearCart,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, ShoppingCart, ArrowRight, Minus, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart();
  
  const updateCartItem = useUpdateCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const removeFromCart = useRemoveFromCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Item removed from cart" });
      }
    }
  });

  const clearCart = useClearCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Cart cleared" });
      }
    }
  });

  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateCartItem.mutate({ id: productId, data: { quantity: newQuantity } });
  };

  const handleRemove = (productId: string) => {
    removeFromCart.mutate({ id: productId });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
        <h1 className="text-3xl font-serif font-bold mb-8 text-foreground">Your Sacred Cart</h1>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
          <Skeleton className="h-40 w-full rounded-xl mt-8" />
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-lg">
        <div className="bg-muted/30 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingCart className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-foreground mb-4">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">Add items to begin your spiritual journey.</p>
        <Link href="/products">
          <Button size="lg" className="h-12 px-8">
            Return to Shop
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
      <h1 className="text-3xl font-serif font-bold mb-8 text-foreground">Your Sacred Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b bg-muted/20 flex justify-between items-center">
              <span className="font-medium text-sm">{cart.itemCount} items</span>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-destructive h-8 px-2"
                onClick={() => clearCart.mutate()}
                disabled={clearCart.isPending}
              >
                Clear Cart
              </Button>
            </div>
            
            <ul className="divide-y">
              <AnimatePresence initial={false}>
                {cart.items.map((item) => (
                  <motion.li 
                    key={item.product._id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ opacity: { duration: 0.2 } }}
                    className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center"
                  >
                    <Link href={`/products/${item.product._id}`} className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden border bg-muted block">
                      <img
                        src={item.product.imageUrl || "https://via.placeholder.com/200?text=Item"}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    
                    <div className="flex-grow min-w-0">
                      <Link href={`/products/${item.product._id}`} className="hover:underline">
                        <h3 className="font-serif font-semibold text-lg text-foreground line-clamp-1">{item.product.name}</h3>
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1">{item.product.category}</p>
                      <div className="text-lg font-bold mt-2">₹{item.product.price}</div>
                    </div>
                    
                    <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto justify-between sm:justify-end mt-4 sm:mt-0">
                      <div className="flex items-center border rounded-lg h-9 bg-background">
                        <button 
                          onClick={() => handleUpdateQuantity(item.product._id, item.quantity - 1)}
                          disabled={item.quantity <= 1 || updateCartItem.isPending}
                          className="w-8 h-full flex items-center justify-center text-foreground hover:bg-muted transition-colors rounded-l-lg disabled:opacity-50"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <div className="w-8 text-center text-sm font-medium">
                          {item.quantity}
                        </div>
                        <button 
                          onClick={() => handleUpdateQuantity(item.product._id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock || updateCartItem.isPending}
                          className="w-8 h-full flex items-center justify-center text-foreground hover:bg-muted transition-colors rounded-r-lg disabled:opacity-50"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      
                      <div className="text-right w-20 font-bold hidden sm:block">
                        ₹{item.product.price * item.quantity}
                      </div>

                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                        onClick={() => handleRemove(item.product._id)}
                        disabled={removeFromCart.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-card border rounded-xl p-6 sticky top-24 shadow-sm">
            <h3 className="font-serif font-bold text-lg mb-6">Order Summary</h3>
            
            <div className="space-y-4 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">₹{cart.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium text-primary">Free</span>
              </div>
              <div className="border-t pt-4 flex justify-between items-center">
                <span className="font-bold text-base">Total</span>
                <span className="font-bold text-2xl text-foreground">₹{cart.total}</span>
              </div>
            </div>

            <Button 
              className="w-full h-12 text-base shadow-sm group" 
              size="lg"
              onClick={() => setLocation("/checkout")}
            >
              Proceed to Checkout
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            
            <div className="mt-6 text-center text-xs text-muted-foreground">
              <p>Secure checkout powered by Razorpay</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
