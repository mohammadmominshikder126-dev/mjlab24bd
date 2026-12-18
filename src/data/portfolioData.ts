export type ProjectCategory = 'All' | 'SaaS & Tech' | 'E-Commerce' | 'Local & B2B';

export type CurrencyCode = 'USD' | 'CAD';

export const WHATSAPP_URL = 'https://wa.me/MD_NAYEM_HASANSL?s=t';
export const WHATSAPP_NUMBER = '+8801923948150';
export const STUDIO_BANNER_SRC = '/assets/aistudio/file_00000000b1908208ad310d1dc328a417_5f43d036.png';

export interface ProjectItem {
  id: string;
  title: string;
  client: string;
  location: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  headlineMetric: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  timeline: string;
  liveUrl?: string;
  recommendedPackageId?: string;
  deliverables: string[];
  stack: string[];
  image?: string;
  imageAlt: string;
  layoutSpan: 'wide' | 'standard';
  customPreviewType?: 'dental' | 'billing';
  isUploaded?: boolean;
}

export interface ServicePackage {
  id: string;
  number: string;
  name: string;
  tagline: string;
  priceUsd: number;
  priceCad: number;
  deliveryWeeks: string;
  idealFor: string;
  recommended?: boolean;
  features: string[];
  ctaLabel: string;
}

export interface ScopeAddon {
  id: string;
  label: string;
  detail: string;
  priceUsd: number;
  priceCad: number;
  daysAdded: number;
}

export interface ProcessStep {
  number: string;
  title: string;
  duration: string;
  description: string;
  deliverable: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  city: string;
  result: string;
}

export const HERO_METRICS = [
  { value: '42+', label: 'Custom launches shipped (2022–2026)' },
  { value: '$18M+', label: 'Client pipeline & sales influenced' },
  { value: '2–4 wks', label: 'Average concept-to-launch delivery' },
  { value: '99', label: 'Median Lighthouse performance score' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'kestrel-fintech',
    title: 'Kestrel Fintech Analytics',
    client: 'Kestrel Capital Tech',
    location: 'New York, NY',
    category: 'SaaS & Tech',
    year: '2026',
    headlineMetric: '+164% Qualified Demos in 90 Days',
    summary:
      'Marketing flagship and interactive portfolio analytics preview built for a Series A wealth-management software team targeting institutional advisors.',
    challenge:
      'Kestrel had strong product retention but a dated template site that failed to earn trust with enterprise CFOs and wealth managers during outbound campaigns.',
    solution:
      'Designed a razor-sharp dark visual system, built interactive product views with zero layout shift, and simplified the booking flow to two frictionless steps.',
    outcome:
      'Demo requests climbed 164% over the first 90 days post-launch, while average page load dropped from 4.2 seconds to 0.7 seconds across US and Canadian edge nodes.',
    timeline: '3 weeks',
    recommendedPackageId: 'custom-webapp',
    deliverables: [
      'Custom responsive web design system',
      'Interactive analytics overview screens',
      'Technical SEO & OpenGraph architecture',
      'CRM-connected demo booking flow',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js'],
    image: '/src/assets/images/work_fintech_saas_1797614389116.jpg',
    imageAlt: 'Kestrel Fintech Analytics dark web interface displayed on a matte-black laptop resting on charcoal stone',
    layoutSpan: 'wide',
  },
  {
    id: 'linear-archives',
    title: 'Linear Archives',
    client: 'Linear Archives Home',
    location: 'Toronto, ON',
    category: 'E-Commerce',
    year: '2026',
    headlineMetric: '+48% Direct Checkout Conversion',
    summary:
      'Editorial furniture storefront presenting walnut tables, brass lighting, and custom lounge seating with gallery-grade photography and instant variant selection.',
    challenge:
      'High-ticket shoppers hesitated to buy $1,200+ furniture online because product specs, lead times, and room proportions felt buried inside cluttered category pages.',
    solution:
      'Stripped away noisy popups and dense filters in favor of quiet framing, structured material specs, transparent CAD/USD pricing, and a one-screen checkout drawer.',
    outcome:
      'Checkout conversion rose 48% within two months and average order value grew by $290 as shoppers paired seating with complementary side tables and lighting.',
    timeline: '4 weeks',
    recommendedPackageId: 'custom-webapp',
    deliverables: [
      'Headless e-commerce storefront',
      'Product configurator & swatch selector',
      'Dual CAD / USD tax-ready checkout',
      'Sub-second mobile catalog caching',
    ],
    stack: ['React', 'Shopify Storefront API', 'TypeScript', 'Stripe'],
    image: '/src/assets/images/work_architectural_ecom_1797614388430.jpg',
    imageAlt: 'Linear Archives architectural furniture e-commerce website shown on a tablet beside slate stone and brass accents',
    layoutSpan: 'standard',
  },
  {
    id: 'roast-and-co',
    title: 'Roast & Co. Coffee',
    client: 'Roast & Co. Roasters',
    location: 'Vancouver, BC',
    category: 'E-Commerce',
    year: '2025',
    headlineMetric: '3.1x Monthly Subscription Growth',
    summary:
      'Direct-to-consumer coffee roastery site pairing bold editorial typography with a recurring bean subscription builder and local café pickup scheduler.',
    challenge:
      'Most customers placed single one-off orders through third-party apps, losing 22% margin per bag and rarely discovering recurring tasting subscriptions.',
    solution:
      'Crafted a high-contrast brand storefront highlighting origin notes, grind cadence selection, and an effortless subscription pause portal.',
    outcome:
      'Recurring monthly bean subscriptions tripled in five months, lifting repeat customer lifetime value by 61% while reducing third-party marketplace fees.',
    timeline: '3 weeks',
    recommendedPackageId: 'growth-business',
    deliverables: [
      'Brand-aligned storefront & tasting guides',
      'Recurring subscription cadence builder',
      'Wholesale inquiry capture page',
      'Email onboarding flow integration',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Stripe Billing'],
    image: '/src/assets/images/work_roastery_brand_1797614389628.jpg',
    imageAlt: 'Roast and Co. specialty coffee online storefront on a laptop next to a matte black pour-over cup',
    layoutSpan: 'standard',
  },
  {
    id: 'velocity-logistics',
    title: 'Velocity Freight Network',
    client: 'Velocity Logistics Corp',
    location: 'Chicago, IL',
    category: 'Local & B2B',
    year: '2026',
    headlineMetric: '$2.4M New RFQs in 6 Months',
    summary:
      'Cross-border US–Canada freight platform and B2B lead-generation site showcasing live corridor routes, carrier compliance, and instant lane quotes.',
    challenge:
      'Procurement teams across Ontario, Michigan, and Texas were bypassing Velocity for larger brokers because their old site offered no route transparency or fast quote intake.',
    solution:
      'Engineered an authoritative network overview interface mapping major cross-border freight lanes alongside a structured RFQ calculator tailored for dispatch managers.',
    outcome:
      'Generated $2.4M in qualified freight quote requests in six months and cut average sales follow-up preparation time by 45%.',
    timeline: '4 weeks',
    recommendedPackageId: 'growth-business',
    deliverables: [
      'B2B service architecture & route pages',
      'Interactive cross-border RFQ estimator',
      'Carrier compliance documentation hub',
      'Analytics & conversion event tracking',
    ],
    stack: ['React', 'TypeScript', 'Express', 'Laravel'],
    image: '/src/assets/images/work_logistics_b2b_1797614390998.jpg',
    imageAlt: 'Velocity Freight Network B2B logistics web interface displayed on a curved ultrawide steel desk monitor',
    layoutSpan: 'wide',
  },
  {
    id: 'cedar-dental-group',
    title: 'Cedar Dental Group',
    client: 'Cedar Dental Partners',
    location: 'Ottawa, ON',
    category: 'Local & B2B',
    year: '2025',
    headlineMetric: '+92 New Patients Every Month',
    summary:
      'Clean, welcoming multi-location dental clinic website with bilingual EN/FR service guides, insurance clarity, and direct chairside appointment requests.',
    challenge:
      'Local search visitors were bouncing on mobile due to slow PDF forms, cramped menus, and unclear clinic hours across three Ottawa neighborhood offices.',
    solution:
      'Rebuilt the site mobile-first with crystal-clear treatment pricing guides, bilingual English/French switching, and a 30-second appointment request flow.',
    outcome:
      'New patient inquiries grew by 92 bookings per month on average while front-desk scheduling calls dropped by 38%.',
    timeline: '2 weeks',
    recommendedPackageId: 'starter-launch',
    deliverables: [
      'Mobile-first multi-location website',
      'Bilingual English & French content toggle',
      'Structured insurance & treatment guides',
      'Local SEO schema for Google Maps',
    ],
    stack: ['React', 'WordPress', 'Tailwind CSS'],
    imageAlt: 'Cedar Dental Group clean typographic appointment booking preview',
    layoutSpan: 'standard',
    customPreviewType: 'dental',
  },
  {
    id: 'metriclane-billing',
    title: 'Metriclane Usage Cloud',
    client: 'Metriclane Inc.',
    location: 'San Francisco, CA',
    category: 'SaaS & Tech',
    year: '2026',
    headlineMetric: '2.4x Self-Serve Signups',
    summary:
      'Developer-first pricing storefront and interactive usage calculator engineered for a usage-based billing startup launching on Product Hunt.',
    challenge:
      'Developers struggled to estimate monthly infrastructure costs from dense static tables, causing high drop-off right before workspace creation.',
    solution:
      'Built an interactive pricing estimator tied directly to clear plan tiers, concise documentation links, and fast keyboard-accessible signup flows.',
    outcome:
      'Self-serve developer signups jumped 2.4x in the first quarter post-launch with a 41% increase in pricing-to-trial conversion.',
    timeline: '2 weeks',
    recommendedPackageId: 'starter-launch',
    deliverables: [
      'Product launch marketing site',
      'Interactive usage pricing calculator',
      'Docs navigation & changelog layout',
      'High-speed edge deployment setup',
    ],
    stack: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS'],
    imageAlt: 'Metriclane Usage Cloud developer pricing storefront preview',
    layoutSpan: 'standard',
    customPreviewType: 'billing',
  },
];

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: 'starter-launch',
    number: '01',
    name: 'Starter Launch Site',
    tagline: 'A fast, sharp marketing website ready to win local and online clients.',
    priceUsd: 1800,
    priceCad: 2450,
    deliveryWeeks: '10–14 days',
    idealFor: 'Consultants, clinics, local businesses & solo founders',
    features: [
      'Up to 4 custom-designed responsive pages',
      'Mobile-first layout & accessibility review',
      'Direct WhatsApp & lead button integration',
      'Core technical SEO & social share cards',
      'Analytics setup & 14 days launch support',
    ],
    ctaLabel: 'Select Starter Package',
  },
  {
    id: 'growth-business',
    number: '02',
    name: 'Growth Business Website',
    tagline: 'Conversion-focused flagship built to replace generic templates and close B2B leads.',
    priceUsd: 3900,
    priceCad: 5300,
    deliveryWeeks: '2–3 weeks',
    idealFor: 'Service firms, funded startups & regional North American brands',
    recommended: true,
    features: [
      'Up to 8 bespoke pages with interactive case studies',
      'Custom visual direction & design token system',
      'Quote estimator, booking, or CRM integration',
      'Copy tightening for US & Canadian buyer clarity',
      '95+ Lighthouse performance tuning & 30 days support',
    ],
    ctaLabel: 'Select Growth Package',
  },
  {
    id: 'custom-webapp',
    number: '03',
    name: 'Custom Storefront & Web App',
    tagline: 'Full-scale e-commerce storefront or interactive SaaS frontend engineered for scale.',
    priceUsd: 7500,
    priceCad: 10200,
    deliveryWeeks: '4–6 weeks',
    idealFor: 'E-commerce brands, SaaS products & multi-market platforms',
    features: [
      'Unlimited modular sections & dynamic product views',
      'React, WordPress, Laravel or Shopify API build',
      'Interactive calculators, dashboards, or admin panels',
      'Multi-currency USD / CAD & bilingual architecture',
      'Full source ownership, handover docs & 60 days support',
    ],
    ctaLabel: 'Select Custom Package',
  },
];

export const SCOPE_ADDONS: ScopeAddon[] = [
  {
    id: 'brand-kit',
    label: 'Brand Identity & Color System',
    detail: 'Wordmark, typography pairing, palette tokens & social kit',
    priceUsd: 650,
    priceCad: 890,
    daysAdded: 4,
  },
  {
    id: 'copy-seo',
    label: 'Conversion Copywriting & SEO',
    detail: 'Page headlines, service framing & metadata structured for search',
    priceUsd: 550,
    priceCad: 750,
    daysAdded: 3,
  },
  {
    id: 'bilingual',
    label: 'Bilingual EN / FR Support',
    detail: 'Complete language toggle ready for Canadian & Quebec audiences',
    priceUsd: 700,
    priceCad: 950,
    daysAdded: 4,
  },
  {
    id: 'stripe-booking',
    label: 'Stripe Payments & Booking',
    detail: 'Paid consultations, deposits, or calendar scheduling wired live',
    priceUsd: 800,
    priceCad: 1090,
    daysAdded: 5,
  },
  {
    id: 'priority-sprint',
    label: 'Priority 10-Day Delivery',
    detail: 'Dedicated sprint calendar with twice-weekly review previews',
    priceUsd: 950,
    priceCad: 1290,
    daysAdded: -4,
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discovery & Positioning',
    duration: 'Days 1–3',
    description:
      'We clarify your ideal buyer over WhatsApp, audit your current site, lock the exact page structure, and set fixed milestones with no surprise billing.',
    deliverable: 'Sitemap, scope confirmation & timeline',
  },
  {
    number: '02',
    title: 'Visual Direction & Prototype',
    duration: 'Days 4–8',
    description:
      'You review a live, clickable browser preview of your hero, typography, color palette, and key conversion sections—never static PDFs detached from reality.',
    deliverable: 'Interactive homepage & style system preview',
  },
  {
    number: '03',
    title: 'Full Build & Performance Tuning',
    duration: 'Days 9–18',
    description:
      'Every page, animation, and integration is engineered cleanly with HTML, CSS, JavaScript, React, WordPress, or Laravel across desktop, tablet, and mobile.',
    deliverable: 'Staging link with full QA & speed report',
  },
  {
    number: '04',
    title: 'Launch & Direct Handover',
    duration: 'Launch Week',
    description:
      'Domain DNS, SSL, analytics, SEO indexing, and clean source code are handed over directly to you. Post-launch tweaks stay covered by your support window.',
    deliverable: 'Live production site & ownership repo',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'daniel-kerr',
    quote:
      'We replaced a bloated agency template in three weeks. Our sales team finally sends prospects to our site with confidence, and qualified demos jumped 164% inside the first quarter.',
    name: 'Daniel Kerr',
    role: 'VP of Growth',
    company: 'Kestrel Capital Tech',
    city: 'New York, NY',
    result: '+164% qualified demos in 90 days',
  },
  {
    id: 'claire-tremblay',
    quote:
      'Most developers either design well or code cleanly. MJLAB nailed both. Our furniture checkout feels calm and trustworthy, and customers spend noticeably more per order.',
    name: 'Claire Tremblay',
    role: 'Founder',
    company: 'Linear Archives Home',
    city: 'Toronto, ON',
    result: '+48% checkout conversion rate',
  },
  {
    id: 'omar-farooq',
    quote:
      'Working directly with Md Naym Hasan meant fast replies on WhatsApp and zero wasted meetings. We doubled our monthly inbound quote requests across the US–Canada corridor.',
    name: 'Omar Farooq',
    role: 'Managing Director',
    company: 'Velocity Logistics Corp',
    city: 'Chicago, IL',
    result: '$2.4M in new freight RFQs',
  },
];

export function formatMoney(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat(currency === 'CAD' ? 'en-CA' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
