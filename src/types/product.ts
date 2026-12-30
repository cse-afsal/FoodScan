import { z } from 'zod'
import type { NovaGroup, NutriScoreGrade, ScoringInput, ScoringOutput } from '../lib/scoring/types'

export const toNullableNumber = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

const NutrimentsSchema = z
  .object({
    'energy-kcal_100g': z.unknown().optional(),
    fat_100g: z.unknown().optional(),
    'saturated-fat_100g': z.unknown().optional(),
    carbohydrates_100g: z.unknown().optional(),
    sugars_100g: z.unknown().optional(),
    fiber_100g: z.unknown().optional(),
    proteins_100g: z.unknown().optional(),
    salt_100g: z.unknown().optional(),
    sodium_100g: z.unknown().optional(),
    'energy-kcal_serving': z.unknown().optional(),
    fat_serving: z.unknown().optional(),
    'saturated-fat_serving': z.unknown().optional(),
    carbohydrates_serving: z.unknown().optional(),
    sugars_serving: z.unknown().optional(),
    fiber_serving: z.unknown().optional(),
    proteins_serving: z.unknown().optional(),
    salt_serving: z.unknown().optional(),
    sodium_serving: z.unknown().optional(),
  })
  .passthrough()
  .nullish()

const parseGrade = (value: unknown): NutriScoreGrade | null => {
  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase()
  if (normalized === 'a' || normalized === 'b' || normalized === 'c' || normalized === 'd' || normalized === 'e') {
    return normalized
  }
  return null
}

const parseNovaGroup = (value: unknown): NovaGroup | null => {
  const num = toNullableNumber(value)
  if (num === 1 || num === 2 || num === 3 || num === 4) return num
  return null
}

const splitTagsOrText = (tags: string[] | null | undefined, text: string): string[] => {
  if (tags && tags.length > 0) {
    return Array.from(
      new Set(
        tags
          .map((t) => t.replace(/^[a-z]{2}:/i, '').replace(/-/g, ' ').trim())
          .filter(Boolean)
          .map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
      ),
    )
  }
  if (text.trim()) {
    return Array.from(
      new Set(
        text
          .split(',')
          .map((s) => s.replace(/^[a-z]{2}:/i, '').trim())
          .filter(Boolean)
          .map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
      ),
    )
  }
  return []
}

export const ProductSchema = z
  .object({
    code: z.string().optional().default(''),
    product: z
      .object({
        product_name: z.string().nullish().transform((v) => v?.trim() || 'Unnamed product'),
        brands: z.string().nullish().transform((v) => v?.trim() || ''),
        quantity: z.string().nullish().transform((v) => v?.trim() || ''),
        serving_size: z.string().nullish().transform((v) => v?.trim() || ''),
        serving_quantity: z.unknown().optional(),
        image_front_url: z.string().url().nullish().catch(null),
        categories: z.string().nullish().transform((v) => v?.trim() || ''),
        ingredients_text: z.string().nullish().transform((v) => v?.trim() || ''),
        ingredients_text_en: z.string().nullish().transform((v) => v?.trim() || ''),
        nutriscore_grade: z.unknown().optional(),
        ecoscore_grade: z.unknown().optional(),
        nova_group: z.unknown().optional(),
        nutriments: NutrimentsSchema,
        additives_tags: z.array(z.string()).nullish().catch([]),
        ingredients_analysis_tags: z.array(z.string()).nullish().catch([]),
        allergens: z.string().nullish().transform((v) => v?.trim() || ''),
        allergens_tags: z.array(z.string()).nullish().catch([]),
        traces: z.string().nullish().transform((v) => v?.trim() || ''),
        traces_tags: z.array(z.string()).nullish().catch([]),
        countries: z.string().nullish().transform((v) => v?.trim() || ''),
        countries_tags: z.array(z.string()).nullish().catch([]),
        stores: z.string().nullish().transform((v) => v?.trim() || ''),
        labels: z.string().nullish().transform((v) => v?.trim() || ''),
        labels_tags: z.array(z.string()).nullish().catch([]),
        packaging: z.string().nullish().transform((v) => v?.trim() || ''),
        packaging_tags: z.array(z.string()).nullish().catch([]),
        packaging_text: z.string().nullish().transform((v) => v?.trim() || ''),
        emb_codes: z.string().nullish().transform((v) => v?.trim() || ''),
        manufacturing_places: z.string().nullish().transform((v) => v?.trim() || ''),
        link: z.string().url().nullish().catch(null),
      })
      .passthrough()
      .optional(),
    status: z.number().optional(),
  })
  .passthrough()

export type RawProductItem = NonNullable<z.infer<typeof ProductSchema>['product']>

export function extractScoringInput(item: RawProductItem): ScoringInput {
  const nutriments = item.nutriments ?? {}
  const additivesTags = (item.additives_tags ?? []).map((t) => t.toLowerCase())
  const analysisTags = (item.ingredients_analysis_tags ?? []).map((t) => t.toLowerCase())

  return {
    nutriscoreGrade: parseGrade(item.nutriscore_grade),
    novaGroup: parseNovaGroup(item.nova_group),
    nutriments: {
      energyKcal: toNullableNumber(nutriments['energy-kcal_100g']),
      sugarsG: toNullableNumber(nutriments.sugars_100g),
      saturatedFatG: toNullableNumber(nutriments['saturated-fat_100g']),
      saltG: toNullableNumber(nutriments.salt_100g),
      sodiumG: toNullableNumber(nutriments.sodium_100g),
      fiberG: toNullableNumber(nutriments.fiber_100g),
      proteinsG: toNullableNumber(nutriments.proteins_100g),
    },
    additivesTags,
    hasPalmOil: analysisTags.includes('en:palm-oil'),
    hasSweeteners: false,
    hasArtificialColors: false,
  }
}

export interface ProductNutriments {
  per100g: {
    energyKcal: number | null
    fatG: number | null
    saturatedFatG: number | null
    carbsG: number | null
    sugarsG: number | null
    fiberG: number | null
    proteinsG: number | null
    saltG: number | null
    sodiumG: number | null
  }
  perServing: {
    energyKcal: number | null
    fatG: number | null
    saturatedFatG: number | null
    carbsG: number | null
    sugarsG: number | null
    fiberG: number | null
    proteinsG: number | null
    saltG: number | null
    sodiumG: number | null
  }
}

export function extractProductNutriments(item: RawProductItem): ProductNutriments {
  const n = item.nutriments ?? {}
  return {
    per100g: {
      energyKcal: toNullableNumber(n['energy-kcal_100g']),
      fatG: toNullableNumber(n.fat_100g),
      saturatedFatG: toNullableNumber(n['saturated-fat_100g']),
      carbsG: toNullableNumber(n.carbohydrates_100g),
      sugarsG: toNullableNumber(n.sugars_100g),
      fiberG: toNullableNumber(n.fiber_100g),
      proteinsG: toNullableNumber(n.proteins_100g),
      saltG: toNullableNumber(n.salt_100g),
      sodiumG: toNullableNumber(n.sodium_100g),
    },
    perServing: {
      energyKcal: toNullableNumber(n['energy-kcal_serving']),
      fatG: toNullableNumber(n.fat_serving),
      saturatedFatG: toNullableNumber(n['saturated-fat_serving']),
      carbsG: toNullableNumber(n.carbohydrates_serving),
      sugarsG: toNullableNumber(n.sugars_serving),
      fiberG: toNullableNumber(n.fiber_serving),
      proteinsG: toNullableNumber(n.proteins_serving),
      saltG: toNullableNumber(n.salt_serving),
      sodiumG: toNullableNumber(n.sodium_serving),
    },
  }
}

export function extractVegStatus(item: RawProductItem): 'veg' | 'vegan' | 'non-veg' | null {
  const analysis = (item.ingredients_analysis_tags ?? []).map((t) => t.toLowerCase())
  const labels = (item.labels_tags ?? []).map((t) => t.toLowerCase())

  if (analysis.includes('en:non-vegetarian')) return 'non-veg'
  if (analysis.includes('en:vegan') || labels.includes('en:vegan')) return 'vegan'
  if (analysis.includes('en:vegetarian') || labels.includes('en:vegetarian')) return 'veg'
  return null
}

export function extractFssaiLicense(item: RawProductItem): string | null {
  const sources = [
    item.emb_codes,
    item.manufacturing_places,
    item.labels,
    item.ingredients_text,
    item.ingredients_text_en,
  ]
    .filter(Boolean)
    .join(' ')

  const explicit = sources.match(/fssai[^0-9]{0,20}(\d{14})/i)
  if (explicit) return explicit[1]

  const embMatch = (item.emb_codes || '').match(/\b(\d{14})\b/)
  return embMatch ? embMatch[1] : null
}

export function extractBrandDetails(item: RawProductItem) {
  return {
    countries: splitTagsOrText(item.countries_tags, item.countries),
    stores: item.stores ? item.stores.split(',').map((s) => s.trim()).filter(Boolean) : [],
    labels: splitTagsOrText(item.labels_tags, item.labels),
    packaging: splitTagsOrText(item.packaging_tags, item.packaging),
    packagingText: item.packaging_text,
    ecoScoreGrade: parseGrade(item.ecoscore_grade),
    nutriScoreGrade: parseGrade(item.nutriscore_grade),
    vegStatus: extractVegStatus(item),
    fssaiLicense: extractFssaiLicense(item),
    website: item.link ?? null,
    servingSize: item.serving_size,
    servingQuantity: toNullableNumber(item.serving_quantity),
    nutriments: extractProductNutriments(item),
  }
}

export type BrandProductSummary = {
  barcode: string
  name: string
  brand: string
  image: string | null
  nutriScoreGrade: NutriScoreGrade | null
}

export type Product = {
  barcode: string
  name: string
  brand: string
  quantity: string
  image: string | null
  categories: string[]
  ingredientsText: string
  additivesTags: string[]
  allergensTags: string[]
  allergensText: string
  tracesTags: string[]
  tracesText: string
  healthVerdict?: ScoringOutput
  servingSize?: string
  servingQuantity?: number | null
  nutriments?: ProductNutriments
  nutriScoreGrade?: NutriScoreGrade | null
  ecoScoreGrade?: NutriScoreGrade | null
  countries?: string[]
  stores?: string[]
  labels?: string[]
  packaging?: string[]
  packagingText?: string
  vegStatus?: 'veg' | 'vegan' | 'non-veg' | null
  fssaiLicense?: string | null
  website?: string | null
}

export type LookupResult = { kind: 'found'; product: Product } | { kind: 'not-found' }
