import { describe, expect, it } from 'vitest'
import { lookupAdditive } from './additives'
import { extractAllergens } from './allergens'
import { analyzeIngredients, parseIngredientsText } from './parser'

describe('parseIngredientsText', () => {
  it('handles nested parentheses and normalizes whitespace and case', () => {
    const raw =
      '  enriched   flour (wheat, malted barley) , chocolate (sugar, cocoa mass, emulsifier (soy lecithin)),  salt. '
    const parsed = parseIngredientsText(raw)
    expect(parsed).toEqual([
      'Enriched flour (wheat, malted barley)',
      'Chocolate (sugar, cocoa mass, emulsifier (soy lecithin))',
      'Salt',
    ])
  })

  it('handles 30+ item ingredient lists cleanly', () => {
    const thirtyFiveItems = Array.from({ length: 35 }, (_, i) => `ingredient ${i + 1}`).join(', ')
    const parsed = parseIngredientsText(thirtyFiveItems)
    expect(parsed).toHaveLength(35)
    expect(parsed[0]).toBe('Ingredient 1')
    expect(parsed[34]).toBe('Ingredient 35')
  })
})

describe('analyzeIngredients & additive knowledge base', () => {
  it('tags additives, sweeteners, colors, preservatives, emulsifiers, palm oil, added sugars, and hidden sugars', () => {
    const raw =
      'Sugar, glucose syrup, palm oil, aspartame (E951), tartrazine (E102), potassium sorbate (E202), soy lecithin (E322), water'
    const analysis = analyzeIngredients(raw, ['en:e951', 'en:e102'])

    expect(analysis.categoryCounts.added_sugar).toBeGreaterThanOrEqual(1)
    expect(analysis.categoryCounts.hidden_sugar).toBeGreaterThanOrEqual(1)
    expect(analysis.categoryCounts.palm_oil).toBeGreaterThanOrEqual(1)
    expect(analysis.categoryCounts.sweetener).toBeGreaterThanOrEqual(1)
    expect(analysis.categoryCounts.color).toBeGreaterThanOrEqual(1)
    expect(analysis.categoryCounts.preservative).toBeGreaterThanOrEqual(1)
    expect(analysis.categoryCounts.emulsifier).toBeGreaterThanOrEqual(1)
    expect(analysis.categoryCounts.additive).toBeGreaterThanOrEqual(4)

    expect(analysis.additives.length).toBeGreaterThanOrEqual(4)
    for (const additive of analysis.additives) {
      expect(additive.source.length).toBeGreaterThan(0)
      expect(additive.regulatoryNote.length).toBeGreaterThan(0)
    }
  })

  it('marks unknown E-numbers as uncertain with a source note', () => {
    const unknown = lookupAdditive('en:e9999')
    expect(unknown.uncertain).toBe(true)
    expect(unknown.source.length).toBeGreaterThan(0)
  })
})

describe('extractAllergens', () => {
  it('uses official allergens and traces when present', () => {
    const result = extractAllergens({
      allergensTags: ['en:milk', 'en:nuts'],
      allergensText: '',
      tracesTags: ['en:soybeans'],
      tracesText: '',
      ingredientsText: 'Sugar, palm oil, hazelnuts, skimmed milk powder',
    })
    expect(result.detectedFromIngredients).toBe(false)
    expect(result.allergens).toEqual(['Milk', 'Nuts'])
    expect(result.traces).toEqual(['Soybeans'])
  })

  it('detects allergens from ingredients when official allergens field is empty', () => {
    const result = extractAllergens({
      allergensTags: [],
      allergensText: '',
      tracesTags: [],
      tracesText: '',
      ingredientsText: 'Wheat flour, butter, soy lecithin, roasted peanuts',
    })
    expect(result.detectedFromIngredients).toBe(true)
    expect(result.allergens).toEqual(expect.arrayContaining(['Wheat / Gluten', 'Milk / Dairy', 'Soy', 'Peanuts']))
  })
})
