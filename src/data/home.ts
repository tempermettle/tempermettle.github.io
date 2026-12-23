/**
 * Copy for the studio page, and the links shared by every page. The home
 * page's own copy is in game.ts.
 *
 * `[FILL: …]` markers stand in for values that aren't settled yet (prices,
 * timelines, dates). They are meant to stay visible on the page until they
 * are filled, so a search for `[FILL` finds every one.
 */

/** The month currently being booked, shown on the availability badge. */
export const AVAILABILITY = "Taking projects for [FILL: month]";

/** Where an external booking link would point, once there is one. */
export const BOOKING_URL = "[FILL booking link]";

/**
 * The studio's email. While it's empty the footer leaves it out, and the
 * contact form says it isn't connected instead of pretending to send.
 */
export const EMAIL = "";

export const NAV_LINKS = [
  { label: "How it plays", href: "/#game" },
  { label: "Heroes", href: "/#heroes" },
  { label: "Formats", href: "/formats/" },
  { label: "Timeline", href: "/#timeline" },
  { label: "Other work", href: "/#work" },
  { label: "Studio", href: "/studio/" },
] as const;

/** Profiles. One without a real address yet is left off the page. */
export const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/tempermettle" },
  { label: "Instagram", href: "" },
  { label: "LinkedIn", href: "" },
].filter((link) => link.href);

/**
 * The one testimonial slot. The section renders only when `quote` holds a
 * real quote, so leave it empty until there is one.
 */
export const TESTIMONIAL = {
  quote: "",
  name: "[FILL: name]",
  business: "[FILL: business]",
  city: "[FILL: city]",
};

/** Four problems, and the fix for each. */
export const PROBLEMS = [
  {
    text: "Your work is stunning in person and flat on your site.",
    sub: "I design around the work, not on top of it. Your photos, your product, your sound stay the brightest thing on every screen. The site is the room. You are the exhibit.",
  },
  {
    text: "Instagram is your homepage, and the algorithm owns it.",
    sub: "I build you a home base on land you own: your domain, your mailing list, your booking link. People can find it on Google, and you stop paying rent to a feed.",
  },
  {
    text: "The template makes you look like everyone else in your scene.",
    sub: "No themes and no page builders. I design from your brand up, so the site couldn't belong to anyone else. If the brand needs work first, I do that too.",
  },
  {
    text: "You could build it yourself, but the work keeps coming first.",
    sub: "You have the taste. You don't have the month. I do the design, the build and the upkeep, and hand you a site you can update in minutes, between the things you actually make.",
  },
] as const;

/** The timeline behind the About section. */
export const TIMELINE = [
  {
    year: "2020",
    title: "Business degree",
    org: "Bachelor of Commerce, International Business, MacEwan University.",
  },
  {
    year: "2022",
    title: "Started freelancing",
    org: "First clients were people I already knew.",
  },
  {
    year: "2022",
    title: "UX Design certification",
    org: "CareerFoundry. Learned to test before I trust.",
  },
  {
    year: "[FILL: year]",
    title: "Moved fully to Webflow",
    org: "Webflow and the Lumos framework. Faster builds, cleaner handoffs.",
  },
  {
    year: "[FILL: year]",
    title: "Electronic North and Evaluation Capacity Network",
    org: "Brand and web for both.",
  },
  {
    year: "2026",
    title: "NAT",
    org: "The most complete project I've done, start to finish.",
  },
  {
    year: "Now",
    title: "A few projects at a time",
    org: "Taking on [FILL: number] projects at a time so each one gets real attention.",
  },
] as const;

/** How a project runs, stage by stage. */
export const STEPS = [
  {
    name: "Look in",
    body: "We go through what you have now: what people see first, where they stop reading, what's missing. You get a short written read of it, whether we go on or not.",
  },
  {
    name: "Set the tone",
    body: "Layout, type and colour, and the order things get noticed in. You see it early and you see it often. There's no big reveal at the end.",
  },
  {
    name: "Fire it",
    body: "Build, speed, accessibility, the part that makes it hold up. I test it on real phones, not just a browser dragged narrow.",
  },
  {
    name: "Keep it clear",
    body: "I show you how to edit it, and I make small fixes after launch. You won't need a retainer, or a relative with a laptop.",
  },
] as const;

/**
 * Three packages. `name` doubles as the value the contact form's dropdown
 * is preselected to when a package's button is pressed.
 */
export const TIERS = [
  {
    name: "Single page",
    weeks: "[FILL: timeline] weeks",
    price: "From $[FILL: amount]",
    for: "A single page that does one job well.",
    cta: "Choose this",
    featured: false,
  },
  {
    name: "Full site",
    weeks: "[FILL: timeline] weeks",
    price: "From $[FILL: amount]",
    for: "A full site with work, about, and contact, editable by you.",
    cta: "Choose this",
    featured: true,
  },
  {
    name: "Site and identity",
    weeks: "[FILL: timeline] weeks",
    price: "From $[FILL: amount]",
    for: "The site plus logo, palette, and type, delivered together.",
    cta: "Choose this",
    featured: false,
  },
] as const;

export const FAQS = [
  {
    q: "What does it cost?",
    a: "The prices are above, and they're real. If your project doesn't fit one of them, I'll quote it flat before any work starts.",
  },
  {
    q: "How long does it take?",
    a: "Most sites land in [FILL: range] weeks. What moves that most is how quickly you can get me photos and words.",
  },
  {
    q: "What do I need to provide?",
    a: "Your work, in decent quality, and a rough idea of what you want people to do when they get there. We'll figure out the rest together.",
  },
  {
    q: "Who owns the site?",
    a: "You do. It lives in your Webflow account, on your domain. Edit it, or take it somewhere else.",
  },
  {
    q: "What happens after launch?",
    a: "I walk you through how to update it. Small fixes are free for [FILL: period]. Anything bigger, I quote first.",
  },
  {
    q: "Do you work outside Edmonton?",
    a: "Yes. I'm in Alberta, and I work with people in Edmonton, Calgary, and anywhere with a decent connection.",
  },
  {
    q: "Can you do the branding too?",
    a: "Yes. It usually comes out better when the site and the identity are made at the same time.",
  },
  {
    q: "Do you build in anything other than Webflow?",
    a: "I build client sites in Webflow, because you can edit them yourself. If you already have something else, ask. I'll tell you honestly whether I'm the right fit.",
  },
] as const;

/** What the contact form's dropdown offers: the three packages, or a shrug. */
export const SERVICE_OPTIONS = [
  ...TIERS.map((tier) => tier.name),
  "Not sure yet",
];
