import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useListProducts, Product } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, X } from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";

const CATEGORIES = ["All", "Agarbatti", "Diyas", "Idols", "Flowers", "Thali Sets", "Incense"];

export default function Products() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  
  // Custom simple debounce
  useMemo(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const apiCategory = category === "All" ? undefined : category;
  
  const { data: productData, isLoading } = useListProducts({
    category: apiCategory,
    search: debouncedSearch || undefined,
  });

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    const newParams = new URLSearchParams(window.location.search);
    if (val === "All") {
      newParams.delete("category");
    } else {
      newParams.set("category", val);
    }
    setLocation(`${location}?${newParams.toString()}`);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    const newParams = new URLSearchParams(window.location.search);
    if (!val) {
      newParams.delete("search");
    } else {
      newParams.set("search", val);
    }
    // Update URL without navigation
    window.history.replaceState(null, "", `${location}?${newParams.toString()}`);
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Our Collection</h1>
          <p className="text-muted-foreground mt-1">Browse our authentic spiritual items</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8 bg-card p-4 rounded-xl shadow-sm border">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search items..."
            value={search}
            onChange={handleSearchChange}
            className="pl-10 bg-background"
          />
          {search && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground"
              onClick={() => handleSearchChange({ target: { value: "" } } as any)}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
        
        <div className="flex items-center gap-2 md:w-64">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={category} onValueChange={handleCategoryChange}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[250px] w-full rounded-xl" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : productData?.products?.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
          <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <h3 className="text-xl font-medium text-foreground mb-2">No items found</h3>
          <p className="text-muted-foreground mb-6">We couldn't find anything matching your current filters.</p>
          <Button variant="outline" onClick={() => {
            setSearch("");
            setCategory("All");
          }}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {productData?.products?.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
