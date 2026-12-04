import { notFound } from 'next/navigation'
import { dbConnect } from '@/lib/mongo/auth'
import { getAstrologerBySlug } from '@/lib/astrologers'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import AstrologerProfile from './AstrologerProfile'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  try {
    await dbConnect()
    const { slug } = await params
    const doc = await getAstrologerBySlug(slug)
    if (!doc) return { title: 'Astrologer' }
    const data = doc.toPublicJSON()
    const brand = data.brand || data.subtitle || ''
    const title = brand
      ? `${data.name} | ${brand}`
      : `${data.name} | Vedic Astrologer`
    const description =
      data.highlight ||
      data.motto ||
      `Book a private consultation with ${data.name} — ${data.title || 'Astrologer'}. Kundli analysis, spiritual healing, career, relationships & remedies.`
    return {
      title,
      description,
      openGraph: {
        title: `${title} | ${SITE_NAME}`,
        description,
        images: data.photo ? [{ url: data.photo }] : undefined,
      },
      alternates: { canonical: `/astrologer/${data.slug}` },
    }
  } catch {
    return { title: 'Astrologer' }
  }
}

export default async function AstrologerPage({ params }) {
  await dbConnect()
  const { slug } = await params
  const doc = await getAstrologerBySlug(slug)
  if (!doc) notFound()

  const astrologer = doc.toPublicJSON()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: astrologer.name,
    jobTitle: astrologer.title,
    description: astrologer.highlight || astrologer.bio?.slice(0, 280),
    image: astrologer.photo?.startsWith('http')
      ? astrologer.photo
      : `${SITE_URL.replace(/\/$/, '')}${astrologer.photo}`,
    url: `${SITE_URL.replace(/\/$/, '')}/astrologer/${astrologer.slug}`,
    worksFor: { '@type': 'Organization', name: SITE_NAME },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AstrologerProfile astrologer={astrologer} />
    </>
  )
}
