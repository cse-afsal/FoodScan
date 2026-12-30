export interface AllergenResult {
  allergens: string[]
  traces: string[]
  detectedFromIngredients: boolean
}

const ALLERGEN_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'Milk / Dairy', pattern: /\b(milk|whey|casein|lactose|cream|butter|cheese|yogurt)\b/i },
  { label: 'Soy', pattern: /\b(soy|soya|soybean|soy lecithin)\b/i },
  { label: 'Wheat / Gluten', pattern: /\b(wheat|gluten|barley|rye|spelt|semolina)\b/i },
  { label: 'Peanuts', pattern: /\b(peanut|peanuts|groundnut)\b/i },
  { label: 'Tree Nuts', pattern: /\b(almond|hazelnut|walnut|cashew|pecan|pistachio|macadamia|brazil nut)\b/i },
  { label: 'Eggs', pattern: /\b(egg|eggs|albumen|egg white|egg yolk)\b/i },
  { label: 'Fish', pattern: /\b(fish|cod|salmon|tuna|anchovy)\b/i },
  { label: 'Shellfish', pattern: /\b(shrimp|prawn|crab|lobster|crustacean|mollusc)\b/i },
  { label: 'Sesame', pattern: /\b(sesame|tahini)\b/i },
  { label: 'Mustard', pattern: /\b(mustard)\b/i },
  { label: 'Celery', pattern: /\b(celery|celeriac)\b/i },
  { label: 'Sulfites', pattern: /\b(sulfite|sulphite|sulfur dioxide|e220)\b/i },
]

function formatTagList(tags: string[], fallbackText: string): string[] {
  if (tags.length > 0) {
    const cleaned = tags
      .map((tag) => tag.replace(/^[a-z]{2}:/i, '').replace(/-/g, ' ').trim())
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    return Array.from(new Set(cleaned))
  }

  if (fallbackText.trim()) {
    const cleaned = fallbackText
      .split(',')
      .map((s) => s.replace(/^[a-z]{2}:/i, '').trim())
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    return Array.from(new Set(cleaned))
  }

  return []
}

export function extractAllergens(input: {
  allergensTags: string[]
  allergensText: string
  tracesTags: string[]
  tracesText: string
  ingredientsText: string
}): AllergenResult {
  const officialAllergens = formatTagList(input.allergensTags, input.allergensText)
  const traces = formatTagList(input.tracesTags, input.tracesText)

  if (officialAllergens.length > 0) {
    return {
      allergens: officialAllergens,
      traces,
      detectedFromIngredients: false,
    }
  }

  if (input.ingredientsText.trim()) {
    const detected = ALLERGEN_PATTERNS.filter(({ pattern }) =>
      pattern.test(input.ingredientsText),
    ).map(({ label }) => label)

    if (detected.length > 0) {
      return {
        allergens: detected,
        traces,
        detectedFromIngredients: true,
      }
    }
  }

  return {
    allergens: [],
    traces,
    detectedFromIngredients: false,
  }
}
