import { Link } from "wouter";
import { useListOrders, OrderStatus } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, ArrowRight, CalendarDays, Receipt } from "lucide-react";
import { format } from "date-fns";

export default function Orders() {
  const { data: orderData, isLoading } = useListOrders();

  const getStatusColor = (status: string) => {
    switch (status) {
      case OrderStatus.delivered: return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case OrderStatus.cancelled: return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case OrderStatus.shipped: return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case OrderStatus.processing: return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
        <h1 className="text-3xl font-serif font-bold mb-8 text-foreground">Order History</h1>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-muted/50 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
      <h1 className="text-3xl font-serif font-bold mb-8 text-foreground">Order History</h1>

      {!orderData || orderData.orders.length === 0 ? (
        <div className="text-center py-16 bg-card border rounded-xl shadow-sm">
          <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <h3 className="text-xl font-medium mb-2">No orders yet</h3>
          <p className="text-muted-foreground mb-6">Looks like you haven't made any purchases yet.</p>
          <Link href="/products">
            <Button>Start Shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orderData.orders.map((order) => (
            <div key={order._id} className="bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="p-4 sm:p-6 bg-muted/20 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Order #{order._id.substring(order._id.length - 8)}</span>
                    <Badge variant="outline" className={getStatusColor(order.status)}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground gap-4">
                    <span className="flex items-center"><CalendarDays className="w-3 h-3 mr-1" /> {order.createdAt ? format(new Date(order.createdAt), "MMM d, yyyy") : ""}</span>
                    <span className="flex items-center"><Receipt className="w-3 h-3 mr-1" /> Total: ₹{order.total}</span>
                  </div>
                </div>
                <Link href={`/orders/${order._id}`}>
                  <Button variant="outline" size="sm" className="w-full sm:w-auto">
                    View Details <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
              <div className="p-4 sm:p-6">
                <div className="flex -space-x-2 overflow-hidden mb-4">
                  {order.items.slice(0, 4).map((item, idx) => (
                    <div key={idx} className="inline-block h-12 w-12 rounded-full border-2 border-background bg-muted">
                      <img 
                        src={item.product.imageUrl || "https://via.placeholder.com/100"} 
                        alt=""
                        className="h-full w-full object-cover rounded-full"
                      />
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-medium z-10">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>
                <p className="text-sm text-foreground/80">
                  {order.items.length} {order.items.length === 1 ? 'item' : 'items'} • {order.items.map(i => i.product.name).join(", ").substring(0, 50)}...
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
