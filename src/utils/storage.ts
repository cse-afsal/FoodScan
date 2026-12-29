import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Product } from '../types/product'

const HISTORY_KEY = 'foodscan_history_v1'
const MAX_RECENT = 20

export interface ScanHistoryItem {
  barcode: string
  name: string
  brand: string
  image: string | null
  quantity: string
  categories: string[]
  ingredientsText: string
  scannedAt: number
}

export async function getScanHistory(): Promise<ScanHistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is ScanHistoryItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ScanHistoryItem).barcode === 'string' &&
        typeof (item as ScanHistoryItem).name === 'string',
    )
  } catch {
    return []
  }
}

export async function saveScanToHistory(product: Product): Promise<ScanHistoryItem[]> {
  const existing = (await getScanHistory()).filter((item) => item.barcode !== product.barcode)
  const next: ScanHistoryItem[] = [
    {
      barcode: product.barcode,
      name: product.name,
      brand: product.brand,
      image: product.image,
      quantity: product.quantity,
      categories: product.categories,
      ingredientsText: product.ingredientsText,
      scannedAt: Date.now(),
    },
    ...existing,
  ].slice(0, MAX_RECENT)

  try {
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota or access errors
  }
  return next
}
