import type { AllergyType, UserProfile } from '../../types/profile'
import type { Product } from '../../types/product'

export interface ProfileConflict {
  id: string
  category: 'diet' | 'health' | 'allergy' | 'custom'
  title: string
  reason: string
}

export interface ProfileEvaluation {
  conflicts: ProfileConflict[]
  personalizedNote: string | null
}

const DAIRY_RE = /\b(milk|milk\s*powder|skimmed\s*milk|whole\s*milk|whey|casein|lactose|cream|butter|cheese|yogurt|ghee)\b/i
const EGG_RE = /\b(egg|eggs|albumen|egg\s*white|egg\s*yolk|mayonnaise)\b/i
const MEAT_FISH_RE = /\b(beef|pork|chicken|turkey|lamb|mutton|meat|bacon|ham|gelatin|gelatine|lard|tallow|rennet|fish|salmon|tuna|anchovy|cod|shrimp|prawn|crab|lobster|carmine|e120)\b/i
const JAIN_ROOT_RE = /\b(onion|garlic|shallot|leek|chives|potato|potatoes|carrot|beet|beetroot|radish|turnip|ginger|sweet\s*potato|yam|root\s*vegetable)\b/i
const PORK_ALCOHOL_RE = /\b(pork|lard|bacon|ham|gelatin|gelatine|alcohol|ethanol|wine|beer|rum|brandy|carmine|e120)\b/i
const SHELLFISH_RE = /\b(shrimp|prawn|crab|lobster|crustacean|mollusc|shellfish|clam|mussel|oyster)\b/i
const GLUTEN_RE = /\b(wheat|gluten|barley|rye|spelt|semolina|malt|triticale)\b/i

const ALLERGY_RULES: Record<AllergyType, { label: string; pattern: RegExp }> = {
  nut: {
    label: 'Tree Nuts',
    pattern: /\b(nuts|tree\s*nuts|almond|hazelnut|walnut|cashew|pecan|pistachio|macadamia|brazil\s*nut)\b/i,
  },
  peanut: {
    label: 'Peanuts',
    pattern: /\b(peanut|peanuts|groundnut)\b/i,
  },
  dairy: {
    label: 'Dairy',
    pattern: DAIRY_RE,
  },
  egg: {
    label: 'Egg',
    pattern: EGG_RE,
  },
  soy: {
    label: 'Soy',
    pattern: /\b(soy|soya|soybean|soy\s*lecithin|edamame|tofu)\b/i,
  },
  sesame: {
    label: 'Sesame',
    pattern: /\b(sesame|tahini)\b/i,
  },
  shellfish: {
    label: 'Shellfish',
    pattern: SHELLFISH_RE,
  },
}

const findMatch = (text: string, pattern: RegExp): string | null => {
  const match = text.match(pattern)
  return match ? match[0] : null
}

export function evaluateProfileConflicts(
  product: Product,
  profile: UserProfile,
): ProfileEvaluation {
  const conflicts: ProfileConflict[] = []
  const notes: string[] = []

  const ingredients = product.ingredientsText || ''
  const allergensCombined = [
    product.allergensText,
    ...(product.allergensTags ?? []).map((t) => t.replace(/^[a-z]{2}:/i, '').replace(/-/g, ' ')),
  ]
    .filter(Boolean)
    .join(', ')
  const searchable = `${ingredients} ${allergensCombined} ${(product.labels ?? []).join(' ')}`

  // 1. Diet checks
  if (profile.diet === 'vegan') {
    const dairyHit = findMatch(searchable, DAIRY_RE)
    const eggHit = findMatch(searchable, EGG_RE)
    const meatHit = findMatch(searchable, MEAT_FISH_RE)
    const honeyHit = findMatch(ingredients, /\bhoney\b/i)

    if (dairyHit) {
      conflicts.push({
        id: 'diet-vegan-dairy',
        category: 'diet',
        title: `Contains ${dairyHit.toLowerCase()}`,
        reason: 'Conflicts with your Vegan profile (dairy ingredient).',
      })
    } else if (eggHit) {
      conflicts.push({
        id: 'diet-vegan-egg',
        category: 'diet',
        title: `Contains ${eggHit.toLowerCase()}`,
        reason: 'Conflicts with your Vegan profile (egg ingredient).',
      })
    } else if (meatHit) {
      conflicts.push({
        id: 'diet-vegan-animal',
        category: 'diet',
        title: `Contains ${meatHit.toLowerCase()}`,
        reason: 'Conflicts with your Vegan profile (animal-derived ingredient).',
      })
    } else if (honeyHit) {
      conflicts.push({
        id: 'diet-vegan-honey',
        category: 'diet',
        title: 'Contains honey',
        reason: 'Conflicts with your Vegan profile.',
      })
    } else if (product.vegStatus === 'non-veg') {
      conflicts.push({
        id: 'diet-vegan-nonveg',
        category: 'diet',
        title: 'Marked non-vegetarian',
        reason: 'Conflicts with your Vegan profile.',
      })
    }
  } else if (profile.diet === 'vegetarian') {
    const meatHit = findMatch(searchable, MEAT_FISH_RE)
    if (meatHit) {
      conflicts.push({
        id: 'diet-veg-meat',
        category: 'diet',
        title: `Contains ${meatHit.toLowerCase()}`,
        reason: 'Conflicts with your Vegetarian profile.',
      })
    } else if (product.vegStatus === 'non-veg') {
      conflicts.push({
        id: 'diet-veg-nonveg',
        category: 'diet',
        title: 'Marked non-vegetarian',
        reason: 'Conflicts with your Vegetarian profile.',
      })
    }
  } else if (profile.diet === 'eggetarian') {
    const meatHit = findMatch(searchable, MEAT_FISH_RE)
    if (meatHit) {
      conflicts.push({
        id: 'diet-egg-meat',
        category: 'diet',
        title: `Contains ${meatHit.toLowerCase()}`,
        reason: 'Conflicts with your Eggetarian profile (meat/fish/gelatin).',
      })
    }
  } else if (profile.diet === 'jain') {
    const meatHit = findMatch(searchable, MEAT_FISH_RE)
    const eggHit = findMatch(searchable, EGG_RE)
    const rootHit = findMatch(ingredients, JAIN_ROOT_RE)
    if (meatHit || eggHit) {
      conflicts.push({
        id: 'diet-jain-animal',
        category: 'diet',
        title: `Contains ${(meatHit || eggHit)!.toLowerCase()}`,
        reason: 'Conflicts with your Jain profile (animal/egg ingredient).',
      })
    }
    if (rootHit) {
      conflicts.push({
        id: 'diet-jain-root',
        category: 'diet',
        title: `Contains ${rootHit.toLowerCase()}`,
        reason: 'Conflicts with your Jain profile (onion, garlic, or root vegetable).',
      })
    }
  } else if (profile.diet === 'halal') {
    const hit = findMatch(searchable, PORK_ALCOHOL_RE)
    if (hit) {
      conflicts.push({
        id: 'diet-halal',
        category: 'diet',
        title: `Contains ${hit.toLowerCase()}`,
        reason: 'May conflict with your Halal preference.',
      })
    }
  } else if (profile.diet === 'kosher') {
    const porkOrShellfish = findMatch(searchable, /\b(pork|lard|bacon|ham)\b/i) || findMatch(searchable, SHELLFISH_RE)
    if (porkOrShellfish) {
      conflicts.push({
        id: 'diet-kosher',
        category: 'diet',
        title: `Contains ${porkOrShellfish.toLowerCase()}`,
        reason: 'Conflicts with your Kosher preference.',
      })
    }
  }

  // 2. Health focus checks
  const p100 = product.nutriments?.per100g
  if (profile.healthFocus.includes('gluten_free')) {
    const hit = findMatch(searchable, GLUTEN_RE)
    if (hit) {
      conflicts.push({
        id: 'health-gluten',
        category: 'health',
        title: `Contains ${hit.toLowerCase()}`,
        reason: 'Conflicts with your Gluten-Free preference.',
      })
    }
  }

  if (profile.healthFocus.includes('lactose_free')) {
    const hit = findMatch(searchable, DAIRY_RE)
    if (hit) {
      conflicts.push({
        id: 'health-lactose',
        category: 'health',
        title: `Contains ${hit.toLowerCase()}`,
        reason: 'Conflicts with your Lactose-Free preference.',
      })
    }
  }

  if (profile.healthFocus.includes('diabetes_friendly')) {
    if (p100?.sugarsG !== null && p100?.sugarsG !== undefined && p100.sugarsG >= 10) {
      conflicts.push({
        id: 'health-sugar',
        category: 'health',
        title: `High sugar (${p100.sugarsG}g / 100g)`,
        reason: 'Exceeds a diabetes-friendly sugar level.',
      })
      notes.push('Higher sugar than your daily target for this product.')
    }
  }

  if (profile.healthFocus.includes('low_sodium')) {
    const saltG =
      p100?.saltG !== null && p100?.saltG !== undefined
        ? p100.saltG
        : p100?.sodiumG !== null && p100?.sodiumG !== undefined
          ? Number((p100.sodiumG * 2.5).toFixed(2))
          : null
    if (saltG !== null && saltG >= 1.2) {
      conflicts.push({
        id: 'health-sodium',
        category: 'health',
        title: `High salt (${saltG}g / 100g)`,
        reason: 'Exceeds a low-sodium target.',
      })
      notes.push('Higher sodium than your daily target for this product.')
    }
  }

  if (profile.healthFocus.includes('heart_healthy')) {
    if (p100?.saturatedFatG !== null && p100?.saturatedFatG !== undefined && p100.saturatedFatG >= 5) {
      conflicts.push({
        id: 'health-satfat',
        category: 'health',
        title: `High saturated fat (${p100.saturatedFatG}g / 100g)`,
        reason: 'Exceeds a heart-healthy saturated fat limit.',
      })
      notes.push('Higher saturated fat than your daily target for this product.')
    }
  }

  // 3. Allergies
  for (const allergy of profile.allergies) {
    const rule = ALLERGY_RULES[allergy]
    const hit = findMatch(searchable, rule.pattern)
    if (hit) {
      conflicts.push({
        id: `allergy-${allergy}`,
        category: 'allergy',
        title: `Allergy alert: ${rule.label}`,
        reason: `Contains "${hit.toLowerCase()}", which matches your ${rule.label.toLowerCase()} allergy.`,
      })
    }
  }

  // 4. Custom avoid list
  for (const rawTerm of profile.customAvoid) {
    const term = rawTerm.trim()
    if (!term) continue
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`\\b${escaped}\\b`, 'i')
    if (re.test(searchable)) {
      conflicts.push({
        id: `custom-${term.toLowerCase()}`,
        category: 'custom',
        title: `Contains ${term}`,
        reason: `You added "${term}" to your custom avoid list.`,
      })
    }
  }

  return {
    conflicts,
    personalizedNote: notes[0] ?? null,
  }
}
