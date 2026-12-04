import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbConnect, requireAdmin } from '@/lib/mongo/auth'
import { Astrologer, slugifyAstrologer } from '@/lib/mongo/Astrologer'
import { ensureDefaultAstrologers } from '@/lib/astrologers'
import { isSafePublicImage, safePublicImage } from '@/lib/media'

const createSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().optional(),
  title: z.string().max(120).optional(),
  subtitle: z.string().max(160).optional(),
  brand: z.string().max(120).optional(),
  photo: z.string().max(500).optional(),
  qualifications: z.array(z.string().max(200)).max(30).optional(),
  expertise: z.array(z.string().max(200)).max(40).optional(),
  legacy: z.string().max(4000).optional(),
  vision: z.string().max(6000).optional(),
  motto: z.string().max(240).optional(),
  bio: z.string().max(8000).optional(),
  highlight: z.string().max(400).optional(),
  whatsapp: z.string().max(20).optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
})

export async function GET(request) {
  const gate = await requireAdmin(request)
  if (gate.error) return gate.error

  await dbConnect()
  await ensureDefaultAstrologers()
  const list = await Astrologer.find().sort({ sortOrder: 1, name: 1 })
  return NextResponse.json({
    astrologers: list.map((doc) => doc.toJSONSafe()),
  })
}

export async function POST(request) {
  const gate = await requireAdmin(request)
  if (gate.error) return gate.error

  try {
    await dbConnect()
    const data = createSchema.parse(await request.json())
    const slug = slugifyAstrologer(data.slug || data.name)
    if (!slug) {
      return NextResponse.json({ error: 'Invalid slug' }, { status: 400 })
    }

    const exists = await Astrologer.findOne({ slug })
    if (exists) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 409 })
    }

    const photo = String(data.photo || '').trim()
    if (photo && !isSafePublicImage(photo)) {
      return NextResponse.json(
        {
          error:
            'Invalid photo path. Upload via admin or use a path like /images/astrologers/...',
        },
        { status: 400 }
      )
    }

    const qualifications = (data.qualifications || [])
      .map((q) => String(q || '').trim())
      .filter(Boolean)
    const expertise = (data.expertise || [])
      .map((q) => String(q || '').trim())
      .filter(Boolean)

    const doc = await Astrologer.create({
      name: data.name,
      slug,
      title: data.title || 'Certified Astrologer',
      subtitle: data.subtitle || '',
      brand: data.brand || '',
      photo: safePublicImage(photo, ''),
      qualifications,
      expertise,
      legacy: data.legacy || '',
      vision: data.vision || '',
      motto: data.motto || '',
      bio: data.bio || '',
      highlight: data.highlight || '',
      whatsapp: String(data.whatsapp || '').replace(/\D/g, '').slice(0, 15),
      sortOrder: data.sortOrder ?? 0,
      active: data.active !== false,
    })

    return NextResponse.json({ astrologer: doc.toJSONSafe() }, { status: 201 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.errors?.[0]?.message || err.issues?.[0]?.message || 'Invalid input' },
        { status: 400 }
      )
    }
    console.error(err)
    return NextResponse.json({ error: 'Could not create astrologer' }, { status: 500 })
  }
}
