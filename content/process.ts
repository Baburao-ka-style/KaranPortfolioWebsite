// Section 3.3 of portfolio-karan-bhandari.md: four phases with a sign-off gate between each.

export const processIntro = {
  title: "How we'll work together",
  body: "Four clear steps, with your sign-off before each one starts. You'll always know what's happening, what I need from you, and when your site goes live.",
};

export const phases = [
  {
    n: "01",
    title: "Discovery",
    happens: "A short call on needs, budget and deadline, a one-page proposal, a questionnaire and a kickoff call.",
    youGet: "Proposal, a project home page and a brief with the sitemap",
    yourPart: "Fill in the questionnaire, send your logo, photos and logins",
    timing: "Days 1 to 5",
    gate: "Gate 0 · Plan approved",
  },
  {
    n: "02",
    title: "Wireframe & Design",
    happens: "Wireframes for the key pages, then the homepage design, then the remaining pages.",
    youGet: "A clickable design preview",
    yourPart: "One consolidated feedback list per round",
    timing: "Week 2",
    gate: "Gate 1 · Design approved",
  },
  {
    n: "03",
    title: "Build",
    happens: "Development on a private preview link, with weekly progress updates.",
    youGet: "A working site on a preview URL",
    yourPart: "Test on your phone and computer, send one review list",
    timing: "Week 3",
    gate: "Gate 2 · Approved for launch",
  },
  {
    n: "04",
    title: "Launch & Handover",
    happens: "Go live, connect your domain and email, submit to Google, record a 10-minute training video.",
    youGet: "Live site, all logins, training video, handover notes",
    yourPart: "Final acceptance",
    timing: "End of week 3",
    gate: null,
  },
] as const;

export const rules = [
  "One decision-maker, one feedback list.",
  "Revision rounds are counted: [2] design rounds and [1] build round are included.",
  "Late content moves the launch date day for day.",
  "New ideas go on the Phase 2 list, so your launch date stays put.",
  "The site goes live after the final payment. Always.",
] as const;
