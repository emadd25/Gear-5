import type { AgencySettings, PortfolioItem, ServiceItem, SiteContent } from '../types/gear5';
import heroBeautyCampaignImg from '../assets/images/hero_beauty_campaign_1796830815165.jpg';
import aboutCreativeAtelierImg from '../assets/images/about_creative_atelier_1796830817394.jpg';
import workSkincareConceptImg from '../assets/images/work_skincare_concept_1796830814621.jpg';
import workCosmeticsConceptImg from '../assets/images/work_cosmetics_concept_1796830815356.jpg';
import workHaircareConceptImg from '../assets/images/work_haircare_concept_1796830815583.jpg';

export const HERO_CAMPAIGN_IMAGE = heroBeautyCampaignImg;
export const ABOUT_STUDIO_IMAGE = aboutCreativeAtelierImg;
export const WORK_SKINCARE_IMAGE = workSkincareConceptImg;
export const WORK_COSMETICS_IMAGE = workCosmeticsConceptImg;
export const WORK_HAIRCARE_IMAGE = workHaircareConceptImg;

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroHeadline: 'Your Next Growth Phase Starts With Better Creative.',
  heroSupportingCopy:
    'We build research-driven creative strategies and high-performing ad concepts for ambitious beauty brands ready to scale.',
  heroPrimaryCta: 'Book a Discovery Call',
  heroSecondaryCta: 'Explore Our Services',
  positioningHeadline: 'Beauty Brands Deserve Better Than Guesswork.',
  positioningCopy:
    'Most beauty brands scale media spend faster than their creative intelligence. When paid social plateaus, the bottleneck is rarely targeting—it is creative sameness. Gear 5 connects deep consumer research, category buying psychology, and disciplined creative testing so every concept enters the ad account with a clear strategic thesis.',
  whyHeadline: 'Creative That Understands the Customer.',
  finalCtaHeadline: 'Ready to Make Your Next Creative Move?',
  finalCtaCopy:
    "Let's talk about your brand, your current creative and where the next growth opportunity might be.",
  finalCtaButton: 'Book Your Discovery Call',
  aboutPhilosophy:
    'In prestige and high-growth beauty, consumers rarely purchase ingredients alone—they purchase proof, sensory expectation, ritual, and identity. We treat creative strategy as an analytical discipline rooted in how beauty shoppers actually compare formulas, trust reviews, and overcome hesitation.',
  aboutMission:
    'Our mission is to equip established skincare, haircare, and cosmetics brands with a repeatable creative research and concepting engine that respects brand equity while driving commercial performance.',
  aboutApproach:
    'Every engagement begins with qualitative customer intelligence, review mining, competitor angle mapping, and purchase-driver segmentation before a single hook or script is written. Strategy leads execution—never the reverse.',
  aboutTeam:
    'Gear 5 operates as a focused specialist creative strategy practice led by senior performance strategists and beauty copywriters. Rather than passing accounts down layers of junior account managers, our core team embeds directly alongside your internal media buying and brand teams.',
  aboutValues:
    'Commercial Rigor — Every creative concept ties back to customer acquisition economics and retention.\nEditorial Standards — Direct-response clarity without compromising luxury beauty aesthetics.\nIntellectual Honesty — Clear hypotheses, disciplined testing feedback, and zero fabricated vanity claims.',
  footerTagline:
    'Specialist creative strategy agency partnering with 7–9 figure skincare, haircare, and cosmetics brands.',
  footerCopyright: `© ${new Date().getFullYear()} Gear 5. All rights reserved.`,
};

export const DEFAULT_SETTINGS: AgencySettings = {
  agencyName: 'Gear 5',
  logoText: 'GEAR 5',
  logoImageUrl: '',
  contactEmail: 'hello@gear5agency.com',
  phoneNumber: '',
  calendlyUrl: '',
  fallbackBookingNote:
    'Direct scheduling link is configured in Admin Settings. Submit an enquiry below and our strategy team will respond within one business day.',
  instagramUrl: '',
  linkedinUrl: '',
  tiktokUrl: '',
  xUrl: '',
  defaultCurrency: 'USD',
  businessInfo: 'Creative Strategy Agency for 7–9 Figure Beauty Brands',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'creative-strategy',
    order: 1,
    slug: 'creative-strategy',
    number: '01',
    title: 'Creative Strategy',
    shortDescription:
      'Research-driven advertising strategy, market insights, positioning, creative direction and campaign planning.',
    fullDescription:
      'A comprehensive creative intelligence and campaign architecture engagement built to uncover high-leverage messaging angles across your hero SKUs and acquisition funnels.',
    includedItems: [
      'Deep-dive customer review, survey, and objection mining across beauty buyer segments',
      'Competitor creative landscape audit and white-space angle mapping',
      'Core positioning theses, desire hierarchies, and messaging pillars per SKU',
      'Quarterly creative roadmap and structured testing matrix for paid social',
    ],
    suitableFor:
      'Established 7–9 figure skincare, haircare, and cosmetics brands seeking a clear strategic foundation before scaling creative volume.',
    businessValue:
      'Eliminates guesswork from creative production by grounding every campaign in verified buyer psychology and commercial acquisition goals.',
    ctaText: 'Book a Discovery Call',
    published: true,
  },
  {
    id: 'ugc-scripts',
    order: 2,
    slug: 'ugc-scripts',
    number: '02',
    title: 'UGC Scripts',
    shortDescription:
      'Persuasive, natural-sounding UGC scripts built around consumer psychology, product benefits, objections and conversion.',
    fullDescription:
      'Creator-ready UGC scripts engineered to feel native to beauty feeds while systematically addressing texture skepticism, ingredient questions, and routine fit.',
    includedItems: [
      'Hook variations engineered for thumb-stop attention across Meta and TikTok',
      'Natural spoken dialogue tailored to real beauty creator personas and vernacular',
      'Frame-by-frame visual direction, application B-roll cues, and proof overlays',
      'Objection-handling frameworks for sensitive skin, shade matching, and price point',
    ],
    suitableFor:
      'Beauty brands with active creator networks or whitelisting budgets whose UGC concepts suffer from repetitive hooks or thin persuasion.',
    businessValue:
      'Raises creator output consistency and turns organic-feeling storytelling into repeatable direct-response acquisition assets.',
    ctaText: 'Book a Discovery Call',
    published: true,
  },
  {
    id: 'static-ads',
    order: 3,
    slug: 'static-ads',
    number: '03',
    title: 'Static Ads',
    shortDescription:
      'High-impact static advertising concepts, hooks, headlines, visual directions and copy.',
    fullDescription:
      'Editorial-grade static and carousel advertising blueprints combining sharp beauty copywriting with structured visual hierarchy for fast-scanning mobile feeds.',
    includedItems: [
      'Concept wireframes and art-direction briefs for designers and studio shoots',
      'Headline hierarchies, callout systems, and comparison frameworks',
      'Editorial, clinical-proof, and offer-led static formats built for retargeting and prospecting',
      'Post-click alignment notes linking ad promises to landing page sections',
    ],
    suitableFor:
      'Beauty teams looking for high-efficiency static winners that complement video campaigns and sustain strong click-through intent.',
    businessValue:
      'Expands creative testing velocity at lower production overhead while preserving prestige visual polish.',
    ctaText: 'Book a Discovery Call',
    published: true,
  },
  {
    id: 'video-scripts',
    order: 4,
    slug: 'video-scripts',
    number: '04',
    title: 'Video Scripts',
    shortDescription:
      'Performance-focused video ad scripts, concepts, hooks, storytelling structures and creative briefs.',
    fullDescription:
      'End-to-end performance video architecture covering studio shoots, founder stories, texture demonstrations, and modular edit briefs designed for scale.',
    includedItems: [
      'Full narrative scripts with modular 3-second hook variants for systematic testing',
      'Detailed shot lists, lighting mood notes, and pacing breakdowns for editors',
      'On-screen typography, claim phrasing, and visual proof sequencing',
      'Multi-format adaptations across 9:16, 4:5, and paid acquisition placements',
    ],
    suitableFor:
      'In-house creative studios and production partners needing clear, conversion-tested blueprints before stepping onto set.',
    businessValue:
      'Prevents costly reshoots and equips editors with modular footage structured around proven performance storytelling.',
    ctaText: 'Book a Discovery Call',
    published: true,
  },
  {
    id: 'ongoing-retainers',
    order: 5,
    slug: 'ongoing-creative-strategy-retainers',
    number: '05',
    title: 'Ongoing Creative Strategy Retainers',
    shortDescription:
      'Continuous creative research, ideation, testing recommendations, performance analysis and strategic direction.',
    fullDescription:
      'An embedded monthly strategic partnership providing continuous research sprints, weekly ad account creative diagnostics, and fresh concept pipelines.',
    includedItems: [
      'Weekly creative performance analysis translating ad metrics into new angle iterations',
      'Monthly batches of researched video, UGC, and static creative briefs',
      'Seasonal launch, replenishment, and hero-SKU expansion campaign planning',
      'Direct strategic collaboration with your media buying and creative production leads',
    ],
    suitableFor:
      'Scaling 7–9 figure beauty brands running meaningful monthly media spend that require an uninterrupted pipeline of fresh winners.',
    businessValue:
      'Sustains creative momentum quarter after quarter, turning winning insights into compounded learning across your ad account.',
    ctaText: 'Book a Discovery Call',
    published: true,
  },
];

export const DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'demo-skincare-serum',
    title: 'Barrier Repair Serum Launch Architecture',
    brandName: 'Sample Brand — Skincare Concept',
    industry: 'Skincare',
    summary:
      'Demonstration layout illustrating how Gear 5 structures consumer research, hook testing matrices, and editorial static briefs for hero skincare formulations.',
    description:
      'This demonstration concept outlines our strategic methodology for a barrier-repair facial serum targeting ingredient-literate skincare buyers. It showcases how review mining reveals sensory and layering objections, translated into three modular video hooks, texture-first visual briefs, and clinical-clarity static layouts.\n\nNote: Sample demonstration concept created to illustrate Gear 5 deliverables and layout structure. No client results or commercial figures are claimed.',
    servicesProvided: ['Creative Strategy', 'Video Scripts', 'Static Ads'],
    verifiedResults: 'Demonstration Concept — No live client metrics claimed.',
    isDemonstration: true,
    featuredImage: workSkincareConceptImg,
    status: 'Published',
    sortOrder: 1,
  },
  {
    id: 'demo-cosmetics-colour',
    title: 'Shade Confidence & Finish Campaign System',
    brandName: 'Sample Brand — Colour Cosmetics Concept',
    industry: 'Cosmetics & Makeup',
    summary:
      'Demonstration showcase detailing UGC objection-handling scripts and high-contrast editorial static concepts for luxury lip and complexion launches.',
    description:
      'Colour cosmetics buyers hesitate around undertone accuracy, wear longevity, and finish under natural light. This demonstration framework maps out creator comparison briefs, daylight swatch sequences, and modular retargeting statics.\n\nNote: Sample demonstration concept created to illustrate Gear 5 deliverables and layout structure. No client results or commercial figures are claimed.',
    servicesProvided: ['UGC Scripts', 'Static Ads'],
    verifiedResults: 'Demonstration Concept — No live client metrics claimed.',
    isDemonstration: true,
    featuredImage: workCosmeticsConceptImg,
    status: 'Published',
    sortOrder: 2,
  },
  {
    id: 'demo-haircare-elixir',
    title: 'Ritual-Led Haircare Acquisition Pipeline',
    brandName: 'Sample Brand — Haircare Concept',
    industry: 'Haircare',
    summary:
      'Demonstration project presenting an ongoing creative retainer cadence combining scalp-health education hooks with sensory texture storytelling.',
    description:
      'In prestige haircare, overcoming skepticism around weight, residue, and hair-type compatibility requires tailored creative angles by hair texture segment. This sample retainer deliverable illustrates angle segmentation, creator brief structure, and iterative testing cadence.\n\nNote: Sample demonstration concept created to illustrate Gear 5 deliverables and layout structure. No client results or commercial figures are claimed.',
    servicesProvided: ['Creative Strategy', 'UGC Scripts', 'Ongoing Creative Strategy Retainers'],
    verifiedResults: 'Demonstration Concept — No live client metrics claimed.',
    isDemonstration: true,
    featuredImage: workHaircareConceptImg,
    status: 'Published',
    sortOrder: 3,
  },
];

export const POSITIONING_POINTS = [
  'Understanding what makes beauty consumers buy',
  'Identifying overlooked customer desires and objections',
  'Developing fresh creative angles',
  'Building stronger advertising concepts',
  'Creating a consistent creative testing pipeline',
];

export const WHY_PILLARS = [
  {
    number: '01',
    title: 'Consumer Intelligence',
    description:
      'Every angle begins with real buyer language, review sentiment, and category purchase triggers—never assumptions from a conference room.',
  },
  {
    number: '02',
    title: 'Strategic Creative Angles',
    description:
      'We isolate the emotional desires, clinical proof points, and routine gaps that compel beauty shoppers to switch from familiar products.',
  },
  {
    number: '03',
    title: 'Performance-First Thinking',
    description:
      'Our concepts are engineered for scroll interruption, watch-time retention, and qualified click intent while upholding luxury aesthetic standards.',
  },
  {
    number: '04',
    title: 'Consistent Creative Development',
    description:
      'A disciplined ideation and feedback cadence ensures your media buyers never run out of structured, hypothesis-led tests.',
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understand the brand, customer, product and current advertising.',
  },
  {
    number: '02',
    title: 'Research',
    description: 'Identify customer desires, pain points, objections and creative opportunities.',
  },
  {
    number: '03',
    title: 'Develop',
    description: 'Create strategic concepts, hooks, scripts and advertising directions.',
  },
  {
    number: '04',
    title: 'Evolve',
    description: 'Review performance, identify opportunities and develop the next wave of creative.',
  },
];
