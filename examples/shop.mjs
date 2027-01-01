// Shared by the example checkout and the Lens preview server. Prices in cents.
export function checkout({minimum,percent,stack}, {qty,price,coupon}) {
  const subtotal = qty * price
  const discount = qty >= minimum ? Math.round(subtotal * percent / 100) : 0
  const savings = stack ? discount + coupon : Math.max(discount,coupon)
  return Math.max(0,subtotal - savings)
}
