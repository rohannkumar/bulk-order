// Pure bundle logic. Totals are derived from quantities and never stored.
export const STORAGE_KEY = 'bundle-builder:v1'
export const MAX_QTY = 99

export const lineKey = (productId, variantId) =>
  variantId ? `${productId}:${variantId}` : productId

const keysOf = (product) =>
  product.variants?.length
    ? product.variants.map((v) => lineKey(product.id, v.id))
    : [product.id]

const isSingle = (catalog, product) =>
  Boolean(catalog.steps.find((s) => s.id === product.step)?.single)

export function initialState(catalog) {
  return {
    quantities: { ...catalog.initialQuantities },
    activeVariants: Object.fromEntries(
      catalog.products.filter((p) => p.variants?.length).map((p) => [p.id, p.variants[0].id]),
    ),
    openStep: catalog.steps[0].id,
  }
}

export function setQuantity(catalog, state, productId, variantId, qty) {
  const product = catalog.products.find((p) => p.id === productId)
  if (!product || product.required) return state
  const single = isSingle(catalog, product)
  const next = Math.max(0, Math.min(single ? 1 : MAX_QTY, qty))
  const quantities = { ...state.quantities }
  // Only one plan can be chosen: picking one clears the others.
  if (single && next > 0) {
    for (const other of catalog.products.filter((p) => p.step === product.step)) {
      for (const key of keysOf(other)) delete quantities[key]
    }
  }
  const key = lineKey(productId, variantId)
  if (next === 0) delete quantities[key]
  else quantities[key] = next
  return { ...state, quantities: applyRequired(catalog, quantities) }
}

// A required item (the sensor hub) is included exactly once while anything else in its step is.
function applyRequired(catalog, quantities) {
  for (const item of catalog.products.filter((p) => p.required)) {
    const needed = catalog.products.some(
      (p) => p.step === item.step && !p.required && keysOf(p).some((k) => quantities[k] > 0),
    )
    if (needed) quantities[item.id] = 1
    else delete quantities[item.id]
  }
  return quantities
}

// Distinct products (not units, not variants) chosen in a step.
export const selectedCount = (catalog, state, stepId) =>
  catalog.products.filter(
    (p) => p.step === stepId && keysOf(p).some((k) => state.quantities[k] > 0),
  ).length

export function reviewLines(catalog, state) {
  return catalog.products.flatMap((product) =>
    (product.variants?.length ? product.variants : [null]).flatMap((variant) => {
      const key = lineKey(product.id, variant?.id)
      const quantity = state.quantities[key] ?? 0
      if (!quantity) return []
      return [{ key, product, variant, quantity }]
    }),
  )
}

export function totals(catalog, state) {
  const lines = reviewLines(catalog, state)
  let total = 0
  let compareAt = 0
  for (const { product, quantity } of lines) {
    total += product.price * quantity
    compareAt += (product.compareAt ?? product.price) * quantity
  }
  // As in the design, the free shipping row is not counted in totals or savings.
  return {
    total,
    compareAt,
    savings: compareAt - total,
    monthly: Math.round(total * catalog.financingFactor),
  }
}

// Restore saved data defensively: drop anything the catalog no longer knows.
export function restore(catalog, raw) {
  const fresh = initialState(catalog)
  let saved
  try {
    saved = JSON.parse(raw)
  } catch {
    return fresh
  }
  if (!saved || typeof saved.quantities !== 'object' || saved.quantities === null) return fresh

  let state = { ...fresh, quantities: {} }
  for (const product of catalog.products) {
    for (const variant of product.variants?.length ? product.variants : [null]) {
      const qty = saved.quantities[lineKey(product.id, variant?.id)]
      if (Number.isInteger(qty) && qty > 0) {
        state = setQuantity(catalog, state, product.id, variant?.id, qty)
      }
    }
    const active = saved.activeVariants?.[product.id]
    if (product.variants?.some((v) => v.id === active)) state.activeVariants[product.id] = active
  }
  if (saved.openStep === null || catalog.steps.some((s) => s.id === saved.openStep)) {
    state.openStep = saved.openStep
  }
  return state
}
