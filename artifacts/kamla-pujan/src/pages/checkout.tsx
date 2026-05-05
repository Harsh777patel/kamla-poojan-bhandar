import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  useGetCart, 
  useCreatePaymentOrder, 
  useVerifyPayment, 
  useCreateOrder,
  useGetMe,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Truck, CreditCard } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const checkoutSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  address: z.string().min(10, "Please provide complete address for delivery"),
});

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: cart, isLoading: isCartLoading } = useGetCart();
  const { data: user } = useGetMe();

  const [isProcessing, setIsProcessing] = useState(false);

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      phone: "",
      address: "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || "",
      });
    }
  }, [user, form]);

  useEffect(() => {
    if (!isCartLoading && (!cart || cart.items.length === 0)) {
      setLocation("/cart");
    }
  }, [cart, isCartLoading, setLocation]);

  const createPaymentOrder = useCreatePaymentOrder();
  const verifyPayment = useVerifyPayment();
  const createOrder = useCreateOrder();

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const onSubmit = async (values: z.infer<typeof checkoutSchema>) => {
    if (!cart || cart.items.length === 0) return;
    
    setIsProcessing(true);
    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        throw new Error("Razorpay SDK failed to load");
      }

      // 1. Create payment order on server
      const paymentOrder = await createPaymentOrder.mutateAsync({ 
        data: { amount: cart.total } 
      });

      // 2. Configure Razorpay
      const options = {
        key: paymentOrder.key,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "Kamla Poojan Bhandar",
        description: "Devotional Items Purchase",
        order_id: paymentOrder.id,
        handler: async function (response: any) {
          try {
            // 3. Verify payment signature
            await verifyPayment.mutateAsync({
              data: {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }
            });

            // 4. Create actual order in database
            const newOrder = await createOrder.mutateAsync({
              data: {
                shippingAddress: `${values.name}, ${values.phone}, ${values.address}`,
                paymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              }
            });

            queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
            toast({ title: "Order placed successfully!" });
            setLocation(`/orders/${newOrder._id}`);
          } catch (error) {
            console.error("Verification failed", error);
            toast({ 
              title: "Payment verification failed", 
              description: "Please contact support if amount was deducted.",
              variant: "destructive" 
            });
            setIsProcessing(false);
          }
        },
        prefill: {
          name: values.name,
          email: user?.email,
          contact: values.phone,
        },
        theme: {
          color: "#E86F24", // matches primary
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        toast({ 
          title: "Payment failed", 
          description: response.error.description,
          variant: "destructive" 
        });
        setIsProcessing(false);
      });
      
      rzp.open();
    } catch (error) {
      console.error(error);
      toast({ 
        title: "Checkout error", 
        description: "Something went wrong. Please try again.",
        variant: "destructive" 
      });
      setIsProcessing(false);
    }
  };

  if (isCartLoading || !cart) {
    return <div className="container mx-auto p-12 text-center">Loading checkout...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
      <h1 className="text-3xl font-serif font-bold mb-8 text-foreground">Secure Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 order-2 lg:order-1">
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center">
              <Truck className="mr-2 h-5 w-5 text-primary" /> Delivery Details
            </h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="+91 98765 43210" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Complete Delivery Address</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="House No, Street, City, State, Pincode" 
                          className="min-h-[100px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-6 border-t">
                  <h2 className="text-xl font-semibold mb-4 flex items-center">
                    <CreditCard className="mr-2 h-5 w-5 text-primary" /> Payment
                  </h2>
                  <div className="bg-muted p-4 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="h-6 w-6 text-green-600" />
                      <div>
                        <p className="font-medium text-sm">Secure Payment via Razorpay</p>
                        <p className="text-xs text-muted-foreground">UPI, Cards, NetBanking, Wallets</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-12 text-base mt-4"
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : `Pay ₹${cart.total}`}
                </Button>
              </form>
            </Form>
          </div>
        </div>

        <div className="lg:col-span-2 order-1 lg:order-2">
          <div className="bg-card border rounded-xl p-6 shadow-sm sticky top-24">
            <h3 className="font-serif font-bold text-lg mb-6">Order Summary</h3>
            
            <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
              {cart.items.map((item) => (
                <div key={item.product._id} className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded border bg-muted overflow-hidden shrink-0">
                    <img 
                      src={item.product.imageUrl || "https://via.placeholder.com/100"} 
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium line-clamp-1">{item.product.name}</h4>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <div className="font-medium text-sm whitespace-nowrap">
                    ₹{item.product.price * item.quantity}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span>
                <span>₹{cart.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-primary">Free</span>
              </div>
              <div className="border-t pt-3 flex justify-between items-center">
                <span className="font-bold text-base">Total to Pay</span>
                <span className="font-bold text-2xl text-foreground">₹{cart.total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
