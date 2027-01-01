import type { DailyValueStandard } from '../lib/nutrition/nutrition'

export type DietType =
  | 'none'
  | 'vegetarian'
  | 'vegan'
  | 'eggetarian'
  | 'jain'
  | 'halal'
  | 'kosher'

export type HealthFocus =
  | 'diabetes_friendly'
  | 'low_sodium'
  | 'heart_healthy'
  | 'gluten_free'
  | 'lactose_free'

export type AllergyType =
  | 'nut'
  | 'peanut'
  | 'dairy'
  | 'egg'
  | 'soy'
  | 'sesame'
  | 'shellfish'

export type UnitSystem = 'metric' | 'us'

export interface UserProfile {
  diet: DietType
  healthFocus: HealthFocus[]
  allergies: AllergyType[]
  customAvoid: string[]
  referenceStandard: DailyValueStandard
  units: UnitSystem
  onboardingDone: boolean
}

export const DEFAULT_PROFILE: UserProfile = {
  diet: 'none',
  healthFocus: [],
  allergies: [],
  customAvoid: [],
  referenceStandard: 'WHO',
  units: 'metric',
  onboardingDone: false,
}

export const KNOWN_AVOID_SUGGESTIONS = [
  'Palm oil',
  'Milk powder',
  'High fructose corn syrup',
  'Glucose syrup',
  'Maltodextrin',
  'Aspartame',
  'Sucralose',
  'MSG',
  'Tartrazine',
  'Sodium benzoate',
  'Soy lecithin',
  'Gluten',
  'Onion',
  'Garlic',
  'Gelatin',
  'Carrageenan',
]
