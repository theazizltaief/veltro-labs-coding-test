'use client';

import { useRouter, useSearchParams } from 'next/navigation';

interface FilterSidebarProps {
  categories: string[];
}

// this part need the 'use client' because it reacts to clicks live in the browser
export function FilterSidebar({ categories }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleCategoryClick(category: string) {
    // we start from whatever filters are already existing in the url
    const params = new URLSearchParams(searchParams.toString());
    params.set('category', category);
    router.push(`/products?${params.toString()}`);
  }

  return (
    <div>
      <h3>Categories</h3>
      {categories.map(category => (
        <button key={category} onClick={() => handleCategoryClick(category)}>
          {category}
        </button>
      ))}
    </div>
  );
}