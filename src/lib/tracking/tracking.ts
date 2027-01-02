import { buildNutritionTable, type DailyValueStandard } from '../nutrition/nutrition'
import type { Product } from '../../types/product'
import type {
  DailyTargets,
  GuidanceItem,
  MealLogEntry,
  NutrientMetric,
  TrackedNutrients,
} from '../../types/tracking'

export const DEFAULT_TARGETS: Record<DailyValueStandard, DailyTargets> = {
  WHO: {
    calories: 2000,
    sugar: 50,
    sodium: 2000,
    saturatedFat: 20,
    protein: 50,
  },
  FDA: {
    calories: 2000,
    sugar: 50,
    sodium: 2300,
    saturatedFat: 20,
    protein: 50,
  },
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const round1 = (n: number) => Math.round(n * 10) / 10

export function extractPerServingNutrients(product: Product): {
  nutrients: TrackedNutrients
  servingLabel: string
} {
  const table = buildNutritionTable(
    product.nutriments,
    product.servingSize,
    product.servingQuantity,
    'WHO',
  )

  const pick = (key: string): number => {
    const row = table.rows.find((r) => r.key === key)
    if (!row) return 0
    return row.perServing ?? row.per100g ?? 0
  }

  // Sodium in mg: prefer explicit sodium_serving / sodium_100g, otherwise salt * 400mg
  const pSrv = product.nutriments?.perServing
  const p100 = product.nutriments?.per100g
  let sodiumMg = 0
  if (pSrv?.sodiumG !== null && pSrv?.sodiumG !== undefined) {
    sodiumMg = Math.round(pSrv.sodiumG * 1000)
  } else {
    const saltG = pick('salt')
    if (saltG > 0) {
      sodiumMg = Math.round(saltG * 400)
    } else if (p100?.sodiumG !== null && p100?.sodiumG !== undefined) {
      sodiumMg = Math.round(p100.sodiumG * 1000)
    }
  }

  return {
    nutrients: {
      calories: Math.round(pick('energy')),
      sugar: round1(pick('sugars')),
      sodium: sodiumMg,
      saturatedFat: round1(pick('satFat')),
      protein: round1(pick('protein')),
    },
    servingLabel: table.serving?.label || '100 g',
  }
}

export function calculateDailyTotals(
  entries: MealLogEntry[],
  dateKey: string,
): TrackedNutrients {
  const totals: TrackedNutrients = {
    calories: 0,
    sugar: 0,
    sodium: 0,
    saturatedFat: 0,
    protein: 0,
  }

  for (const entry of entries) {
    if (entry.dateKey !== dateKey) continue
    const mult = Number.isFinite(entry.servings) && entry.servings > 0 ? entry.servings : 0
    totals.calories += entry.perServingNutrients.calories * mult
    totals.sugar += entry.perServingNutrients.sugar * mult
    totals.sodium += entry.perServingNutrients.sodium * mult
    totals.saturatedFat += entry.perServingNutrients.saturatedFat * mult
    totals.protein += entry.perServingNutrients.protein * mult
  }

  return {
    calories: Math.round(totals.calories),
    sugar: round1(totals.sugar),
    sodium: Math.round(totals.sodium),
    saturatedFat: round1(totals.saturatedFat),
    protein: round1(totals.protein),
  }
}

export function getGentleGuidance(
  totals: TrackedNutrients,
  targets: DailyTargets,
): GuidanceItem[] {
  const items: GuidanceItem[] = []

  if (targets.sugar > 0 && totals.sugar >= targets.sugar) {
    items.push({
      metric: 'sugar',
      message: "You've reached your sugar target for today.",
      suggestion: 'Try water, unsweetened tea, or a savory snack like nuts for your next break.',
    })
  }
  if (targets.sodium > 0 && totals.sodium >= targets.sodium) {
    items.push({
      metric: 'sodium',
      message: "You've reached your sodium target for today.",
      suggestion: 'Fresh fruit, plain yogurt, or herbs/lemon instead of salt can balance your next meal.',
    })
  }
  if (targets.saturatedFat > 0 && totals.saturatedFat >= targets.saturatedFat) {
    items.push({
      metric: 'saturatedFat',
      message: "You've reached your saturated fat target for today.",
      suggestion: 'Lean proteins, beans, or olive-oil-based foods are gentle options for later.',
    })
  }
  if (targets.calories > 0 && totals.calories >= targets.calories) {
    items.push({
      metric: 'calories',
      message: "You've reached your calorie target for today.",
      suggestion: 'Lighter, fiber-rich foods like vegetables or broth-based soups can help keep you satisfied.',
    })
  }

  return items
}

export interface WeekDayPoint {
  dateKey: string
  label: string
  value: number
}

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function buildWeeklySeries(
  entries: MealLogEntry[],
  metric: NutrientMetric,
  endDate: Date = new Date(),
): { days: WeekDayPoint[]; average: number } {
  const days: WeekDayPoint[] = []
  let sum = 0

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(endDate)
    d.setDate(endDate.getDate() - offset)
    const dateKey = getLocalDateKey(d)
    const totals = calculateDailyTotals(entries, dateKey)
    const value = totals[metric]
    sum += value
    days.push({
      dateKey,
      label: offset === 0 ? 'Today' : SHORT_DAYS[d.getDay()],
      value,
    })
  }

  return {
    days,
    average: metric === 'calories' || metric === 'sodium' ? Math.round(sum / 7) : round1(sum / 7),
  }
}
