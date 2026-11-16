// Case studies from sections 4.1 and 4.2 of portfolio-karan-bhandari.md, plus the Firmengines site
// (section 2.5), which has a card but no case study yet.
// No metrics or quotes are published until they come from real data and the client approves them.

type Card = {
  slug: string;
  index: string;
  name: string;
  kind: string;
  shipped: string | null;
  card: string;
  tags: string[];
  liveUrl: string | null;
  // Screenshots go in /public/work/<slug>/ once the client has given written permission (section 5.4).
  // The phone frame only appears once there is a real phone screenshot.
  desktopShot: string | null;
  mobileShot: string | null;
  // illustration shown while there is no desktop screenshot
  poster?: "tombay" | "bhanu";
};

type CaseStudy = {
  caseStudy: true;
  client: string;
  role: string;
  timeline: string;
  status: string;
  problem: string;
  solution: { title: string; body: string }[];
  stack: { layer: string; tools: string; why: string }[];
  delivered: string[];
};

export type Project = Card & (CaseStudy | { caseStudy: false });

export const projects: Project[] = [
  {
    slug: "tombay",
    index: "01",
    name: "Tombay",
    kind: "Interactive agency website",
    shipped: "SHIPPED 06.2026",
    card: "A tiki-bar world where every object is a menu, and a 3D cat takes you to the contact page.",
    tags: ["React", "Three.js", "Node.js", "MySQL", "Docker"],
    caseStudy: true,
    client: "Tombay, a media and advertising agency in Mumbai",
    role: "Full-stack design implementation, development, deployment and hosting setup",
    timeline: "First production release June 2026 · HTTPS and security hardening October 2026",
    liveUrl: "https://tombayservices.com",
    status: "Live",
    problem:
      "Tombay sells creativity, so a template agency website would have undercut their pitch before the first meeting. They needed a site memorable enough to be a portfolio piece in itself, and a way for their team to publish articles and manage new enquiries without waiting on a developer.",
    solution: [
      {
        title: "An explorable world instead of a menu.",
        body: "Visitors arrive at a moonlit beach dock with a flickering neon sign, step through a door into a tiki bar, and navigate by clicking objects: the menu board opens Services, the newspaper stand opens the Blog, the bartender cat opens About, and a 3D tuxedo cat opens Contact.",
      },
      {
        title: "Real-time 3D that still works on touch screens.",
        body: "The cat is a GLB model rendered with React Three Fiber. Its visual layer and its tap target are separated, so taps register reliably on phones.",
      },
      {
        title: "Eight service pages from one data file.",
        body: "Adding or editing a service is a single change, with no new page to build.",
      },
      {
        title: "A blog the team runs themselves.",
        body: "An admin dashboard with a rich-text editor, automatic excerpts and unique URLs. Post HTML is sanitised before it's shown.",
      },
      {
        title: "Enquiries that never get lost.",
        body: "The contact form saves every message to the database and emails the team; admins can read all submissions in the dashboard.",
      },
      {
        title: "Secure admin access.",
        body: "Sign-in by username or email, password reset by email, rate limits on sign-in, password reset and the contact form, plus a Content Security Policy.",
      },
      {
        title: "Fast despite the scenery.",
        body: "Every page except the landing page is lazy-loaded, and the bar scene preloads while the visitor is still on the dock, so the door opens without a wait.",
      },
      {
        title: "Considerate on every screen.",
        body: "Ambient sound starts muted with a clear toggle; landscape phones get a scaled scene and portrait phones get a rotate-your-device prompt.",
      },
      {
        title: "Production hosting, set up end to end.",
        body: "Three Docker containers (MySQL, Node API, Nginx) on a VPS, with HTTPS and HSTS.",
      },
    ],
    stack: [
      { layer: "Frontend", tools: "React 19, Vite, React Router 7, Tailwind CSS v4", why: "Fast builds, route-level code splitting, a consistent toon design system" },
      { layer: "Motion & 3D", tools: "Framer Motion, Three.js, React Three Fiber, Drei, Lottie", why: "Swinging signs, swaying palms and an animated 3D cat without a game engine" },
      { layer: "Content", tools: "TipTap editor, DOMPurify", why: "Rich blog posts the client writes, rendered safely" },
      { layer: "Backend", tools: "Node.js 20, Express 5, mysql2, JWT, bcrypt, Nodemailer", why: "A small, auditable API for blogs, contacts and admin auth" },
      { layer: "Security", tools: "Helmet, express-rate-limit, CSP, HTTPS + HSTS", why: "Protects the admin and the contact form from abuse" },
      { layer: "Infrastructure", tools: "Docker Compose, Nginx, Let's Encrypt, VPS", why: "Reproducible deploys with one command" },
    ],
    delivered: [
      "8 service pages, 4 interactive objects as navigation, 1 admin dashboard for blogs and enquiries",
      "Live on a production server with HTTPS and HSTS",
      "Zero developer involvement needed to publish a blog post or read an enquiry",
    ],
    desktopShot: "/work/tombay/desktop.webp",
    mobileShot: null,
    poster: "tombay",
  },
  {
    slug: "bhanu-enterprise",
    index: "02",
    name: "Bhanu Enterprise",
    kind: "Editorial website + content dashboard",
    shipped: "BUILT SEP TO OCT 2026",
    card: "A quiet, monograph-style site for a luxury interior-architecture practice, with an admin that runs eight kinds of content.",
    tags: ["React", "Tailwind", "Express", "Prisma", "MySQL"],
    caseStudy: true,
    client: "Bhanu Enterprise, a luxury interior-architecture practice [city]",
    role: "Design implementation, full-stack development, testing and deployment",
    timeline: "September to October 2026",
    liveUrl: null,
    status: "[Live at URL / In final client review]",
    problem:
      "A luxury interior practice is judged on taste before anyone picks up the phone. Their website had to feel like a printed monograph, and their team needed to keep the portfolio, journal, careers and testimonials up to date on their own, with every enquiry and job application arriving in one place.",
    solution: [
      {
        title: "An editorial design system.",
        body: "Serif headings over clean body text, warm cream grounds, hairline borders instead of shadows, and wide margins, so every page reads like a printed book.",
      },
      {
        title: "Four switchable colour themes.",
        body: "Ivory Marble, Slate Penthouse, Sapphire Lounge and the original launch palette, so the client could compare looks on the real site before committing.",
      },
      {
        title: "Restrained, premium motion.",
        body: "Smooth scrolling and a one-gesture section pager on the home page. For visitors who prefer reduced motion, the motion library is never even downloaded.",
      },
      {
        title: "One dashboard for eight content types.",
        body: "Projects, services, hero slides with scheduled dates, journal posts, job openings, client logos, testimonials and enquiries, each with draft and published states.",
      },
      {
        title: "One inbox.",
        body: "Contact enquiries and job applications land in the same place, so nothing gets missed.",
      },
      {
        title: "A solid API.",
        body: "Express, Prisma and MySQL, with every input validated, httpOnly cookie sessions for the admin, and image uploads.",
      },
      {
        title: "Tested like a product.",
        body: "An automated suite server-renders every route and checks accessibility basics, backed by 49 API checks and 30 end-to-end checks.",
      },
      {
        title: "Reviewable from day one.",
        body: "The frontend deploys with a built-in demo-content fallback, so the client could review the full design before the API went live.",
      },
    ],
    stack: [
      { layer: "Frontend", tools: "React 19, Vite, React Router 7, Tailwind CSS v4", why: "Component-driven, with a locked-down palette so off-brand colours can't slip in" },
      { layer: "Motion", tools: "Lenis, CSS transitions", why: "Smooth, luxurious scrolling with no scroll-jacking traps" },
      { layer: "Backend", tools: "Node.js, Express, Prisma, zod, Multer", why: "One CRUD pattern powers all eight content types, with typed validation" },
      { layer: "Database", tools: "MySQL 8", why: "Structured content with draft and published states" },
      { layer: "Quality", tools: "SSR render checks, API smoke suite, end-to-end checks", why: "Catches broken pages and accessibility regressions before the client does" },
    ],
    delivered: [
      "8 content types managed from one dashboard",
      "4 colour themes, switchable without code changes",
      "Every route server-rendered and checked automatically, plus 49 API checks and 30 end-to-end checks",
      "Reduced-motion support built in",
    ],
    desktopShot: "/work/bhanu-enterprise/desktop.webp",
    mobileShot: null,
    poster: "bhanu",
  },
  {
    slug: "firmengines",
    index: "03",
    name: "Firmengines",
    kind: "Brand site for the agency I co-founded",
    // launch date not confirmed yet; firmengines.com still shows a "Coming Soon" page
    shipped: null,
    card: "The site for Firmengines, my agency for US tax and accounting firms. You pull a cord to start a small 3D engine, and scrolling swaps it for a jet, one part at a time.",
    tags: ["Three.js", "anime.js", "JavaScript", "Netlify"],
    liveUrl: "https://firmengines.netlify.app",
    caseStudy: false,
    desktopShot: "/work/firmengines/desktop.webp",
    mobileShot: null,
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
