/** Default one-page consultation content (admin profile supplies name/photo/bio). */

export const CONSULTATION_TOPICS = [
  {
    id: '01',
    title: 'Career & work',
    blurb: 'Direction, job changes, timing for growth, and workplace clarity.',
  },
  {
    id: '02',
    title: 'Marriage & timing',
    blurb: 'Marriage muhurat, recurring concerns, and life together.',
  },
  {
    id: '03',
    title: 'Match making',
    blurb: 'Compatibility and shared expectations before marriage.',
  },
  {
    id: '04',
    title: 'Love & relationships',
    blurb: 'Patterns, emotional concerns, and personal choices.',
  },
  {
    id: '05',
    title: 'Wealth & property',
    blurb: 'Assets, property decisions, and financial priorities.',
  },
  {
    id: '06',
    title: 'Health & wellbeing',
    blurb: 'Astrological perspective alongside appropriate medical care.',
  },
  {
    id: '07',
    title: 'Family & progeny',
    blurb: 'Family harmony, children, and household decisions.',
  },
  {
    id: '08',
    title: 'Foreign settlement',
    blurb: 'Overseas opportunities, relocation, and settling abroad.',
  },
  {
    id: '09',
    title: 'Remedies & gemstones',
    blurb: 'Practical remedies aligned with your chart — not overwhelming lists.',
  },
  {
    id: '10',
    title: 'Full kundli analysis',
    blurb: 'Birth chart, dasha, transits, and life themes in one sitting.',
  },
]

export const CONSULTATION_PACKAGES = [
  {
    id: 'quick',
    name: 'Quick Connect',
    tagline: 'One focused question',
    price: 1500,
    duration: '20 minutes',
    features: ['One horoscope', 'One focused question', 'WhatsApp / phone call'],
  },
  {
    id: 'focused',
    name: 'Focused Consultation',
    tagline: '3–4 clear questions',
    price: 3500,
    duration: '40 minutes',
    features: ['One horoscope', 'Up to 4 questions', 'Video or telephonic call'],
    featured: true,
  },
  {
    id: 'detailed',
    name: 'Detailed Consultation',
    tagline: 'In-depth chart reading',
    price: 5500,
    duration: '60 minutes',
    features: ['One horoscope', 'No question limit', 'Video or telephonic call'],
  },
  {
    id: 'match',
    name: 'Match Making',
    tagline: 'Kundli milan for marriage',
    price: 4500,
    duration: '45 minutes',
    features: ['Two charts compared', 'Compatibility insights', 'Video or telephonic call'],
  },
]

export const WHY_POINTS = [
  {
    title: 'Ancestral Vedic lineage',
    text: 'Guidance rooted in a living family tradition of Indian astrology and spiritual sciences.',
  },
  {
    title: 'Clarity over prediction',
    text: 'Understand yourself and life’s patterns — then choose next steps with confidence.',
  },
  {
    title: 'Authentic spiritual practice',
    text: 'Mantra, tantric dhoopana, and remedies presented with dignity and responsibility.',
  },
  {
    title: 'Modern life, classical wisdom',
    text: 'Career, finance, relationships and family wellbeing — read through a timeless lens.',
  },
]

export const HOW_STEPS = [
  {
    id: '01',
    title: 'Book on WhatsApp',
    text: 'Share your preferred package, date, and birth details.',
  },
  {
    id: '02',
    title: 'Confirm your slot',
    text: 'We confirm time and send payment / call details.',
  },
  {
    id: '03',
    title: 'Join your session',
    text: 'Private video or phone consultation — one-to-one.',
  },
  {
    id: '04',
    title: 'Guidance & remedies',
    text: 'Leave with clear next steps and practical remedies.',
  },
]

export function formatInr(amount) {
  const n = Number(amount) || 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)
}
