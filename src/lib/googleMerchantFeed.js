import { SITE_NAME, SITE_URL } from '@/lib/site'

const HEADERS = [
  'id',
  'title',
  'description',
  'link',
  'image_link',
  'additional_image_link',
  'availability',
  'condition',
  'price',
  'sale_price',
  'brand',
  'identifier_exists',
  'google_product_category',
  'product_type',
  'shipping',
  'maximum_retail_price',
]

function plainText(value, max = 5000) {
  return String(value || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function absoluteUrl(pathOrUrl) {
  const value = String(pathOrUrl || '').trim()
  if (!value) return ''
  if (/^https?:\/\//i.test(value)) return value
  if (value.startsWith('/')) return `${SITE_URL.replace(/\/$/, '')}${value}`
  return ''
}

function money(amount) {
  const n = Math.max(0, Number(amount) || 0)
  return `${n.toFixed(2)} INR`
}

function cell(value) {
  return String(value ?? '')
    .replace(/\t/g, ' ')
    .replace(/[\r\n]+/g, ' ')
    .trim()
}

function productType(product) {
  const parts = [
    product.categorySlug,
    product.subcategorySlug,
    ...(Array.isArray(product.tags) ? product.tags.slice(0, 3) : []),
  ]
    .map((part) => String(part || '').trim())
    .filter(Boolean)
  return parts.join(' > ') || 'Spiritual Jewellery'
}

/**
 * Build a Google Merchant Center tab-delimited product feed (India).
 */
export function buildGoogleMerchantTsv(products = [], { shippingFee = 0 } = {}) {
  const ship = `IN:::${money(shippingFee)}`
  const lines = [HEADERS.join('\t')]

  for (const product of products) {
    const id = String(product.slug || product.id || '').trim()
    if (!id) continue

    const title = plainText(product.name, 150)
    const description =
      plainText(product.description, 5000) ||
      plainText(product.tagline, 5000) ||
      title
    const link = absoluteUrl(`/shop/${product.slug}`)
    const image = absoluteUrl(product.image)
    if (!title || !link || !image) continue

    const gallery = Array.isArray(product.gallery) ? product.gallery : []
    const extraImages = gallery
      .map((src) => absoluteUrl(src))
      .filter((src) => src && src !== image)
      .slice(0, 10)
      .join(',')

    const price = Number(product.price) || 0
    const compareAt = Number(product.compareAt)
    const hasSale = Number.isFinite(compareAt) && compareAt > price
    const stock = Number(product.stock)
    const availability =
      Number.isFinite(stock) && stock <= 0 ? 'out_of_stock' : 'in_stock'

    const row = {
      id,
      title,
      description,
      link,
      image_link: image,
      additional_image_link: extraImages,
      availability,
      condition: 'new',
      price: money(hasSale ? compareAt : price),
      sale_price: hasSale ? money(price) : '',
      brand: SITE_NAME,
      identifier_exists: 'no',
      google_product_category: '188',
      product_type: productType(product),
      shipping: ship,
      maximum_retail_price: hasSale ? money(compareAt) : '',
    }

    lines.push(HEADERS.map((key) => cell(row[key])).join('\t'))
  }

  return `${lines.join('\n')}\n`
}
