# Landing concept: the city of screens

The portfolio borrows the *look* of falling code (green code rain, text that decodes itself) without using any film's plot, scenes, names, logo, type or audio.

Only the landing area is a 3D journey. Everything after it is a normal scrolling site in the same theme.

## The story

The visitor falls through code into a neon city at night, seen from above: a scramble crossing like Shibuya's, with a Times-Square-style tower at its head, crowds, traffic and billboards everywhere. Every screen is fighting for attention, except one dark billboard on the tower. On that billboard a website gets built from nothing, and the moment it's done the camera flies into it. Its screen becomes the real site.

The city is generated in code. The ads are invented brands, plus a few signs with Karan's own name and clients. No photos and no real company logos.

## Beats (scroll position inside the pinned landing)

| Scroll | Beat | Copy |
|---|---|---|
| 0 to 10% | **Boot.** "KARAN BHANDARI" decodes in code characters, left to right, and streams of code leak from the bottoms of the letters | |
| 10 to 35% | **Descent.** Down through falling code to an aerial view of the city | "A city full of screens, all fighting to be seen." |
| 35 to 50% | **Discovery.** A route lights up along the streets for each page of the site | "First, I learn your business." |
| 50 to 62% | **Design.** The dark billboard and the tall screen beside it show the same wireframe, at desktop and phone width | "Then we design it together." |
| 62 to 75% | **Build.** Code rains onto both screens and turns into a full-colour site | "Then I build it." |
| 75 to 100% | **Launch and handoff.** As soon as the site is built, the camera flies straight into the billboard and its screen becomes the hero. This stretch takes about a third of the scroll the other beats do, so it feels like one move | "Then it goes live." |

## Rules

- **Real numbers only.** The HUD shows the visitor's local time, Karan's time in IST and the current beat. No invented data.
- **Every visit, always skippable.** The journey plays on every visit. "Skip intro" is visible the whole time and skips it for that visit only; the footer has "Replay the intro".
- **Fast for everyone.** The hero is server-rendered HTML and is visible before any 3D loads. The 3D code downloads after first paint, and never for reduced motion, Save-Data, missing WebGL2 or low-end devices.
- **Sound** stays off.

## The scrolling site

Hero, Work (each client on a desktop and a phone), "One site, every screen" (a real page you drag from desktop width to phone width), Services, Process (a circuit line with sign-off locks), About, FAQ, Contact (with live time-zone overlap), Footer.

Copy and facts come from `portfolio-karan-bhandari.md`. Placeholders stay in `[brackets]` until confirmed.
