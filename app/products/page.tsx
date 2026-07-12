import { Suspense } from 'react';
import { ProductGrid } from './components/ProductGrid';
import { FilterSidebar } from './components/FilterSidebar';

interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  page?: number;
  pageSize?: number;
}

// this is a server component, so it runs on the server and can read searchParams directly from the URL
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<ProductFilters>;
}) {
  const filters = await searchParams;

  //here I hardcoded some categories for the sidebar, in a real app we can get this from the database
  const categories = ['shoes', 'shirts', 'hats', 'accessories'];

  return (
    <div>
      <FilterSidebar categories={categories} />
      // here I use Suspense to show a loading message while the ProductGrid is fetching its data.
      <Suspense fallback={<p>Loading products...</p>}>
        <ProductGrid filters={filters} />
      </Suspense>
    </div>
  );
}