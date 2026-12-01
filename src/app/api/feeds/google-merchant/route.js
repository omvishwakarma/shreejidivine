import { NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongo/db'
import { Product } from '@/lib/mongo/Product'
import { buildGoogleMerchantTsv } from '@/lib/googleMerchantFeed'
import { getStoreSettings } from '@/lib/shipping'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * Google Merchant Center product feed (tab-delimited).
 * Use as scheduled file URL:
 * https://www.shreejidivine.co/api/feeds/google-merchant
 */
export async function GET(request) {
  try {
    const token = String(process.env.GOOGLE_MERCHANT_FEED_TOKEN || '').trim()
    if (token) {
      const provided =
        request.nextUrl.searchParams.get('token') ||
        request.headers.get('x-feed-token') ||
        ''
      if (provided !== token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }

    await dbConnect()
    const [products, settings] = await Promise.all([
      Product.find({ active: true }).sort({ createdAt: 1 }),
      getStoreSettings(),
    ])

    const rows = products.map((doc) => doc.toPublicJSON())
    const body = buildGoogleMerchantTsv(rows, {
      shippingFee: Number(settings?.shippingFee) || 0,
    })

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type': 'text/tab-separated-values; charset=utf-8',
        'Content-Disposition': 'inline; filename="google-merchant-feed.tsv"',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  } catch (err) {
    console.error('[google-merchant-feed]', err)
    return NextResponse.json(
      { error: err.message || 'Could not build product feed' },
      { status: 500 }
    )
  }
}
