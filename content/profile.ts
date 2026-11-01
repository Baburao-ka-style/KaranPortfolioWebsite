// Facts and copy come from portfolio-karan-bhandari.md. Anything in [square brackets]
// is still a placeholder to confirm before launch (see the appendix of that file).

export const profile = {
  name: "Karan Bhandari",
  role: "Freelance Web Developer",
  location: "India",
  timeZone: "Asia/Kolkata",
  email: "karanbhandari.kb@gmail.com",
  // [confirm this is the account clients should see]
  github: "https://github.com/Baburao-ka-style",
  // null until confirmed; links that are null are not rendered
  linkedin: null as string | null,
  // null until the Calendly link exists; "Book a call" falls back to the contact form
  bookingUrl: null as string | null,
  // Karan's working hours in IST, e.g. { start: 11, end: 20 }. null hides the overlap figure.
  workingHoursIST: null as { start: number; end: number } | null,
  stack: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js"],
} as const;

export const hero = {
  eyebrow: "Freelance Web Developer · React · Next.js · Node.js",
  headline: "A website you're proud to send people to, and can update yourself.",
  sub: "I'm Karan, a freelance web developer. I build custom websites with React, Next.js and Node.js for small businesses and agencies: fast on every phone, simple to manage, and delivered on the date we agree.",
  primaryCta: { label: "View Client Work", href: "#work" },
  secondaryCta: { label: "Book a Free Call" },
  microcopy:
    "Free 20-minute call. No jargon, no pressure. You'll leave with a clear next step and a ballpark price.",
  proof: [
    "2 client websites built from scratch",
    "Each with its own admin dashboard",
    "Available in US, UK, EU and AU hours",
    "Replies within 24 hours",
  ],
} as const;

export const about = {
  bio: "I'm Karan Bhandari, a freelance web developer based in India, working with businesses worldwide. I build fast, custom websites in React, Next.js and Node.js, and I give every client a simple way to update their own content. You'll talk to me directly, get plain-English updates every week, and own everything we build.",
  philosophyTitle: "Fast. Mobile-first. Built to last.",
  philosophy:
    "I care about the parts of a website you don't see until they go wrong: how fast it loads on a weak signal, whether the contact form actually reaches you, and whether you can update a page without breaking the layout. Get those right, and the design gets to do its job.",
  principles: [
    {
      title: "Performance first",
      body: "Visitors don't wait, and Google ranks fast sites higher. Lazy-loaded routes, split bundles, optimised images and fonts.",
    },
    {
      title: "Mobile first",
      body: "Most of your customers will see the site on a phone. Designed at phone width first and tested on real Android and iPhone devices.",
    },
    {
      title: "Seamless UI",
      body: "Consistent design tokens, restrained motion that respects reduce-motion settings, clear focus states, no layout jumps.",
    },
    {
      title: "Clean, documented code",
      body: "Any developer can maintain it after me. Typed where it matters, validated inputs, automated checks, a README for every project.",
    },
    {
      title: "You own it",
      body: "No lock-in. Domain, hosting and code all live in accounts in your name.",
    },
  ],
  promises: [
    { title: "You talk to the developer.", body: "No account managers, no hand-offs, no lost messages." },
    {
      title: "You can update it yourself.",
      body: "Every client site I've shipped so far came with its own admin dashboard.",
    },
    {
      title: "You always know where things stand.",
      body: "A short written update every [Friday], and a preview link you can click any time.",
    },
    { title: "Fixed scope, fixed price, fixed date.", body: "Agreed in writing before any design starts." },
    { title: "You own everything.", body: "Code, domain and hosting accounts are in your name from day one." },
  ],
} as const;
