import { ProductSchema, type LookupResult } from '../types/product'
import { isValidBarcode } from '../lib/barcode'

const FIELDS = 'code,product_name,brands,quantity,image_front_url,categories'
const TIMEOUT_MS = 8000
const MAX_RETRIES = 2

export class ProductLookupError extends Error {
  constructor(message: string, public readonly code: 'network' | 'invalid' = 'network') { super(message); this.name = 'ProductLookupError' }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function lookupProduct(barcode: string, options: { fetcher?: typeof fetch; retries?: number; timeoutMs?: number } = {}): Promise<LookupResult> {
  if (!isValidBarcode(barcode)) throw new ProductLookupError('Enter a valid EAN or UPC barcode.', 'invalid')
  const fetcher = options.fetcher ?? fetch
  const retries = options.retries ?? MAX_RETRIES
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? TIMEOUT_MS)
    try {
      const response = await fetcher(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${FIELDS}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json', 'User-Agent': 'FoodScan/1.0 (mobile web app; contact: foodscan@example.com)' },
      })
      if (!response.ok) throw new Error(`Product service returned ${response.status}`)
      const json: unknown = await response.json()
      const parsed = ProductSchema.safeParse(json)
      if (!parsed.success) throw new Error('Product data could not be read.')
      if (parsed.data.status !== 1 || !parsed.data.product) return { kind: 'not-found' }
      const item = parsed.data.product
      return { kind: 'found', product: {
        barcode,
        name: item.product_name,
        brand: item.brands,
        quantity: item.quantity,
        image: item.image_front_url,
        categories: item.categories ? item.categories.split(',').map((category) => category.trim()).filter(Boolean).slice(0, 5) : [],
      } }
    } catch (error) {
      lastError = error
      if (attempt < retries) await pause(350 * (2 ** attempt))
    } finally { clearTimeout(timeout) }
  }
  throw new ProductLookupError(lastError instanceof Error && lastError.name === 'AbortError' ? 'The product lookup timed out. Check your connection and try again.' : 'Could not reach the product database. Check your connection and try again.')
}
