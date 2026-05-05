import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { ArrowRight, Flame, Droplets, Gem, Sprout, Wind, Box } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: featuredProducts, isLoading } = useListProducts({
    featured: true
  });

  const categories = [
    { name: "Agarbatti", icon: <Wind className="w-6 h-6 mb-2 text-primary" />, desc: "Fragrant incense sticks" },
    { name: "Diyas", icon: <Flame className="w-6 h-6 mb-2 text-primary" />, desc: "Traditional brass & clay lamps" },
    { name: "Idols", icon: <Gem className="w-6 h-6 mb-2 text-primary" />, desc: "Divine deity figurines" },
    { name: "Flowers", icon: <Sprout className="w-6 h-6 mb-2 text-primary" />, desc: "Fresh & artificial garlands" },
    { name: "Thali Sets", icon: <Box className="w-6 h-6 mb-2 text-primary" />, desc: "Complete prayer arrangements" },
    { name: "Incense", icon: <Droplets className="w-6 h-6 mb-2 text-primary" />, desc: "Dhoop & fragrant oils" },
  ];

  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative w-full h-[80vh] min-h-[500px] flex items-center justify-center bg-card overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-background/40 z-10" />
          <img 
            src="https://images.unsplash.com/photo-1590077428593-a55bb07c4665?q=80&w=2000&auto=format&fit=crop" 
            alt="Diwali background" 
            className="w-full h-full object-cover object-center"
          />
        </div>
        
        <div className="container px-4 z-10 relative">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <h1 className="text-5xl md:text-7xl font-serif font-bold text-foreground mb-6 leading-tight">
              Bring the <span className="text-primary">Divine</span> Into Your Home
            </h1>
            <p className="text-lg md:text-xl text-foreground/80 mb-8 max-w-lg leading-relaxed">
              Authentic puja samagri, handcrafted brass diyas, and fragrant agarbattis for your daily rituals and festive celebrations.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products">
                <Button size="lg" className="text-base h-12 px-8">
                  Shop Collection
                </Button>
              </Link>
              <Link href="/products?category=Agarbatti">
                <Button size="lg" variant="outline" className="text-base h-12 px-8 bg-background/50 backdrop-blur-sm border-primary/20">
                  Explore Agarbatti
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-background">
        <div className="container px-4 mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-bold mb-4">Sacred Categories</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Discover everything you need for your spiritual journey, meticulously sourced for purity and tradition.</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
            {categories.map((cat, i) => (
              <motion.div 
                key={cat.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <Link href={`/products?category=${cat.name}`}>
                  <div className="bg-card hover:bg-primary/5 border border-border/50 rounded-xl p-6 flex flex-col items-center text-center transition-all duration-300 hover:shadow-md hover:-translate-y-1 cursor-pointer h-full">
                    {cat.icon}
                    <h3 className="font-semibold mt-2 mb-1">{cat.name}</h3>
                    <p className="text-xs text-muted-foreground">{cat.desc}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-serif font-bold mb-2">Featured Selection</h2>
              <p className="text-muted-foreground">Handpicked items for your devotions</p>
            </div>
            <Link href="/products">
              <Button variant="ghost" className="hidden md:flex items-center text-primary">
                View All <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                  <Skeleton className="h-[250px] w-full rounded-xl" />
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {(featuredProducts?.products || []).map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
            </div>
          )}
          
          <div className="mt-8 text-center md:hidden">
            <Link href="/products">
              <Button variant="outline" className="w-full">
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Promise Section */}
      <section className="py-24 bg-card relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        
        <div className="container px-4 mx-auto relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">The Kamla Poojan Promise</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-10">
              For over 20 years, we have been a trusted part of thousands of homes, providing items of utmost purity for daily rituals and grand celebrations. Our commitment is to authenticity, quality, and your spiritual satisfaction.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              <div className="p-6 bg-background rounded-xl shadow-sm border border-border/50">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                  <Sprout className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">100% Pure</h3>
                <p className="text-muted-foreground text-sm">All our ingredients are sourced ethically and guaranteed pure for your offerings.</p>
              </div>
              <div className="p-6 bg-background rounded-xl shadow-sm border border-border/50">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                  <Gem className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">Handcrafted</h3>
                <p className="text-muted-foreground text-sm">Support local artisans with our range of handcrafted brass and clay items.</p>
              </div>
              <div className="p-6 bg-background rounded-xl shadow-sm border border-border/50">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                  <Box className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">Safe Delivery</h3>
                <p className="text-muted-foreground text-sm">Careful packaging ensures your delicate items reach you in pristine condition.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
