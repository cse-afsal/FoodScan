import { lookupAdditive, normalizeENumber, type AdditiveEntry } from './additives'

export type IngredientCategory =
  | 'additive'
  | 'sweetener'
  | 'color'
  | 'preservative'
  | 'emulsifier'
  | 'palm_oil'
  | 'added_sugar'
  | 'hidden_sugar'

export interface ParsedIngredient {
  id: string
  name: string
  normalized: string
  categories: IngredientCategory[]
  eNumber: string | null
  additiveInfo: AdditiveEntry | null
  explanation: string
  whyItMatters: string
}

export interface IngredientsAnalysis {
  items: ParsedIngredient[]
  additives: AdditiveEntry[]
  categoryCounts: Record<IngredientCategory, number>
}

const HIDDEN_SUGAR_PATTERNS = [
  /\bglucose\s*syrup\b/i,
  /\bfructose\b/i,
  /\bdextrose\b/i,
  /\bmaltodextrin\b/i,
  /\bcorn\s*syrup\b/i,
  /\bhigh[- ]fructose\b/i,
  /\bmaltose\b/i,
  /\brice\s*syrup\b/i,
  /\binvert\s*sugar\b/i,
  /\bglucose[- ]fructose\b/i,
  /\bbarley\s*malt\s*extract\b/i,
  /\bconcentrated\s*fruit\s*juice\b/i,
  /\bapple\s*juice\s*concentrate\b/i,
]

const ADDED_SUGAR_PATTERNS = [
  /\bsugar\b/i,
  /\bcane\s*sugar\b/i,
  /\bbrown\s*sugar\b/i,
  /\bsucrose\b/i,
  /\bhoney\b/i,
  /\bagave\b/i,
  /\bmaple\s*syrup\b/i,
  /\bmolasses\b/i,
  /\bcaramelized\s*sugar\b/i,
  /\bjaggery\b/i,
]

const PALM_OIL_PATTERNS = [
  /\bpalm\s*oil\b/i,
  /\bpalm\s*kernel\b/i,
  /\bpalmolein\b/i,
  /\bpalm\s*fat\b/i,
  /\bpalm\s*stearin\b/i,
]

const SWEETENER_PATTERNS = [
  /\baspartame\b/i,
  /\bsucralose\b/i,
  /\bacesulfame\b/i,
  /\bsaccharin\b/i,
  /\bstevia\b/i,
  /\bsteviol\b/i,
  /\bsorbitol\b/i,
  /\bxylitol\b/i,
  /\berythritol\b/i,
  /\bmaltitol\b/i,
  /\bcyclamate\b/i,
  /\bneotame\b/i,
]

const EMULSIFIER_PATTERNS = [
  /\blecithin\b/i,
  /\bemulsifier\b/i,
  /\bmono[- ]?\s*and\s*diglycerides\b/i,
  /\bxanthan\s*gum\b/i,
  /\bguar\s*gum\b/i,
  /\bcarrageenan\b/i,
  /\bpectin\b/i,
  /\bpolysorbate\b/i,
]

const PRESERVATIVE_PATTERNS = [
  /\bpreservative\b/i,
  /\bsodium\s*benzoate\b/i,
  /\bpotassium\s*sorbate\b/i,
  /\bsodium\s*nitrite\b/i,
  /\bsodium\s*nitrate\b/i,
  /\bsulfur\s*dioxide\b/i,
  /\bcalcium\s*propionate\b/i,
  /\bsorbic\s*acid\b/i,
  /\bbha\b/i,
  /\bbht\b/i,
]

const COLOR_PATTERNS = [
  /\bartificial\s*colou?r\b/i,
  /\badded\s*colou?r\b/i,
  /\btartrazine\b/i,
  /\bsunset\s*yellow\b/i,
  /\ballura\s*red\b/i,
  /\bbrilliant\s*blue\b/i,
  /\bcaramel\s*colou?r\b/i,
  /\btitanium\s*dioxide\b/i,
  /\bcarmine\b/i,
]

/**
 * Splits raw ingredients_text into individual top-level items while keeping
 * nested parenthetical or bracketed sub-ingredients intact.
 */
export function parseIngredientsText(raw: string): string[] {
  if (!raw || !raw.trim()) return []

  const items: string[] = []
  let current = ''
  let depth = 0

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i]
    if (ch === '(' || ch === '[') {
      depth += 1
      current += ch
    } else if (ch === ')' || ch === ']') {
      depth = Math.max(0, depth - 1)
      current += ch
    } else if ((ch === ',' || ch === ';') && depth === 0) {
      const cleaned = normalizeIngredientItem(current)
      if (cleaned) items.push(cleaned)
      current = ''
    } else {
      current += ch
    }
  }

  const tail = normalizeIngredientItem(current)
  if (tail) items.push(tail)

  return items
}

function normalizeIngredientItem(value: string): string {
  const cleaned = value
    .replace(/^[\s*•\-–—:]+/, '')
    .replace(/[\s.]+$/, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleaned) return ''
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

function extractENumberFromText(text: string): string | null {
  const match = text.match(/\b(?:E|INS)\s*-?\s*(\d{3,4}[a-z]?)\b/i)
  if (!match) return null
  return normalizeENumber(`E${match[1]}`)
}

function buildExplanation(
  name: string,
  categories: IngredientCategory[],
  additiveInfo: AdditiveEntry | null,
): { explanation: string; whyItMatters: string } {
  if (additiveInfo) {
    return {
      explanation: `${additiveInfo.name} (${additiveInfo.code}): ${additiveInfo.purpose}.`,
      whyItMatters: additiveInfo.whyItMatters,
    }
  }
  if (categories.includes('palm_oil')) {
    return {
      explanation: `${name} is a vegetable oil derived from oil palm fruit.`,
      whyItMatters:
        'High in saturated fat (~50%) compared to many liquid plant oils, and often linked to deforestation unless certified sustainable.',
    }
  }
  if (categories.includes('hidden_sugar')) {
    return {
      explanation: `${name} is a refined sugar or syrup used for sweetness, texture, or browning.`,
      whyItMatters:
        'Acts like added sugar in the body—can spike blood glucose quickly even when "sugar" is not listed first.',
    }
  }
  if (categories.includes('added_sugar')) {
    return {
      explanation: `${name} is an added sweetener contributing calories without fiber or micronutrients.`,
      whyItMatters:
        'WHO recommends keeping free sugars under 10% of daily calories (ideally under 5% for extra health benefits).',
    }
  }
  if (categories.includes('sweetener')) {
    return {
      explanation: `${name} is a low- or zero-calorie sweetener.`,
      whyItMatters:
        'Does not raise blood sugar directly, though WHO advises against relying on non-sugar sweeteners for long-term weight control.',
    }
  }
  if (categories.includes('preservative')) {
    return {
      explanation: `${name} is used to prevent spoilage from mold, yeast, or bacteria.`,
      whyItMatters:
        'Extends shelf life in packaged foods; check the additive details if you are sensitive to specific preservatives.',
    }
  }
  if (categories.includes('emulsifier')) {
    return {
      explanation: `${name} helps oil and water stay blended or improves texture.`,
      whyItMatters:
        'Common in processed foods (NOVA 4); some emulsifiers are being studied for effects on the gut lining.',
    }
  }
  if (categories.includes('color')) {
    return {
      explanation: `${name} is added to enhance or restore visual color.`,
      whyItMatters:
        'Purely cosmetic—adds no nutritional value and some synthetic dyes can trigger sensitivity in children.',
    }
  }

  return {
    explanation: `${name} is a base food ingredient in this product.`,
    whyItMatters:
      'Whole or minimally processed base ingredients are generally preferable when they appear near the top of the list.',
  }
}

export function analyzeIngredients(
  ingredientsText: string,
  additivesTags: string[] = [],
): IngredientsAnalysis {
  const rawItems = parseIngredientsText(ingredientsText)
  const categoryCounts: Record<IngredientCategory, number> = {
    additive: 0,
    sweetener: 0,
    color: 0,
    preservative: 0,
    emulsifier: 0,
    palm_oil: 0,
    added_sugar: 0,
    hidden_sugar: 0,
  }

  const seenAdditives = new Map<string, AdditiveEntry>()

  const items: ParsedIngredient[] = rawItems.map((name, index) => {
    const normalized = name.toLowerCase()
    const categories = new Set<IngredientCategory>()

    const eNumber = extractENumberFromText(name)
    let additiveInfo: AdditiveEntry | null = null
    if (eNumber) {
      categories.add('additive')
      additiveInfo = lookupAdditive(eNumber)
      seenAdditives.set(additiveInfo.code, additiveInfo)
      if (additiveInfo.category !== 'additive') {
        categories.add(additiveInfo.category)
      }
    }

    if (PALM_OIL_PATTERNS.some((p) => p.test(name))) categories.add('palm_oil')
    if (HIDDEN_SUGAR_PATTERNS.some((p) => p.test(name))) categories.add('hidden_sugar')
    else if (ADDED_SUGAR_PATTERNS.some((p) => p.test(name))) categories.add('added_sugar')
    if (SWEETENER_PATTERNS.some((p) => p.test(name))) categories.add('sweetener')
    if (EMULSIFIER_PATTERNS.some((p) => p.test(name))) categories.add('emulsifier')
    if (PRESERVATIVE_PATTERNS.some((p) => p.test(name))) categories.add('preservative')
    if (COLOR_PATTERNS.some((p) => p.test(name))) categories.add('color')

    const categoryList = Array.from(categories)
    for (const cat of categoryList) {
      categoryCounts[cat] += 1
    }

    const { explanation, whyItMatters } = buildExplanation(name, categoryList, additiveInfo)

    return {
      id: `${index}-${normalized.slice(0, 24)}`,
      name,
      normalized,
      categories: categoryList,
      eNumber,
      additiveInfo,
      explanation,
      whyItMatters,
    }
  })

  for (const tag of additivesTags) {
    const code = normalizeENumber(tag)
    if (code && !seenAdditives.has(code)) {
      seenAdditives.set(code, lookupAdditive(code))
    }
  }

  return {
    items,
    additives: Array.from(seenAdditives.values()),
    categoryCounts,
  }
}
