# whisk.travel website updates

Please make the following updates to the whisk.travel codebase. The goal is a site that is easy to use for both travelers and the admin, loads quickly, and clearly shows why Whisk is worth using.

## Ground rules
- Keep the existing stack, branding, pricing, and Stripe, Firebase, and Resend integrations working.
- Do not add any paid services or new dependencies unless one is truly required.
- Use modern, standard web features: semantic HTML, native `<dialog>`, labeled form fields, responsive images, and lazy loading.
- Pages should stay visual, with photos of the destination being discussed, rather than walls of text.
- Whisk plans trips anywhere in the world. Keep the requirement that plans follow the local laws and booking rules of each destination.
- Keep existing SEO URLs, canonical tags, sitemap entries, and server-rendered content intact unless a change below says otherwise.
- Work in the order listed. After each group, make sure the project still builds and type-checks.

## 1. Let visitors start their own trip from the homepage
Right now a signed-out visitor's main homepage action is "See a free sample itinerary", and `handleStartPlanning` in `App.tsx` opens the sign-up modal before they can plan anything.
- Add a clearly labeled destination field and a "Plan my trip" button to the homepage "Where to next?" card. Keep the free sample as the secondary action.
- Use a real `<label>` connected to the input, not only placeholder text.
- Let signed-out visitors enter their destination and trip details (dates or length, budget, pace) before asking for an account. Keep what they entered, ask them to sign up when they submit, and continue straight into generating that trip afterward without making them re-enter anything.
- Apply the same flow to "Plan anywhere in the world" and "Plan a trip free" on `/destinations`, and to the "Plan [City] Trip" buttons on guide pages, pre-filling that city.
- Keep the actual AI generation behind sign-in so anonymous visitors can't run up AI costs.
- Show a short, real Day 1 example on the homepage with times, transit, and costs, so visitors can see what they get.

## 2. Add navigation on phones
The header links are hidden on small screens (`hidden md:flex` in `App.tsx`), so phone users only see the logo and Sign In.
- Add a menu button on small screens that opens a navigation drawer.
- Build the drawer with a native modal `<dialog>` so Escape, focus handling, and blocking the background work correctly.
- Include Destinations, Blog & Guides, FAQ, Passport & Billing, and Plan a trip.
- Give the button an accessible name and close the drawer after a link is chosen.

## 3. Speed up the first page load
The homepage currently transfers about 9.3 MB on first load.
- Serve JavaScript, CSS, HTML, and JSON with gzip or Brotli compression. The main bundle is about 1.27 MB uncompressed.
- Cache hashed files under `/assets/` with `Cache-Control: public, max-age=31536000, immutable`. Keep HTML itself revalidated.
- Load `AdminDashboard` and other admin-only screens with a dynamic import, only on `/admin`.
- Load Stripe.js only when a visitor reaches checkout or billing.
- Lazy-load the 3D boarding-pass code and any other heavy, non-essential homepage features.
- Defer the Stay22 script so it doesn't compete with the first render.
- On the homepage, use `srcset` and `sizes` with the existing smaller WebP images. Lazy-load images below the fold, give the main above-the-fold image `fetchpriority="high"`, and remove `loading="auto"`. Set image width and height to prevent layout shift.
- Shrink `favicon.ico` (about 287 KB) and the social share image `/img/whisk-travel-logo.png` (about 255 KB).

## 4. Make each preview link show its own city
`resolveSampleItinerary` in `src/data/sampleItineraries.ts` returns the Sydney sample for every other slug, so `/preview/rome` shows Sydney.
- Add Rome and Tokyo sample itineraries in the same format as Sydney, using the stops from the existing Rome and Tokyo guides and photos of those places.
- Redirect any unknown `/preview/<slug>` to `/preview/sydney` instead of rendering Sydney under another URL.
- Give each sample its own title, description, and canonical URL, and add the new samples to the sitemap.

## 5. Make `/pricing` its own page
`/pricing` currently renders the homepage and scrolls down to billing.
- Give `/pricing` a dedicated page with its own heading and a simple comparison of the free option, the $4.99 single-trip unlock, the $9.99 monthly Passport, and the $79.99 annual Passport.
- When the visitor has no trip, change "Unlock this trip — $4.99 once" to "Start a trip, then unlock for $4.99" and send them into trip planning.
- Make sure the server-rendered HTML and the page visitors see match.

## 6. Accessibility and small fixes
- Add a `<main>` landmark and a "Skip to content" link on the homepage.
- Add labels to the two "Discover Real-World Places" inputs.
- Make small links, such as "ALL BLOG GUIDES" and footer links, at least 24 by 24 CSS pixels to tap.
- Replace the Tokyo guide's main photo with a photo of Asakusa or Senso-ji, since it currently shows Shibuya.
- Redirect `www.whisk.travel` to `https://whisk.travel` with a 301 for all request methods, keeping the path and query string. If this has to be done at the hosting or DNS level, tell me where.

## 7. Improve the admin dashboard
`src/components/AdminDashboard.tsx` shows usage but no revenue.
- Add a revenue and checkout panel showing checkouts started, completed $4.99 unlocks, active Passport subscriptions, cancellations, and revenue. Use the Stripe data the server already receives through webhooks, and store any missing events if needed.
- Add a short "Needs attention" list for failed payments, email delivery problems, and guides still in draft.
- Link to the Stripe dashboard for refunds instead of building refund tools.
- Keep every admin endpoint protected by `requireAdmin`.
- Add simple first-party funnel counts (homepage visits, trip starts, sign-ups, checkouts started, purchases) stored by our own server, without a third-party analytics service and without storing unnecessary personal data.

## 8. Show Whisk's strengths
- Make the verification labels and official-source links visible as a feature, for example "Checked against official sources", but only where that check actually happened.
- Show the local-law note on generated trips as well as on guides.

## When finished
List what changed, any files I should review, and anything you couldn't do. Confirm that the build passes and that the homepage, trip planning, sign-in, checkout, previews, pricing, and `/admin` still work on desktop and mobile.
