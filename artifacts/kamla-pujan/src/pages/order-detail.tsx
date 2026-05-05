import { useParams, Link } from "wouter";
import { useGetOrder, OrderStatus, OrderPaymentStatus } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Package, MapPin, CreditCard, Receipt } from "lucide-react";
import { format } from "date-fns";

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  
  const { data: order, isLoading } = useGetOrder(id || "", {
    query: { enabled: !!id }
  });

  if (isLoading) {
    return <div className="container mx-auto p-12 text-center">Loading order details...</div>;
  }

  if (!order) {
    return <div className="container mx-auto p-12 text-center">Order not found</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
      <Link href="/orders" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">Order Details</h1>
          <p className="text-muted-foreground mt-1">Order #{order._id}</p>
        </div>
        <div className="text-sm text-muted-foreground">
          Placed on {order.createdAt ? format(new Date(order.createdAt), "MMMM d, yyyy 'at' h:mm a") : ""}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card border rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 font-semibold mb-3">
            <Package className="w-4 h-4 text-primary" /> Status
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Order</span>
              <Badge variant="outline">{order.status.toUpperCase()}</Badge>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Payment</span>
              <Badge variant="outline" className={order.paymentStatus === OrderPaymentStatus.paid ? "bg-green-100 text-green-800" : ""}>
                {order.paymentStatus.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>

        <div className="bg-card border rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 font-semibold mb-3">
            <MapPin className="w-4 h-4 text-primary" /> Delivery Address
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
            {order.shippingAddress}
          </p>
        </div>

        <div className="bg-card border rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 font-semibold mb-3">
            <CreditCard className="w-4 h-4 text-primary" /> Payment Info
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Method</span>
              <span>Razorpay</span>
            </div>
            {order.paymentId && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Txn ID</span>
                <span className="font-mono text-xs">{order.paymentId}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b bg-muted/20">
          <h3 className="font-semibold flex items-center">
            <Receipt className="mr-2 h-4 w-4" /> Items ({order.items.length})
          </h3>
        </div>
        <div className="divide-y">
          {order.items.map((item, idx) => (
            <div key={idx} className="p-4 sm:p-6 flex items-center gap-4">
              <div className="w-16 h-16 rounded border bg-muted shrink-0 overflow-hidden">
                <img 
                  src={item.product.imageUrl || "https://via.placeholder.com/100"} 
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.product._id}`} className="font-medium hover:underline text-foreground line-clamp-1">
                  {item.product.name}
                </Link>
                <p className="text-sm text-muted-foreground mt-1">₹{item.price} × {item.quantity}</p>
              </div>
              <div className="font-bold whitespace-nowrap">
                ₹{item.price * item.quantity}
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 bg-muted/10 border-t flex flex-col items-end">
          <div className="w-full sm:w-64 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>₹{order.total}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-primary">Free</span>
            </div>
            <div className="border-t pt-2 flex justify-between items-center font-bold text-lg">
              <span>Total</span>
              <span>₹{order.total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
