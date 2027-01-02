import { describe, expect, it } from 'vitest'
import type { MealLogEntry } from '../../types/tracking'
import {
  buildWeeklySeries,
  calculateDailyTotals,
  DEFAULT_TARGETS,
  getGentleGuidance,
} from './tracking'

const makeEntry = (overrides: Partial<MealLogEntry> = {}): MealLogEntry => ({
  id: '1',
  dateKey: '2027-01-02',
  mealType: 'snack',
  barcode: '5000159484695',
  productName: 'Granola Bar',
  brand: 'Oats Co',
  servings: 1,
  servingLabel: '30 g',
  perServingNutrients: {
    calories: 150,
    sugar: 8,
    sodium: 120,
    saturatedFat: 2.5,
    protein: 4,
  },
  loggedAt: 1000,
  ...overrides,
})

describe('daily tracking calculations', () => {
  it('computes totals accurately across serving changes', () => {
    const entries: MealLogEntry[] = [
      makeEntry({ id: '1', servings: 1.5 }), // 225 kcal, 12g sugar, 180mg sodium, 3.75g satFat, 6g protein
      makeEntry({ id: '2', servings: 2, mealType: 'breakfast' }), // 300 kcal, 16g sugar, 240mg sodium, 5g satFat, 8g protein
      makeEntry({ id: '3', dateKey: '2027-01-01', servings: 5 }), // previous day, should not count
    ]

    const totals = calculateDailyTotals(entries, '2027-01-02')
    expect(totals).toEqual({
      calories: 525,
      sugar: 28,
      sodium: 420,
      saturatedFat: 8.8,
      protein: 14,
    })
  })

  it('builds a 7-day week chart with zero bars for empty days and accurate average', () => {
    const endDate = new Date(2027, 0, 2) // 2027-01-02
    const entries: MealLogEntry[] = [
      makeEntry({ id: '1', dateKey: '2027-01-02', servings: 2 }), // 300 kcal
      makeEntry({ id: '2', dateKey: '2026-12-30', servings: 4 }), // 600 kcal -> total 900 / 7 = 129
    ]

    const series = buildWeeklySeries(entries, 'calories', endDate)
    expect(series.days).toHaveLength(7)
    expect(series.days[0].dateKey).toBe('2026-12-27')
    expect(series.days[0].value).toBe(0) // empty day has 0, not missing
    expect(series.days[3].value).toBe(600)
    expect(series.days[6].label).toBe('Today')
    expect(series.days[6].value).toBe(300)
    expect(series.average).toBe(129)
  })

  it('provides neutral gentle guidance when a target is reached', () => {
    const totals = {
      calories: 1400,
      sugar: 52,
      sodium: 900,
      saturatedFat: 10,
      protein: 45,
    }
    const guidance = getGentleGuidance(totals, DEFAULT_TARGETS.WHO)
    expect(guidance).toHaveLength(1)
    expect(guidance[0].metric).toBe('sugar')
    expect(guidance[0].message).toBe("You've reached your sugar target for today.")
  })
})
