'use client';

import { useState } from 'react';

interface WishlistButtonProps {
  productId: string;
  initialIsWishlisted: boolean;
}

// this needs 'use client' too because clicking it must update the screen instantly
export function WishlistButton({ productId, initialIsWishlisted }: WishlistButtonProps) {
  const [isWishlisted, setIsWishlisted] = useState(initialIsWishlisted);

  async function handleClick() {
    // here I store the previous value, in case we need to undo
    const previousValue = isWishlisted;

    // first: I update the screen directly, before we even talk to the server (optimistic update)
    setIsWishlisted(!isWishlisted);

    try {
      // second: actually tell the server in the background
      const res = await fetch(`/api/wishlist/${productId}`, { method: 'POST' });

      if (!res.ok) {
        // third: if the server says it failed, undo our guess
        setIsWishlisted(previousValue);
      }
    } catch (error) {
      // third (network error case): also undo if the request itself failed
      setIsWishlisted(previousValue);
    }
  }

  return (
    <button onClick={handleClick}>
      {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
    </button>
  );
}