import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t bg-muted/40 text-muted-foreground mt-auto">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-serif font-bold text-foreground">Kamla Poojan Bhandar</h3>
            <p className="text-sm leading-relaxed max-w-xs">
              Your trusted neighborhood destination for authentic, high-quality devotional items, 
              bringing warmth and sacredness to your home for over two decades.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-foreground mb-4">Shop Categories</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/products?category=Agarbatti" className="hover:text-primary transition-colors">Agarbatti & Dhoop</Link></li>
              <li><Link href="/products?category=Diyas" className="hover:text-primary transition-colors">Diyas & Lamps</Link></li>
              <li><Link href="/products?category=Idols" className="hover:text-primary transition-colors">Deity Idols</Link></li>
              <li><Link href="/products?category=Thali Sets" className="hover:text-primary transition-colors">Puja Thali Sets</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-foreground mb-4">Customer Service</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/orders" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><Link href="/profile" className="hover:text-primary transition-colors">My Account</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Returns & Refunds</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-foreground mb-4">Contact Us</h4>
            <ul className="space-y-2 text-sm">
              <li>123 Temple Road, Heritage Bazaar</li>
              <li>New Delhi, 110001</li>
              <li>Phone: +91 98765 43210</li>
              <li>Email: namaste@kamlapoojan.com</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <p>© {new Date().getFullYear()} Kamla Poojan Bhandar. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
