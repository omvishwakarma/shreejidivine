'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'

const WIDGET_SRC = 'https://agents.kriyovasolutions.com/widget/kriyova-agents.js'
const WIDGET_KEY = '39179ab3-372d-4e0b-ab7b-06e024aeaf18'

/** Storefront chatbot widget (skipped on admin). */
export default function KriyovaAgentsWidget() {
  const pathname = usePathname() || ''
  if (pathname.startsWith('/admin')) return null

  return (
    <Script
      src={WIDGET_SRC}
      strategy="lazyOnload"
      data-widget-key={WIDGET_KEY}
    />
  )
}
