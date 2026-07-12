import React, { useState, useMemo, memo } from 'react';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl?: string;
}

interface ProductListProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  categoryFilter: string;
}

// DON'T CHANGE THIS API
function ProductList({ products, onAddToCart, categoryFilter }: ProductListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'price'>('name');

  // this used to run on every single render, even if nothing relevant changed.
  // now it only redoes the filtering/sorting when one of these actually changes:
  // products, categoryFilter, searchTerm, or sortBy
  const filteredProducts = useMemo(() => {
    return products
      .filter(p => p.category === categoryFilter)
      .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === 'price') return a.price - b.price;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return 0;
      });
  }, [products, categoryFilter, searchTerm, sortBy]);

  return (
    <div>
      <input
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        placeholder="Search products..."
      />
      <select value={sortBy} onChange={e => setSortBy(e.target.value as 'name' | 'price')}>
        <option value="name">Name</option>
        <option value="price">Price</option>
      </select>
      <ul>
        {filteredProducts.map(product => (
          <ProductItem key={product.id} product={product} onAddToCart={onAddToCart} />
        ))}
      </ul>
    </div>
  );
}

// wrapped in memo: this row now skips re-rendering if its own product/onAddToCart didn't change
const ProductItem = memo(function ProductItem({ product, onAddToCart }: { product: Product; onAddToCart: (product: Product) => void }) {
  return (
    <li>
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={() => onAddToCart(product)}>Add to Cart</button>
    </li>
  );
});

// here are my answers to the questions in the exercise:
// 1. The performance problem is that the filtering and sorting of products was being recalculated on every render,
//  even if the relevant inputs (products, categoryFilter, searchTerm, sortBy) hadn't changed. This can be expensive if the product list is large like in this case.
//so I fixed it by wrapping the filtering/sorting logic in a useMemo hook, which memoizes the result and only recalculates when one of the dependencies changes.

// 3. I would use virtual scrolling with a library like react-window.
//Instead of rendering all 100,000 items, it only renders the items that are currently visible on the screen (plus a few extra for smooth scrolling).
//  This greatly reduces the number of DOM elements and improves performance.
//I would wrap the list with a component like FixedSizeList from react-window, which handles the scrolling logic automatically.

