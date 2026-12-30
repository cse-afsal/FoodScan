import { z } from 'zod'
import { ARTIFICIAL_COLOR_TAGS, SWEETENER_TAGS } from '../lib/scoring/config'
import { calculateHealthVerdict } from '../lib/scoring/score'
import {
  extractBrandDetails,
  extractScoringInput,
  ProductSchema,
  type BrandProductSummary,
  type LookupResult,
} from '../types/product'
import { isValidBarcode } from '../utils/barcode'

const FIELDS = [
  'code',
  'product_name',
  'brands',
  'quantity',
  'serving_size',
  'serving_quantity',
  'image_front_url',
  'categories',
  'ingredients_text',
  'ingredients_text_en',
  'nutriscore_grade',
  'ecoscore_grade',
  'nova_group',
  'nutriments',
  'additives_tags',
  'ingredients_analysis_tags',
  'allergens',
  'allergens_tags',
  'traces',
  'traces_tags',
  'countries',
  'countries_tags',
  'stores',
  'labels',
  'labels_tags',
  'packaging',
  'packaging_tags',
  'packaging_text',
  'emb_codes',
  'manufacturing_places',
  'link',
].join(',')

const TIMEOUT_MS = 8000
const MAX_RETRIES = 2
const brandCache = new Map<string, BrandProductSummary[]>()

export class ProductLookupError extends Error {
  constructor(message: string, public readonly code: 'network' | 'invalid' = 'network') {
    super(message)
    this.name = 'ProductLookupError'
  }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function lookupProduct(
  barcode: string,
  options: { fetcher?: typeof fetch; retries?: number; timeoutMs?: number } = {},
): Promise<LookupResult> {
  if (!isValidBarcode(barcode)) {
    throw new ProductLookupError('Enter a valid EAN or UPC barcode.', 'invalid')
  }
  const fetcher = options.fetcher ?? fetch
  const retries = options.retries ?? MAX_RETRIES
  let lastError: unknown

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? TIMEOUT_MS)
    try {
      const response = await fetcher(
        `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${FIELDS}`,
        {
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
            'User-Agent': 'FoodScan/1.0 (android app; contact: foodscan@example.com)',
          },
        },
      )
      if (!response.ok) throw new Error(`Product service returned ${response.status}`)
      const json: unknown = await response.json()
      const parsed = ProductSchema.safeParse(json)
      if (!parsed.success) throw new Error('Product data could not be read.')
      if (parsed.data.status !== 1 || !parsed.data.product) return { kind: 'not-found' }

      const item = parsed.data.product
      const scoringInput = extractScoringInput(item)
      scoringInput.hasSweeteners = scoringInput.additivesTags.some((t) => SWEETENER_TAGS.has(t))
      scoringInput.hasArtificialColors = scoringInput.additivesTags.some((t) =>
        ARTIFICIAL_COLOR_TAGS.has(t),
      )

      const healthVerdict = calculateHealthVerdict(scoringInput)
      const details = extractBrandDetails(item)

      return {
        kind: 'found',
        product: {
          barcode,
          name: item.product_name,
          brand: item.brands,
          quantity: item.quantity,
          image: item.image_front_url ?? null,
          categories: item.categories
            ? item.categories.split(',').map((category) => category.trim()).filter(Boolean).slice(0, 5)
            : [],
          ingredientsText: item.ingredients_text || item.ingredients_text_en || '',
          additivesTags: scoringInput.additivesTags,
          allergensTags: item.allergens_tags ?? [],
          allergensText: item.allergens ?? '',
          tracesTags: item.traces_tags ?? [],
          tracesText: item.traces ?? '',
          healthVerdict,
          ...details,
        },
      }
    } catch (error) {
      lastError = error
      if (attempt < retries) await pause(350 * (2 ** attempt))
    } finally {
      clearTimeout(timeout)
    }
  }

  throw new ProductLookupError(
    lastError instanceof Error && lastError.name === 'AbortError'
      ? 'The product lookup timed out. Check your connection and try again.'
      : 'Could not reach the product database. Check your connection and try again.',
  )
}

const BrandSearchSchema = z.object({
  products: z
    .array(
      z
        .object({
          code: z.string().optional().default(''),
          product_name: z.string().nullish().transform((v) => v?.trim() || 'Unnamed product'),
          brands: z.string().nullish().transform((v) => v?.trim() || ''),
          image_front_small_url: z.string().url().nullish().catch(null),
          nutriscore_grade: z.string().nullish(),
        })
        .passthrough(),
    )
    .optional()
    .default([]),
})

export async function searchBrandProducts(
  brand: string,
  excludeBarcode?: string,
  fetcher: typeof fetch = fetch,
): Promise<BrandProductSummary[]> {
  const primaryBrand = brand.split(',')[0]?.trim()
  if (!primaryBrand) return []
  const cacheKey = primaryBrand.toLowerCase()

  const cached = brandCache.get(cacheKey)
  if (cached) {
    return cached.filter((p) => p.barcode !== excludeBarcode).slice(0, 5)
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const url = `https://world.openfoodfacts.org/api/v2/search?brands_tags=${encodeURIComponent(
      cacheKey.replace(/\s+/g, '-'),
    )}&page_size=8&fields=code,product_name,brands,image_front_small_url,nutriscore_grade`
    const response = await fetcher(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'FoodScan/1.0 (android app; contact: foodscan@example.com)',
      },
    })
    if (!response.ok) return []
    const json: unknown = await response.json()
    const parsed = BrandSearchSchema.safeParse(json)
    if (!parsed.success) return []

    const list: BrandProductSummary[] = parsed.data.products
      .filter((p) => Boolean(p.code))
      .map((p) => {
        const grade = p.nutriscore_grade?.toLowerCase()
        const nutriScoreGrade =
          grade === 'a' || grade === 'b' || grade === 'c' || grade === 'd' || grade === 'e'
            ? grade
            : null
        return {
          barcode: p.code,
          name: p.product_name,
          brand: p.brands,
          image: p.image_front_small_url ?? null,
          nutriScoreGrade,
        }
      })

    brandCache.set(cacheKey, list)
    return list.filter((p) => p.barcode !== excludeBarcode).slice(0, 5)
  } catch {
    return []
  } finally {
    clearTimeout(timeout)
  }
}
