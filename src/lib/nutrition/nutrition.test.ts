import { describe, expect, it } from 'vitest'
import { buildNutritionTable, parseServingSize } from './nutrition'

const sampleNutriments = {
  per100g: {
    energyKcal: 500,
    fatG: 24,
    saturatedFatG: 10,
    carbsG: 60,
    sugarsG: 40,
    fiberG: 4,
    proteinsG: 8,
    saltG: 0.5,
    sodiumG: 0.2,
  },
  perServing: {
    energyKcal: null,
    fatG: null,
    saturatedFatG: null,
    carbsG: null,
    sugarsG: null,
    fiberG: null,
    proteinsG: null,
    saltG: null,
    sodiumG: null,
  },
}

describe('parseServingSize & buildNutritionTable', () => {
  it('1. converts gram serving sizes (e.g. "30 g")', () => {
    const table = buildNutritionTable(sampleNutriments, '30 g', null, 'WHO')
    expect(table.serving).toEqual({ amount: 30, unit: 'g', label: '30 g' })
    const energy = table.rows.find((r) => r.key === 'energy')
    const sugars = table.rows.find((r) => r.key === 'sugars')
    expect(energy?.perServing).toBe(150) // 500 * 0.3
    expect(sugars?.perServing).toBe(12) // 40 * 0.3
  })

  it('2. converts milliliter serving sizes (e.g. "250ml")', () => {
    const table = buildNutritionTable(sampleNutriments, '250ml', null, 'WHO')
    expect(table.serving).toEqual({ amount: 250, unit: 'ml', label: '250ml' })
    const energy = table.rows.find((r) => r.key === 'energy')
    expect(energy?.perServing).toBe(1250) // 500 * 2.5
  })

  it('3. converts piece serving sizes with parenthetical grams (e.g. "1 piece (25 g)")', () => {
    const table = buildNutritionTable(sampleNutriments, '1 piece (25 g)', null, 'WHO')
    expect(table.serving).toEqual({ amount: 25, unit: 'g', label: '1 piece (25 g)' })
    const fat = table.rows.find((r) => r.key === 'fat')
    expect(fat?.perServing).toBe(6) // 24 * 0.25
  })

  it('4. converts multi-piece serving sizes with decimals (e.g. "2 biscuits (18.5g)")', () => {
    const table = buildNutritionTable(sampleNutriments, '2 biscuits (18.5g)', null, 'WHO')
    expect(table.serving).toEqual({ amount: 18.5, unit: 'g', label: '2 biscuits (18.5g)' })
    const energy = table.rows.find((r) => r.key === 'energy')
    expect(energy?.perServing).toBe(92.5) // 500 * 0.185
  })

  it('5. converts piece serving sizes using serving_quantity fallback (e.g. "1 piece" + 20)', () => {
    const parsed = parseServingSize('1 piece', 20)
    expect(parsed).toEqual({ amount: 20, unit: 'piece', label: '1 piece (20 g)' })
    const table = buildNutritionTable(sampleNutriments, '1 piece', 20, 'WHO')
    const energy = table.rows.find((r) => r.key === 'energy')
    expect(energy?.perServing).toBe(100) // 500 * 0.2
  })

  it('returns clear empty state (hasAnyData = false) instead of zeros when nutrition is missing', () => {
    const emptyNutriments = {
      per100g: {
        energyKcal: null,
        fatG: null,
        saturatedFatG: null,
        carbsG: null,
        sugarsG: null,
        fiberG: null,
        proteinsG: null,
        saltG: null,
        sodiumG: null,
      },
      perServing: {
        energyKcal: null,
        fatG: null,
        saturatedFatG: null,
        carbsG: null,
        sugarsG: null,
        fiberG: null,
        proteinsG: null,
        saltG: null,
        sodiumG: null,
      },
    }
    const table = buildNutritionTable(emptyNutriments, '30 g', null, 'WHO')
    expect(table.hasAnyData).toBe(false)
    expect(table.rows).toEqual([])
  })

  it('computes different daily value percentages between WHO and FDA standards', () => {
    const who = buildNutritionTable(sampleNutriments, '100 g', null, 'WHO')
    const fda = buildNutritionTable(sampleNutriments, '100 g', null, 'FDA')
    const fatWho = who.rows.find((r) => r.key === 'fat')?.dailyValuePct
    const fatFda = fda.rows.find((r) => r.key === 'fat')?.dailyValuePct
    expect(fatWho).toBe(37) // 24 / 65
    expect(fatFda).toBe(31) // 24 / 78
  })
})
