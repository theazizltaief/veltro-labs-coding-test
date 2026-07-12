'use client';

// Next.js automatically shows this file if something breaks while loading this page
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div>
      <p>Something went wrong loading products.</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}