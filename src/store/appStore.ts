import { create } from 'zustand'
import { lookupProduct } from '../services/products'
import type { Product } from '../types/product'
import { getScanHistory, saveScanToHistory } from '../utils/storage'

export type LookupState = 'idle' | 'loading' | 'found' | 'not-found' | 'error' | 'invalid'

type AppStore = {
  product: Product | null
  activeBarcode: string
  lookupState: LookupState
  recent: Product[]
  error: string
  lookup: (barcode: string) => Promise<void>
  loadRecent: () => Promise<void>
  clearLookup: () => void
}

export const useAppStore = create<AppStore>((set) => ({
  product: null,
  activeBarcode: '',
  lookupState: 'idle',
  recent: [],
  error: '',
  clearLookup: () => set({ product: null, activeBarcode: '', lookupState: 'idle', error: '' }),
  loadRecent: async () => {
    const records = (await getScanHistory()).slice(0, 6)
    set({
      recent: records.map((r) => ({
        barcode: r.barcode,
        name: r.name,
        brand: r.brand,
        image: r.image,
        quantity: r.quantity ?? '',
        categories: r.categories ?? [],
        ingredientsText: r.ingredientsText ?? '',
        additivesTags: [],
        allergensTags: [],
        allergensText: '',
        tracesTags: [],
        tracesText: '',
      })),
    })
  },
  lookup: async (barcode) => {
    set({ lookupState: 'loading', activeBarcode: barcode, product: null, error: '' })
    try {
      const result = await lookupProduct(barcode)
      if (result.kind === 'not-found') {
        set({ lookupState: 'not-found' })
        return
      }
      set({ product: result.product, lookupState: 'found' })
      const updated = (await saveScanToHistory(result.product)).slice(0, 6)
      set({
        recent: updated.map((r) => ({
          barcode: r.barcode,
          name: r.name,
          brand: r.brand,
          image: r.image,
          quantity: r.quantity,
          categories: r.categories,
          ingredientsText: r.ingredientsText,
          additivesTags: [],
          allergensTags: [],
          allergensText: '',
          tracesTags: [],
          tracesText: '',
        })),
      })
    } catch (error) {
      const invalid = (error as { code?: string }).code === 'invalid'
      set({
        lookupState: invalid ? 'invalid' : 'error',
        error: error instanceof Error ? error.message : 'Something went wrong.',
      })
    }
  },
}))
