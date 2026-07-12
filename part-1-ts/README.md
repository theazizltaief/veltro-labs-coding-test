# Veltro Labs Full-Stack Coding Test — Submission

## Overview
This repo contains my solutions for Parts 1–3 (TypeScript, React, Next.js). 

Since I'm coming from a Rails/.NET background, this test was my really a good deep dive into the
JS/TypeScript ecosystem specifically. I've noted below, honestly, which parts I fully
understand and which parts I'm less sure about — I'd rather be upfront about that than
pretend everything is solid.

---

## Part 1 — TypeScript Fundamentals

### How to run
```bash
cd part-1-ts
npm install
npx ts-node exercise-1-1.ts
npx ts-node exercise-1-2.ts
```

### Exercise 1.1 — Array Transformation Pipeline
I filter the orders first (checking id, total, and status are all valid), then group the
valid orders by customer using `Map.groupBy`, then turn each group into a summary object
with total spent, order count, and average. Then I sort by total spent and return the top N.

### Exercise 1.2 — Async Retry Logic
I understand the overall idea clearly: try the request, if it's a 404 stop and return null,
if it fails for another reason retry a few times with a growing delay between attempts, and
if all retries fail return a fallback user object.

**Honest note:** I'm less confident about my current retry loop. In my version, I check for
404 once before the loop starts, and the retry loop itself only checks `res.ok` without
re-checking 404 inside the loop. I know this isn't fully correct — if a 404 ever happened on
a later attempt inside the loop, my code wouldn't catch it properly. I left it as-is on
purpose, because I'd rather discuss this specific piece with you and understand the
cleanest fix than paste in something I can't fully defend yet.

I'm also not fully confident on my logging setup — I built a `logAttempt` function but it's
currently a bit thin, and I'd like feedback on what a good logging approach looks like here.

---

## Part 2 — React, TypeScript & Patterns

### How to run
```bash
cd part-2-react
npm install
npm run dev
```

### Exercise 2.1 — useLocalStorage
I understand this one solidly: reading the initial value from localStorage with a lazy
`useState` initializer, writing back on every update, listening for the `storage` event to
sync across tabs, and a reset function to clear it. I did not implement the bonus
version/migration parameter — I left it as an accepted but unused parameter.

### Exercise 2.2 — Compound Component Tabs
I understand the core idea well: `Tabs` holds the active tab state and shares it via React
Context, so `Tabs.Trigger` and `Tabs.Content` can read and update it without prop drilling.
I support both controlled and uncontrolled modes.

**Honest note:** the `registerTrigger`/`unregisterTrigger` functions from the given interface
are currently empty placeholders. I understand conceptually that a full implementation would
track each tab trigger's ref so arrow-key navigation could move focus properly between them,
but I ran out of time to build that part correctly, so my keyboard navigation uses a simpler
direct DOM query instead. Happy to walk through the trade-off.

### Exercise 2.3 — Performance Optimization
I'm confident in this one. The list was slow because the filter/sort logic re-ran on every
render regardless of what changed, and every row re-rendered even when its own data hadn't
changed. I fixed this with `useMemo` around the filtering/sorting, and wrapped each row
component in `React.memo`. For 100,000 items, I'd use a virtualization library like
`react-window` so only the visible rows are actually rendered in the DOM.

---

## Part 3 — Next.js, TypeScript & Full-Stack

### How to run
```bash
cd part-3-nextjs
npm install
npm run dev
```
- Contact form: `POST http://localhost:3000/api/contact`
- Product catalog: `http://localhost:3000/products`

### Exercise 3.1 — Contact API Route
This is the part I feel most confident about. I validate all three fields and collect every
error into one response instead of stopping at the first one. I built a simple in-memory rate
limiter keyed by IP address, allowing 3 requests per hour. I return proper status codes: 200
for success, 400 for validation errors, 429 for rate limiting. Sending the actual email is
simulated with a `console.log`, as the exercise allowed.

### Exercise 3.2 — Product Catalog
I understand the concepts here reasonably well, but this was genuinely the hardest part for
me since it combines several newer Next.js ideas at once (Server vs Client Components, URL
state, Suspense, optimistic updates). Here's my honest understanding of what I built:

- `page.tsx` and `ProductGrid` run on the server and do the filtering there.
- `FilterSidebar` and `WishlistButton` are Client Components since they need to react to
  clicks immediately.
- Filters are stored in the URL (via search params) instead of local state, so a filtered view
  can be shared as a link.
- `WishlistButton` updates the screen immediately on click, then confirms with the server in
  the background, and reverts if that fails — this is called an "optimistic update."

**Honest note:** `WishlistButton` calls an API endpoint (`/api/wishlist/:id`) that I did not
build, since it wasn't explicitly required by the exercise text. So right now the optimistic
update has no real backend behind it to succeed or fail against — it's UI logic only. I'd
want to either build that endpoint or clarify if it was expected.

I'd also like to talk through the Suspense/error.tsx setup with the team, since this is new
territory for me and I want to make sure I've applied it correctly rather than just copying
a pattern I don't fully understand yet.


---

## Time tracking
honestly, each exercice took it's deserved time and more, for the first two exercices
using online docs and references, it took me like 1 hour.
the react exercice took more, I went back to revise the hooks and the react basics and even youtube
tutorials, so I I end it up in like less than two hours.
for the next js exercices, actually it was funny and good for me, because personnaly I like
the nextJs framework conventions a lot, and since it's a modern web framework docs are really helpful
and the information is easy to find ! so for the fullstack part, it took me like 1 hour - 1 hour and 30 minutes ..


## Overall honesty note
I want to be upfront: this was my first serious hands-on project in the JS/TypeScript
ecosystem, coming from Rails and .NET. Some parts (1.1, 2.1, 2.3, 3.1) I understand solidly
and can walk through in detail. Others (1.2's retry loop, 2.2's keyboard navigation, parts of
3.2) I understand conceptually but haven't fully polished, and I've flagged those honestly
above rather than submitting something I can't confidently explain.