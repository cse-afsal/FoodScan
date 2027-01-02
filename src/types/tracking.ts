export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner'

export type NutrientMetric = 'calories' | 'sugar' | 'sodium' | 'saturatedFat' | 'protein'

export interface TrackedNutrients {
  calories: number
  sugar: number
  sodium: number // mg
  saturatedFat: number // g
  protein: number // g
}

export type DailyTargets = TrackedNutrients

export interface MealLogEntry {
  id: string
  dateKey: string // YYYY-MM-DD
  mealType: MealType
  barcode: string
  productName: string
  brand: string
  servings: number
  servingLabel: string
  perServingNutrients: TrackedNutrients
  loggedAt: number
}

export interface GuidanceItem {
  metric: NutrientMetric
  message: string
  suggestion: string
}
