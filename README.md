# Karan Bhandari · Portfolio

Next.js 16 (App Router) + TypeScript + Tailwind v4. The landing is a scroll-driven 3D journey built with React Three Fiber; everything after it is a normal, server-rendered site. Concept: [docs/landing-concept.md](docs/landing-concept.md). Copy and facts: [portfolio-karan-bhandari.md](portfolio-karan-bhandari.md).

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Copy `.env.example` to `.env.local` and fill in `RESEND_API_KEY` (and later `CONTACT_FROM`, `NEXT_PUBLIC_SITE_URL`). Without `RESEND_API_KEY` at build time the contact form is hidden and the section shows the email address instead. On Vercel, add the key and redeploy to bring the form back.

In development, `/?p=0.6` pins the journey at a scroll position, for checking one beat without scrolling.

## Where things live

| What | Where |
| --- | --- |
| Copy, links, placeholders | `content/*.ts` (anything in `[brackets]` is still to confirm) |
| Booking link, LinkedIn, working hours | `content/profile.ts` (`null` hides them until set) |
| Client screenshots | add files under `public/work/<slug>/`, then set `desktopShot` / `mobileShot` in `content/projects.ts` |
| Landing journey (DOM, scroll, HUD) | `components/landing/LandingStage.tsx`, beats in `components/landing/timeline.ts` |
| 3D scene | `components/landing/journey/` |
| Contact form | `components/site/ContactForm.tsx`, `app/actions/contact.ts` |
| Code-field background (mouse trail) | `components/site/MatrixTrail.tsx` (brightness, speed and density are the constants at the top) |

## How the landing stays fast

- The hero is plain server-rendered HTML and is what search engines read.
- The 3D code (about 250 KB gzipped) downloads only after the first pointer move, touch, key press or scroll.
- Reduced motion, Save-Data, no WebGL2 and low-end devices get the plain hero.
- The journey plays on every visit. "Skip intro" skips it for that visit only, and the footer has "Replay the intro".
