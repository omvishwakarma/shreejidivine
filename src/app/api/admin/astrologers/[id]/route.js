import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbConnect, requireAdmin } from '@/lib/mongo/auth'
import { Astrologer, slugifyAstrologer } from '@/lib/mongo/Astrologer'
import { isSafePublicImage, safePublicImage } from '@/lib/media'

const updateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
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

export async function PATCH(request, { params }) {
  const gate = await requireAdmin(request)
  if (gate.error) return gate.error

  try {
    await dbConnect()
    const { id } = await params
    const data = updateSchema.parse(await request.json())
    const doc = await Astrologer.findById(id)
    if (!doc) {
      return NextResponse.json({ error: 'Astrologer not found' }, { status: 404 })
    }

    if (data.name !== undefined) doc.name = data.name
    if (data.slug !== undefined) {
      const slug = slugifyAstrologer(data.slug)
      if (!slug) {
        return NextResponse.json({ error: 'Invalid slug' }, { status: 400 })
      }
      const clash = await Astrologer.findOne({ slug, _id: { $ne: id } })
      if (clash) {
        return NextResponse.json({ error: 'Slug already exists' }, { status: 409 })
      }
      doc.slug = slug
    }
    if (data.title !== undefined) doc.title = data.title
    if (data.subtitle !== undefined) doc.subtitle = data.subtitle
    if (data.brand !== undefined) doc.brand = data.brand
    if (data.photo !== undefined) {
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
      doc.photo = safePublicImage(photo, '')
    }
    if (data.qualifications !== undefined) {
      doc.qualifications = data.qualifications
        .map((q) => String(q || '').trim())
        .filter(Boolean)
    }
    if (data.expertise !== undefined) {
      doc.expertise = data.expertise.map((q) => String(q || '').trim()).filter(Boolean)
    }
    if (data.legacy !== undefined) doc.legacy = data.legacy
    if (data.vision !== undefined) doc.vision = data.vision
    if (data.motto !== undefined) doc.motto = data.motto
    if (data.bio !== undefined) doc.bio = data.bio
    if (data.highlight !== undefined) doc.highlight = data.highlight
    if (data.whatsapp !== undefined) {
      doc.whatsapp = String(data.whatsapp || '').replace(/\D/g, '').slice(0, 15)
    }
    if (data.sortOrder !== undefined) doc.sortOrder = data.sortOrder
    if (data.active !== undefined) doc.active = data.active

    await doc.save()
    return NextResponse.json({ astrologer: doc.toJSONSafe() })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.errors?.[0]?.message || err.issues?.[0]?.message || 'Invalid input' },
        { status: 400 }
      )
    }
    console.error(err)
    return NextResponse.json({ error: 'Could not update astrologer' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const gate = await requireAdmin(request)
  if (gate.error) return gate.error

  try {
    await dbConnect()
    const { id } = await params
    const doc = await Astrologer.findByIdAndDelete(id)
    if (!doc) {
      return NextResponse.json({ error: 'Astrologer not found' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Could not delete astrologer' }, { status: 500 })
  }
}
