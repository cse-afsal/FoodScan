import Dexie, { type EntityTable } from 'dexie'

export interface ScanRecord { id?: number; barcode: string; name: string; brand: string; image: string | null; scannedAt: number }
class FoodScanDatabase extends Dexie {
  scans!: EntityTable<ScanRecord, 'id'>
  constructor() { super('FoodScan'); this.version(1).stores({ scans: '++id, barcode, scannedAt' }) }
}
export const db = new FoodScanDatabase()
