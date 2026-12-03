import { useState } from 'react'
import { STORAGE_KEY, initialState, restore, setQuantity } from './bundle.js'

function load(catalog) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? restore(catalog, raw) : initialState(catalog)
  } catch {
    return initialState(catalog) // storage blocked
  }
}

export function useBundle(catalog) {
  const [state, setState] = useState(() => load(catalog))
  return {
    state,
    setQty: (productId, variantId, qty) =>
      setState((s) => setQuantity(catalog, s, productId, variantId, qty)),
    setVariant: (productId, variantId) =>
      setState((s) => ({ ...s, activeVariants: { ...s.activeVariants, [productId]: variantId } })),
    setOpenStep: (openStep) => setState((s) => ({ ...s, openStep })),
    // Saving is explicit: only the link writes to storage.
    save: () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        return true
      } catch {
        return false
      }
    },
  }
}
