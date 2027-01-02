import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import type { DailyValueStandard } from '../lib/nutrition/nutrition'
import {
  DEFAULT_TARGETS,
  extractPerServingNutrients,
  getLocalDateKey,
} from '../lib/tracking/tracking'
import type { Product } from '../types/product'
import type { DailyTargets, MealLogEntry, MealType } from '../types/tracking'

const TRACKING_KEY = 'foodscan_tracking_v1'

interface StoredTracking {
  entries: MealLogEntry[]
  customTargets: Partial<DailyTargets> | null
}

interface TrackingStore {
  entries: MealLogEntry[]
  customTargets: Partial<DailyTargets> | null
  lastDeleted: { entry: MealLogEntry; index: number } | null
  loaded: boolean
  loadTracking: () => Promise<void>
  addMealEntry: (product: Product, mealType: MealType, servings: number) => void
  updateMealEntry: (id: string, patch: { mealType?: MealType; servings?: number }) => void
  deleteMealEntry: (id: string) => void
  undoDelete: () => void
  setCustomTargets: (targets: Partial<DailyTargets>) => void
  resetCustomTargets: () => void
  getEffectiveTargets: (standard: DailyValueStandard) => DailyTargets
}

async function persistTracking(state: StoredTracking) {
  try {
    await AsyncStorage.setItem(TRACKING_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage errors
  }
}

export const useTrackingStore = create<TrackingStore>((set, get) => ({
  entries: [],
  customTargets: null,
  lastDeleted: null,
  loaded: false,

  loadTracking: async () => {
    try {
      const raw = await AsyncStorage.getItem(TRACKING_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredTracking>
        set({
          entries: Array.isArray(parsed.entries) ? parsed.entries : [],
          customTargets: parsed.customTargets ?? null,
          loaded: true,
        })
        return
      }
    } catch {
      // Fallback to empty
    }
    set({ loaded: true })
  },

  addMealEntry: (product, mealType, servings) => {
    const { nutrients, servingLabel } = extractPerServingNutrients(product)
    const entry: MealLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dateKey: getLocalDateKey(),
      mealType,
      barcode: product.barcode,
      productName: product.name,
      brand: product.brand,
      servings: Math.max(0.25, servings),
      servingLabel,
      perServingNutrients: nutrients,
      loggedAt: Date.now(),
    }
    const entries = [entry, ...get().entries]
    set({ entries, lastDeleted: null })
    void persistTracking({ entries, customTargets: get().customTargets })
  },

  updateMealEntry: (id, patch) => {
    const entries = get().entries.map((e) =>
      e.id === id
        ? {
            ...e,
            mealType: patch.mealType ?? e.mealType,
            servings: patch.servings !== undefined ? Math.max(0.25, patch.servings) : e.servings,
          }
        : e,
    )
    set({ entries })
    void persistTracking({ entries, customTargets: get().customTargets })
  },

  deleteMealEntry: (id) => {
    const current = get().entries
    const index = current.findIndex((e) => e.id === id)
    if (index === -1) return
    const entry = current[index]
    const entries = current.filter((e) => e.id !== id)
    set({ entries, lastDeleted: { entry, index } })
    void persistTracking({ entries, customTargets: get().customTargets })
  },

  undoDelete: () => {
    const last = get().lastDeleted
    if (!last) return
    const entries = [...get().entries]
    entries.splice(Math.min(last.index, entries.length), 0, last.entry)
    set({ entries, lastDeleted: null })
    void persistTracking({ entries, customTargets: get().customTargets })
  },

  setCustomTargets: (targets) => {
    const customTargets = { ...(get().customTargets ?? {}), ...targets }
    set({ customTargets })
    void persistTracking({ entries: get().entries, customTargets })
  },

  resetCustomTargets: () => {
    set({ customTargets: null })
    void persistTracking({ entries: get().entries, customTargets: null })
  },

  getEffectiveTargets: (standard) => {
    const base = DEFAULT_TARGETS[standard]
    const custom = get().customTargets
    if (!custom) return base
    return {
      calories: custom.calories ?? base.calories,
      sugar: custom.sugar ?? base.sugar,
      sodium: custom.sodium ?? base.sodium,
      saturatedFat: custom.saturatedFat ?? base.saturatedFat,
      protein: custom.protein ?? base.protein,
    }
  },
}))
