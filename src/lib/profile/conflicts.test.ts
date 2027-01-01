import { describe, expect, it } from 'vitest'
import { DEFAULT_PROFILE, type UserProfile } from '../../types/profile'
import type { Product } from '../../types/product'
import { evaluateProfileConflicts } from './conflicts'

const baseProduct: Product = {
  barcode: '5000159484695',
  name: 'Test Snack',
  brand: 'Brand',
  quantity: '100 g',
  image: null,
  categories: [],
  ingredientsText: 'Wheat flour, sugar, palm oil',
  additivesTags: [],
  allergensTags: [],
  allergensText: '',
  tracesTags: [],
  tracesText: '',
}

describe('evaluateProfileConflicts', () => {
  it('flags milk powder for a vegan profile', () => {
    const profile: UserProfile = { ...DEFAULT_PROFILE, diet: 'vegan' }
    const product: Product = {
      ...baseProduct,
      ingredientsText: 'Sugar, cocoa butter, skimmed milk powder, soy lecithin',
    }
    const result = evaluateProfileConflicts(product, profile)
    expect(result.conflicts.some((c) => c.id === 'diet-vegan-dairy')).toBe(true)
  })

  it('flags onion and garlic for a Jain profile', () => {
    const profile: UserProfile = { ...DEFAULT_PROFILE, diet: 'jain' }
    const product: Product = {
      ...baseProduct,
      ingredientsText: 'Tomato puree, onion powder, garlic, salt, spices',
    }
    const result = evaluateProfileConflicts(product, profile)
    expect(result.conflicts.some((c) => c.id === 'diet-jain-root')).toBe(true)
  })

  it('adds a personalized verdict note for diabetes-friendly profile on high sugar', () => {
    const profile: UserProfile = {
      ...DEFAULT_PROFILE,
      healthFocus: ['diabetes_friendly'],
    }
    const product: Product = {
      ...baseProduct,
      nutriments: {
        per100g: {
          energyKcal: 400,
          fatG: 10,
          saturatedFatG: 3,
          carbsG: 70,
          sugarsG: 28,
          fiberG: 2,
          proteinsG: 5,
          saltG: 0.2,
          sodiumG: 0.08,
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
      },
    }
    const result = evaluateProfileConflicts(product, profile)
    expect(result.conflicts.some((c) => c.id === 'health-sugar')).toBe(true)
    expect(result.personalizedNote).toContain('Higher sugar')
  })

  it('flags custom avoided ingredients', () => {
    const profile: UserProfile = {
      ...DEFAULT_PROFILE,
      customAvoid: ['Palm oil'],
    }
    const result = evaluateProfileConflicts(baseProduct, profile)
    expect(result.conflicts.some((c) => c.category === 'custom')).toBe(true)
  })
})
