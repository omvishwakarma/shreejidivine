import { Astrologer, slugifyAstrologer } from '@/lib/mongo/Astrologer'

export const DEFAULT_ASTROLOGERS = [
  {
    name: 'Astro Riya Gupta',
    slug: 'riya-gupta',
    title: 'Astrologer · Spiritual Healer',
    subtitle: 'Astrologicriya',
    brand: 'Astrologicriya',
    photo: '/images/astrologers/riya-gupta.jpg',
    qualifications: [
      'Master of Arts (M.A.)',
      'Bachelor of Commerce (B.Com.)',
      'Bachelor of Education (B.Ed.)',
    ],
    expertise: [
      'Vedic Astrology and Kundali Analysis',
      'Spiritual Healing and Guidance',
      'Planetary Influences and Astrological Remedies',
      'Traditional Tantra and Mantra Practices',
      'Tantric Dhoopana and Spiritual Energy Practices',
      'Career, Finance and Relationship Guidance',
      'Personal and Family Well-being',
    ],
    legacy:
      'Astro Riya Gupta is an astrologer and spiritual healer who carries forward a distinguished family legacy of Indian astrology. She is the granddaughter of Raj Jyotish Pandit Brahmanand Sharma, reflecting her ancestral connection to traditional Vedic wisdom and spiritual sciences.',
    vision:
      'Through Astrologicriya, Astro Riya Gupta aims to bridge the gap between ancient Indian spiritual wisdom and modern-day challenges. Her approach focuses on helping individuals gain clarity, understand planetary influences and explore traditional spiritual remedies.\n\nShe believes that astrology is not merely about predicting the future but about understanding oneself, recognising life\'s challenges and making informed decisions.\n\nHer mission is to present astrology and traditional spiritual practices with authenticity, dignity and responsibility.',
    motto: 'Ancestral Wisdom. Spiritual Guidance. Modern Perspective.',
    highlight:
      'Bridging ancient Indian spiritual wisdom with modern challenges — with authenticity, dignity and responsibility.',
    bio: `Astro Riya Gupta is an astrologer and spiritual healer who carries forward a distinguished family legacy of Indian astrology. She is the granddaughter of Raj Jyotish Pandit Brahmanand Sharma, reflecting her ancestral connection to traditional Vedic wisdom and spiritual sciences.

Through Astrologicriya, she helps individuals gain clarity, understand planetary influences, and explore traditional spiritual remedies — with authenticity, dignity and responsibility.`,
    whatsapp: '',
    sortOrder: 0,
    active: true,
  },
  {
    name: 'Priyanka',
    slug: 'priyanka',
    title: 'Certified Astrologer',
    subtitle: 'Jyotish Consultant',
    brand: '',
    photo: '/images/astrologers/priyanka.jpg',
    qualifications: [
      'Science Graduate (B.Sc.)',
      'Jyotish Praveen',
      'Jyotish Visharad',
      'Indian Council of Astrological Sciences (ICAS)',
    ],
    expertise: [],
    legacy: '',
    vision: '',
    motto: '',
    highlight:
      'Guiding seekers with classical Vedic Jyotish — clear, compassionate, and practical.',
    bio: `Priyanka is a certified Jyotish consultant trained under the Indian Council of Astrological Sciences (ICAS). With a Science (B.Sc.) foundation and advanced credentials in Jyotish Praveen and Jyotish Visharad, she blends traditional chart reading with a calm, practical approach.

Her consultations focus on helping you understand planetary influences in career, relationships, health, and spiritual growth — and choosing remedies that feel aligned, not overwhelming.

Whether you are seeking clarity on timing, muhurat guidance, or a deeper reading of your kundli, Priyanka offers grounded insight rooted in classical texts and real-life application.`,
    whatsapp: '',
    sortOrder: 1,
    active: true,
  },
]

/** Upsert seeded profiles so new defaults appear even if the collection already has rows. */
export async function ensureDefaultAstrologers() {
  for (const [index, item] of DEFAULT_ASTROLOGERS.entries()) {
    const slug = slugifyAstrologer(item.slug || item.name)
    if (!slug) continue
    await Astrologer.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          ...item,
          slug,
          sortOrder: item.sortOrder ?? index,
        },
      },
      { upsert: true, new: true }
    )
  }
}

export async function getAstrologerBySlug(slug) {
  const normalized = slugifyAstrologer(slug)
  if (!normalized) return null
  await ensureDefaultAstrologers()
  return Astrologer.findOne({ slug: normalized, active: true })
}

export async function listPublicAstrologers() {
  await ensureDefaultAstrologers()
  return Astrologer.find({ active: true }).sort({ sortOrder: 1, name: 1 })
}
