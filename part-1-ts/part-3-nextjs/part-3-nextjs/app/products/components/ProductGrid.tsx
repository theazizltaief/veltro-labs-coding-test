import { Product } from '@/types/product';
import { WishlistButton } from './WishlistButton';

interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  page?: number;
  pageSize?: number;
}

interface ProductGridProps {
  filters: ProductFilters;
}

// this is a Server Component too (no 'use client'), so this filtering logic runs on the server before anything is sent to the browser
export async function ProductGrid({ filters }: ProductGridProps) {
  // first: filter by category, if one was given in the URL
  let filteredProducts = allProducts;

  if (filters.category) {
    filteredProducts = filteredProducts.filter(p => p.category === filters.category);
  }

  // second: filter by search term, if one was given
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(searchLower));
  }

  // third: filter by price range, if given
  if (filters.minPrice !== undefined) {
    filteredProducts = filteredProducts.filter(p => p.price >= filters.minPrice!);
  }

  if (filters.maxPrice !== undefined) {
    filteredProducts = filteredProducts.filter(p => p.price <= filters.maxPrice!);
  }

  return (
    <div>
      {filteredProducts.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <ul>
          {filteredProducts.map(product => (
            <li key={product.id}>
              <h3>{product.name}</h3>
              <p>${product.price}</p>
              <WishlistButton productId={product.id} initialIsWishlisted={false} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}