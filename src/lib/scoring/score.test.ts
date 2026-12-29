import { describe, expect, it } from 'vitest'
import { SCORING_CONFIG } from './config'
import { calculateHealthVerdict } from './score'
import type { ScoringInput } from './types'

const baseInput: ScoringInput = {
  nutriscoreGrade: null,
  novaGroup: null,
  nutriments: {
    energyKcal: null,
    sugarsG: null,
    saturatedFatG: null,
    saltG: null,
    sodiumG: null,
    fiberG: null,
    proteinsG: null,
  },
  additivesTags: [],
  hasSweeteners: false,
  hasPalmOil: false,
  hasArtificialColors: false,
}

describe('calculateHealthVerdict', () => {
  const sampleProducts: Array<{ name: string; input: ScoringInput; expectedVerdict: string; expectedConfidence?: string }> = [
    {
      name: '1. Plain Rolled Oats',
      expectedVerdict: 'Good Choice',
      expectedConfidence: 'High',
      input: {
        ...baseInput,
        nutriscoreGrade: 'a',
        novaGroup: 1,
        nutriments: { energyKcal: 370, sugarsG: 1.1, saturatedFatG: 1.2, saltG: 0.02, sodiumG: null, fiberG: 10, proteinsG: 13 },
      },
    },
    {
      name: '2. Plain Greek Yogurt',
      expectedVerdict: 'Good Choice',
      input: {
        ...baseInput,
        nutriscoreGrade: 'a',
        novaGroup: 1,
        nutriments: { energyKcal: 60, sugarsG: 3.5, saturatedFatG: 0.2, saltG: 0.1, sodiumG: null, fiberG: 0, proteinsG: 10 },
      },
    },
    {
      name: '3. Brown Basmati Rice',
      expectedVerdict: 'Good Choice',
      input: {
        ...baseInput,
        nutriscoreGrade: 'a',
        novaGroup: 1,
        nutriments: { energyKcal: 350, sugarsG: 0.5, saturatedFatG: 0.6, saltG: 0.01, sodiumG: null, fiberG: 3.5, proteinsG: 8 },
      },
    },
    {
      name: '4. Unsweetened Almond Milk',
      expectedVerdict: 'Good Choice',
      input: {
        ...baseInput,
        nutriscoreGrade: 'a',
        novaGroup: 1,
        nutriments: { energyKcal: 15, sugarsG: 0.1, saturatedFatG: 0.1, saltG: 0.12, sodiumG: null, fiberG: 0.5, proteinsG: 0.5 },
      },
    },
    {
      name: '5. Chickpeas in Water',
      expectedVerdict: 'Good Choice',
      input: {
        ...baseInput,
        nutriscoreGrade: 'a',
        novaGroup: 1,
        nutriments: { energyKcal: 120, sugarsG: 0.8, saturatedFatG: 0.3, saltG: 0.25, sodiumG: null, fiberG: 6.5, proteinsG: 7.2 },
      },
    },
    {
      name: '6. Whole Wheat Bread',
      expectedVerdict: 'Good Choice',
      input: {
        ...baseInput,
        nutriscoreGrade: 'b',
        novaGroup: 3,
        nutriments: { energyKcal: 245, sugarsG: 3.2, saturatedFatG: 0.6, saltG: 1.0, sodiumG: null, fiberG: 6.2, proteinsG: 9.5 },
        additivesTags: ['en:e300'],
      },
    },
    {
      name: '7. Salted Roasted Almonds',
      expectedVerdict: 'Good Choice',
      input: {
        ...baseInput,
        nutriscoreGrade: 'b',
        novaGroup: 3,
        nutriments: { energyKcal: 590, sugarsG: 4.2, saturatedFatG: 4.1, saltG: 0.9, sodiumG: null, fiberG: 11, proteinsG: 21 },
      },
    },
    {
      name: '8. Flavored Granola Bar',
      expectedVerdict: 'Okay in Moderation',
      input: {
        ...baseInput,
        nutriscoreGrade: 'c',
        novaGroup: 4,
        nutriments: { energyKcal: 430, sugarsG: 18, saturatedFatG: 4.5, saltG: 0.4, sodiumG: null, fiberG: 5, proteinsG: 6 },
        additivesTags: ['en:e322', 'en:e471'],
      },
    },
    {
      name: '9. Canned Tomato Soup',
      expectedVerdict: 'Okay in Moderation',
      input: {
        ...baseInput,
        nutriscoreGrade: 'c',
        novaGroup: 3,
        nutriments: { energyKcal: 52, sugarsG: 4.8, saturatedFatG: 0.3, saltG: 0.85, sodiumG: null, fiberG: 1.2, proteinsG: 1.5 },
        additivesTags: ['en:e1422'],
      },
    },
    {
      name: '10. Fruit Flavored Yogurt',
      expectedVerdict: 'Okay in Moderation',
      input: {
        ...baseInput,
        nutriscoreGrade: 'c',
        novaGroup: 4,
        nutriments: { energyKcal: 95, sugarsG: 12.5, saturatedFatG: 1.4, saltG: 0.12, sodiumG: null, fiberG: 0, proteinsG: 4.2 },
        additivesTags: ['en:e1442'],
      },
    },
    {
      name: '11. Salted Pretzels',
      expectedVerdict: 'Okay in Moderation',
      input: {
        ...baseInput,
        nutriscoreGrade: 'c',
        novaGroup: 4,
        nutriments: { energyKcal: 380, sugarsG: 2.0, saturatedFatG: 0.4, saltG: 1.4, sodiumG: null, fiberG: 2.5, proteinsG: 8.5 },
      },
    },
    {
      name: '12. Chocolate Hazelnut Spread',
      expectedVerdict: 'Limit or Avoid',
      input: {
        ...baseInput,
        nutriscoreGrade: 'e',
        novaGroup: 4,
        nutriments: { energyKcal: 539, sugarsG: 56.3, saturatedFatG: 10.6, saltG: 0.107, sodiumG: null, fiberG: 3.4, proteinsG: 6.3 },
        additivesTags: ['en:e322'],
        hasPalmOil: true,
      },
    },
    {
      name: '13. Sweetened Energy Drink',
      expectedVerdict: 'Limit or Avoid',
      input: {
        ...baseInput,
        nutriscoreGrade: 'e',
        novaGroup: 4,
        nutriments: { energyKcal: 45, sugarsG: 11, saturatedFatG: 0, saltG: 0.2, sodiumG: null, fiberG: 0, proteinsG: 0 },
        additivesTags: ['en:e150d', 'en:e330', 'en:e950', 'en:e951'],
        hasSweeteners: true,
      },
    },
    {
      name: '14. Bright Candy with Artificial Colors',
      expectedVerdict: 'Limit or Avoid',
      input: {
        ...baseInput,
        nutriscoreGrade: 'e',
        novaGroup: 4,
        nutriments: { energyKcal: 360, sugarsG: 72, saturatedFatG: 0.5, saltG: 0.1, sodiumG: null, fiberG: 0, proteinsG: 0 },
        additivesTags: ['en:e102', 'en:e129', 'en:e330', 'en:e903'],
        hasArtificialColors: true,
      },
    },
    {
      name: '15. Processed Bacon with Nitrites',
      expectedVerdict: 'Limit or Avoid',
      input: {
        ...baseInput,
        nutriscoreGrade: 'e',
        novaGroup: 4,
        nutriments: { energyKcal: 320, sugarsG: 1, saturatedFatG: 11, saltG: 2.8, sodiumG: null, fiberG: 0, proteinsG: 15 },
        additivesTags: ['en:e250', 'en:e301', 'en:e451', 'en:e621'],
      },
    },
    {
      name: '16. Product with Missing Nutrition Data',
      expectedVerdict: 'Okay in Moderation',
      expectedConfidence: 'Low',
      input: {
        ...baseInput,
      },
    },
  ]

  it.each(sampleProducts)('$name -> $expectedVerdict', ({ input, expectedVerdict, expectedConfidence }) => {
    const result = calculateHealthVerdict(input)
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
    expect(result.verdict).toBe(expectedVerdict)
    if (expectedConfidence) {
      expect(result.confidence).toBe(expectedConfidence)
    }
  })

  it('derives salt from sodium when saltG is missing', () => {
    const result = calculateHealthVerdict({
      ...baseInput,
      nutriments: { ...baseInput.nutriments, sodiumG: 0.8 }, // 0.8 * 2.5 = 2.0g salt
    })
    expect(result.breakdown.some((b) => b.id === 'salt' && b.points < 0)).toBe(true)
  })

  it('changes verdict when thresholds in config are tuned without touching logic', () => {
    const strictConfig = {
      ...SCORING_CONFIG,
      verdictThresholds: {
        goodChoiceMin: 96,
        moderationMin: 70,
      },
    }
    const input = sampleProducts[5].input // Whole Wheat Bread
    const defaultResult = calculateHealthVerdict(input, SCORING_CONFIG)
    const strictResult = calculateHealthVerdict(input, strictConfig)

    expect(defaultResult.verdict).toBe('Good Choice')
    expect(strictResult.verdict).not.toBe('Good Choice')
  })
})
