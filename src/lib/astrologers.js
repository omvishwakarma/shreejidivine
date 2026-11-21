import { Astrologer, slugifyAstrologer } from '@/lib/mongo/Astrologer'

export const DEFAULT_ASTROLOGERS = [
  {
    name: 'Priyanka',
    slug: 'priyanka',
    title: 'Certified Astrologer',
    subtitle: 'Jyotish Consultant',
    photo: '/images/astrologers/priyanka.jpg',
    qualifications: [
      'Science Graduate (B.Sc.)',
      'Jyotish Praveen',
      'Jyotish Visharad',
      'Indian Council of Astrological Sciences (ICAS)',
    ],
    highlight: 'Guiding seekers with classical Vedic Jyotish — clear, compassionate, and practical.',
    bio: `Priyanka is a certified Jyotish consultant trained under the Indian Council of Astrological Sciences (ICAS). With a Science (B.Sc.) foundation and advanced credentials in Jyotish Praveen and Jyotish Visharad, she blends traditional chart reading with a calm, practical approach.

Her consultations focus on helping you understand planetary influences in career, relationships, health, and spiritual growth — and choosing remedies that feel aligned, not overwhelming.

Whether you are seeking clarity on timing, muhurat guidance, or a deeper reading of your kundli, Priyanka offers grounded insight rooted in classical texts and real-life application.`,
    whatsapp: '',
    sortOrder: 0,
    active: true,
  },
]

export async function ensureDefaultAstrologers() {
  const count = await Astrologer.countDocuments()
  if (count > 0) return

  await Astrologer.insertMany(
    DEFAULT_ASTROLOGERS.map((item, index) => ({
      ...item,
      slug: slugifyAstrologer(item.slug || item.name),
      sortOrder: item.sortOrder ?? index,
    }))
  )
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
