import type { ProductNutriments } from '../../types/product'

export type DailyValueStandard = 'WHO' | 'FDA'

export interface ParsedServing {
  amount: number | null
  unit: 'g' | 'ml' | 'piece'
  label: string
}

export interface NutritionRow {
  key: string
  label: string
  unit: string
  per100g: number | null
  perServing: number | null
  dailyValuePct: number | null
  indent?: boolean
}

export interface NutritionTableData {
  hasAnyData: boolean
  serving: ParsedServing | null
  rows: NutritionRow[]
}

export const DAILY_VALUE_REFERENCES: Record<
  DailyValueStandard,
  {
    energyKcal: number
    fatG: number
    saturatedFatG: number
    carbsG: number
    sugarsG: number
    fiberG: number
    proteinsG: number
    saltG: number
  }
> = {
  WHO: {
    energyKcal: 2000,
    fatG: 65,
    saturatedFatG: 20,
    carbsG: 275,
    sugarsG: 50, // WHO <10% of 2000 kcal free sugars
    fiberG: 25,
    proteinsG: 50,
    saltG: 5, // WHO <5g salt/day
  },
  FDA: {
    energyKcal: 2000,
    fatG: 78,
    saturatedFatG: 20,
    carbsG: 275,
    sugarsG: 50, // FDA Added Sugars DV
    fiberG: 28,
    proteinsG: 50,
    saltG: 5.75, // FDA 2300mg sodium ≈ 5.75g salt
  },
}

export function parseServingSize(
  servingSize?: string,
  servingQuantity?: number | null,
): ParsedServing | null {
  const raw = (servingSize ?? '').trim()
  if (!raw && (servingQuantity === null || servingQuantity === undefined)) {
    return null
  }

  // Match weight/volume inside parentheses first, e.g. "1 piece (25 g)" or "2 biscuits (18.5g)"
  const parenMatch = raw.match(/\(\s*(\d+(?:[.,]\d+)?)\s*(g|ml)\s*\)/i)
  if (parenMatch) {
    const amount = Number(parenMatch[1].replace(',', '.'))
    const unit = parenMatch[2].toLowerCase() as 'g' | 'ml'
    return { amount: Number.isFinite(amount) ? amount : null, unit, label: raw }
  }

  // Match direct "30 g" or "250ml"
  const directMatch = raw.match(/(\d+(?:[.,]\d+)?)\s*(g|ml)\b/i)
  if (directMatch) {
    const amount = Number(directMatch[1].replace(',', '.'))
    const unit = directMatch[2].toLowerCase() as 'g' | 'ml'
    return { amount: Number.isFinite(amount) ? amount : null, unit, label: raw }
  }

  // Match piece-like unit without explicit grams (use servingQuantity if provided)
  if (raw) {
    const qty =
      servingQuantity !== null && servingQuantity !== undefined && Number.isFinite(servingQuantity)
        ? servingQuantity
        : null
    return {
      amount: qty,
      unit: 'piece',
      label: qty !== null ? `${raw} (${qty} g)` : raw,
    }
  }

  if (servingQuantity !== null && servingQuantity !== undefined && Number.isFinite(servingQuantity)) {
    return {
      amount: servingQuantity,
      unit: 'g',
      label: `${servingQuantity} g`,
    }
  }

  return null
}

const round1 = (val: number) => Math.round(val * 10) / 10

function computePerServing(
  per100: number | null,
  explicitServing: number | null,
  servingAmount: number | null,
): number | null {
  if (explicitServing !== null) return round1(explicitServing)
  if (per100 !== null && servingAmount !== null && servingAmount > 0) {
    return round1((per100 * servingAmount) / 100)
  }
  return null
}

export function buildNutritionTable(
  nutriments: ProductNutriments | undefined,
  servingSize: string | undefined,
  servingQuantity: number | null | undefined,
  standard: DailyValueStandard = 'WHO',
): NutritionTableData {
  if (!nutriments) {
    return { hasAnyData: false, serving: null, rows: [] }
  }

  const serving = parseServingSize(servingSize, servingQuantity)
  const servingAmount = serving?.amount ?? null
  const ref = DAILY_VALUE_REFERENCES[standard]

  const p100 = nutriments.per100g
  const pSrv = nutriments.perServing

  const resolvedSalt100 =
    p100.saltG !== null ? p100.saltG : p100.sodiumG !== null ? round1(p100.sodiumG * 2.5) : null
  const resolvedSaltSrv =
    pSrv.saltG !== null ? pSrv.saltG : pSrv.sodiumG !== null ? round1(pSrv.sodiumG * 2.5) : null

  const defs: Array<{
    key: string
    label: string
    unit: string
    v100: number | null
    vSrv: number | null
    dvRef: number
    indent?: boolean
  }> = [
    { key: 'energy', label: 'Energy', unit: 'kcal', v100: p100.energyKcal, vSrv: pSrv.energyKcal, dvRef: ref.energyKcal },
    { key: 'fat', label: 'Total Fat', unit: 'g', v100: p100.fatG, vSrv: pSrv.fatG, dvRef: ref.fatG },
    { key: 'satFat', label: 'Saturated Fat', unit: 'g', v100: p100.saturatedFatG, vSrv: pSrv.saturatedFatG, dvRef: ref.saturatedFatG, indent: true },
    { key: 'carbs', label: 'Carbohydrates', unit: 'g', v100: p100.carbsG, vSrv: pSrv.carbsG, dvRef: ref.carbsG },
    { key: 'sugars', label: 'Sugars', unit: 'g', v100: p100.sugarsG, vSrv: pSrv.sugarsG, dvRef: ref.sugarsG, indent: true },
    { key: 'fiber', label: 'Fiber', unit: 'g', v100: p100.fiberG, vSrv: pSrv.fiberG, dvRef: ref.fiberG },
    { key: 'protein', label: 'Protein', unit: 'g', v100: p100.proteinsG, vSrv: pSrv.proteinsG, dvRef: ref.proteinsG },
    { key: 'salt', label: 'Salt', unit: 'g', v100: resolvedSalt100, vSrv: resolvedSaltSrv, dvRef: ref.saltG },
  ]

  const hasAnyData = defs.some((d) => d.v100 !== null || d.vSrv !== null)
  if (!hasAnyData) {
    return { hasAnyData: false, serving, rows: [] }
  }

  const rows: NutritionRow[] = defs.map((d) => {
    const per100g = d.v100 !== null ? round1(d.v100) : null
    const perServing = computePerServing(d.v100, d.vSrv, servingAmount)
    const dvBase = perServing ?? per100g
    const dailyValuePct = dvBase !== null ? Math.round((dvBase / d.dvRef) * 100) : null

    return {
      key: d.key,
      label: d.label,
      unit: d.unit,
      per100g,
      perServing,
      dailyValuePct,
      indent: d.indent,
    }
  })

  return { hasAnyData: true, serving, rows }
}
