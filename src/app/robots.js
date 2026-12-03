import { SITE_URL } from '../lib/site'

/** Private app routes — not needed for Google Shopping crawl. */
const PRIVATE_PATHS = [
  '/admin',
  '/cart',
  '/checkout',
  '/profile',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
]

/**
 * Merchant Center needs explicit Googlebot + Googlebot-Image allow rules.
 * Product images are served from /api/blob — Googlebot-Image must not inherit Disallow: /api/.
 * @see https://support.google.com/merchants/answer/12467444
 */
export default function robots() {
  return {
    rules: [
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: PRIVATE_PATHS,
      },
      {
        // Exact agent name Google documents for image crawl checks.
        userAgent: 'Googlebot-Image',
        allow: '/',
        disallow: '',
      },
      {
        userAgent: 'AdsBot-Google',
        allow: '/',
        disallow: PRIVATE_PATHS,
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: [...PRIVATE_PATHS, '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
