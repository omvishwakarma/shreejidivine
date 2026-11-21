import { NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongo/auth'
import { getAstrologerBySlug } from '@/lib/astrologers'

export async function GET(_request, { params }) {
  try {
    await dbConnect()
    const { slug } = await params
    const doc = await getAstrologerBySlug(slug)
    if (!doc) {
      return NextResponse.json({ error: 'Astrologer not found' }, { status: 404 })
    }
    return NextResponse.json({ astrologer: doc.toPublicJSON() })
  } catch (err) {
    console.error('[astrologers/slug]', err)
    return NextResponse.json({ error: 'Could not load astrologer' }, { status: 500 })
  }
}
