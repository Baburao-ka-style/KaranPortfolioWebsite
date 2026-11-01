// Section 3.1 of portfolio-karan-bhandari.md. Prices in [brackets] are suggestions to confirm.

export const services = [
  {
    code: "BUILD",
    title: "Custom Web Development",
    body: "A website built for your business, not adapted from a template. I design the structure around what you need visitors to do (call, book, buy or enquire) and build it in React or Next.js so it stays fast as you grow.",
    ideal: "Small businesses that need a new site or have outgrown their current one",
    timeline: "1 to 4 weeks",
    from: "From $[600]",
  },
  {
    code: "UI",
    title: "UI/UX Implementation",
    body: "Have a design in Figma? I turn it into a pixel-accurate, responsive website with smooth, considered interactions. Your design stays exactly as you intended on every screen size.",
    ideal: "Agencies, designers and startups with designs ready to build",
    timeline: "Per page or per project",
    from: "From $[30]/hour",
  },
  {
    code: "SPEED",
    title: "Performance & Speed",
    body: "A slow website loses customers before they read a word. I audit your site, fix what's slowing it down, and show you the before-and-after scores so you can see exactly what changed.",
    ideal: "Existing sites that feel slow, rank poorly or fail Core Web Vitals",
    timeline: "3 to 5 days",
    from: "Audit $[150]",
  },
  {
    code: "API",
    title: "API Integration",
    body: "Connect your website to the tools you already use. Payments, bookings, email, CRMs and custom data, wired in securely so your site does more of the work for you.",
    ideal: "Businesses that want enquiries, payments or bookings to flow into their existing tools",
    timeline: "Quoted per integration",
    from: "Quoted",
  },
  {
    code: "AGENCY",
    title: "For Agencies",
    body: "Need a reliable developer for overflow work? I build what your designers design, under your brand, to your deadlines. NDA-friendly, clean handover, and available in your time zone.",
    ideal: "Agencies and studios with more work than hands",
    timeline: "Per project or ongoing",
    from: "[Hourly / day rate]",
  },
] as const;
