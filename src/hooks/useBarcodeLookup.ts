import { useAppStore } from '../store/appStore'

export function useBarcodeLookup() {
  const product = useAppStore((s) => s.product)
  const activeBarcode = useAppStore((s) => s.activeBarcode)
  const lookupState = useAppStore((s) => s.lookupState)
  const recent = useAppStore((s) => s.recent)
  const error = useAppStore((s) => s.error)
  const lookup = useAppStore((s) => s.lookup)
  const loadRecent = useAppStore((s) => s.loadRecent)
  const clearLookup = useAppStore((s) => s.clearLookup)

  return {
    product,
    activeBarcode,
    lookupState,
    recent,
    error,
    lookup,
    loadRecent,
    clearLookup,
  }
}
