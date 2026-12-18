import { create } from 'zustand'
import { lookupProduct } from '../services/products'
import type { Product } from '../types/product'
import { db } from '../db/database'

type LookupState = 'idle' | 'loading' | 'found' | 'not-found' | 'error' | 'invalid'
type AppStore = { product: Product | null; lookupState: LookupState; recent: Product[]; error: string; lookup: (barcode: string) => Promise<void>; loadRecent: () => Promise<void>; clearLookup: () => void }
export const useAppStore = create<AppStore>((set) => ({
  product: null, lookupState: 'idle', recent: [], error: '',
  clearLookup: () => set({ product: null, lookupState: 'idle', error: '' }),
  loadRecent: async () => {
    try { const records = await db.scans.orderBy('scannedAt').reverse().limit(6).toArray(); set({ recent: records.map((r) => ({ barcode: r.barcode, name: r.name, brand: r.brand, image: r.image, quantity: '', categories: [] })) }) } catch { set({ recent: [] }) }
  },
  lookup: async (barcode) => {
    set({ lookupState: 'loading', product: null, error: '' })
    try {
      const result = await lookupProduct(barcode)
      if (result.kind === 'not-found') { set({ lookupState: 'not-found' }); return }
      set({ product: result.product, lookupState: 'found' })
      try { await db.scans.add({ barcode: result.product.barcode, name: result.product.name, brand: result.product.brand, image: result.product.image, scannedAt: Date.now() }) } catch { /* storage is optional */ }
      try { const records = await db.scans.orderBy('scannedAt').reverse().limit(6).toArray(); set({ recent: records.map((r) => ({ barcode: r.barcode, name: r.name, brand: r.brand, image: r.image, quantity: '', categories: [] })) }) } catch { /* storage is optional */ }
    } catch (error) { const invalid = (error as { code?: string }).code === 'invalid'; set({ lookupState: invalid ? 'invalid' : 'error', error: error instanceof Error ? error.message : 'Something went wrong.' }) }
  },
}))
