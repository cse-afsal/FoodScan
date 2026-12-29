import { z } from 'zod'
import type { NovaGroup, NutriScoreGrade, ScoringInput, ScoringOutput } from '../lib/scoring/types'

const toNullableNumber = (value: unknown): number | null => {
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
    sugars_100g: z.unknown().optional(),
    'saturated-fat_100g': z.unknown().optional(),
    salt_100g: z.unknown().optional(),
    sodium_100g: z.unknown().optional(),
    fiber_100g: z.unknown().optional(),
    proteins_100g: z.unknown().optional(),
  })
  .passthrough()
  .nullish()

const parseNutriScore = (value: unknown): NutriScoreGrade | null => {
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

export const ProductSchema = z
  .object({
    code: z.string().optional().default(''),
    product: z
      .object({
        product_name: z.string().nullish().transform((v) => v?.trim() || 'Unnamed product'),
        brands: z.string().nullish().transform((v) => v?.trim() || ''),
        quantity: z.string().nullish().transform((v) => v?.trim() || ''),
        image_front_url: z.string().url().nullish().catch(null),
        categories: z.string().nullish().transform((v) => v?.trim() || ''),
        ingredients_text: z.string().nullish().transform((v) => v?.trim() || ''),
        ingredients_text_en: z.string().nullish().transform((v) => v?.trim() || ''),
        nutriscore_grade: z.unknown().optional(),
        nova_group: z.unknown().optional(),
        nutriments: NutrimentsSchema,
        additives_tags: z.array(z.string()).nullish().catch([]),
        ingredients_analysis_tags: z.array(z.string()).nullish().catch([]),
      })
      .passthrough()
      .optional(),
    status: z.number().optional(),
  })
  .passthrough()

export function extractScoringInput(item: NonNullable<z.infer<typeof ProductSchema>['product']>): ScoringInput {
  const nutriments = item.nutriments ?? {}
  const additivesTags = (item.additives_tags ?? []).map((t) => t.toLowerCase())
  const analysisTags = (item.ingredients_analysis_tags ?? []).map((t) => t.toLowerCase())

  return {
    nutriscoreGrade: parseNutriScore(item.nutriscore_grade),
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
    hasSweeteners: false, // enriched in service using SWEETENER_TAGS
    hasArtificialColors: false, // enriched in service using ARTIFICIAL_COLOR_TAGS
  }
}

export type Product = {
  barcode: string
  name: string
  brand: string
  quantity: string
  image: string | null
  categories: string[]
  ingredientsText: string
  healthVerdict?: ScoringOutput
}

export type LookupResult = { kind: 'found'; product: Product } | { kind: 'not-found' }
