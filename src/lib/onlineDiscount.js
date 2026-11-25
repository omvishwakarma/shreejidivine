/** Admin % for extra online-payment incentive (0–100). Default 10. */
export function resolveOnlinePaymentDiscountPercent(settings) {
  const raw = settings?.onlinePaymentDiscountPercent
  if (raw === undefined || raw === null || raw === '') return 10
  const pct = Number(raw)
  if (!Number.isFinite(pct)) return 10
  return Math.max(0, Math.min(100, Math.round(pct)))
}

/** Extra ₹ off on merchandise when paying online (RAZORPAY). */
export function onlinePaymentDiscountAmount(merchandiseTotal, percent) {
  const pct = Math.max(0, Math.min(100, Number(percent) || 0))
  const base = Math.max(0, Number(merchandiseTotal) || 0)
  if (pct <= 0 || base <= 0) return 0
  return Math.round((base * pct) / 100)
}
