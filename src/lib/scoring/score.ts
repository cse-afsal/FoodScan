import { SCORING_CONFIG } from './config'
import type {
  ConfidenceLevel,
  ScoreFactor,
  ScoringConfig,
  ScoringInput,
  ScoringOutput,
  VerdictLabel,
} from './types'

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

function resolveSaltGrams(saltG: number | null, sodiumG: number | null): number | null {
  if (saltG !== null && Number.isFinite(saltG)) return saltG
  if (sodiumG !== null && Number.isFinite(sodiumG)) return Number((sodiumG * 2.5).toFixed(2))
  return null
}

function countAvailableSignals(input: ScoringInput, saltG: number | null): number {
  let signals = 0
  if (input.nutriscoreGrade !== null) signals += 1
  if (input.novaGroup !== null) signals += 1
  if (input.nutriments.energyKcal !== null) signals += 1
  if (input.nutriments.sugarsG !== null) signals += 1
  if (input.nutriments.saturatedFatG !== null) signals += 1
  if (saltG !== null) signals += 1
  if (input.nutriments.fiberG !== null || input.nutriments.proteinsG !== null) signals += 1
  if (input.additivesTags.length > 0 || input.novaGroup !== null) signals += 1
  return signals
}

function resolveConfidence(signals: number, config: ScoringConfig): ConfidenceLevel {
  if (signals >= config.confidence.highMinSignals) return 'High'
  if (signals >= config.confidence.mediumMinSignals) return 'Medium'
  return 'Low'
}

function resolveVerdict(score: number, config: ScoringConfig): VerdictLabel {
  if (score >= config.verdictThresholds.goodChoiceMin) return 'Good Choice'
  if (score >= config.verdictThresholds.moderationMin) return 'Okay in Moderation'
  return 'Limit or Avoid'
}

function buildSummaryReason(
  verdict: VerdictLabel,
  confidence: ConfidenceLevel,
  breakdown: ScoreFactor[],
): string {
  if (confidence === 'Low') {
    return 'Limited nutrition data available; check the package label for full details.'
  }
  const topDriver = [...breakdown]
    .filter((f) => f.points !== 0)
    .sort((a, b) => Math.abs(b.points) - Math.abs(a.points))[0]

  if (verdict === 'Good Choice') {
    return topDriver
      ? `Balanced nutrition profile (${topDriver.reason.toLowerCase()}).`
      : 'Balanced nutrition profile with minimal processing.'
  }
  if (verdict === 'Okay in Moderation') {
    return topDriver
      ? `Fine occasionally, though ${topDriver.reason.toLowerCase()}.`
      : 'Moderate nutrition profile; enjoy as part of a balanced diet.'
  }
  return topDriver
    ? `Best limited due to ${topDriver.reason.toLowerCase()}.`
    : 'High in nutrients or processing markers best kept to occasional treats.'
}

export function calculateHealthVerdict(
  input: ScoringInput,
  config: ScoringConfig = SCORING_CONFIG,
): ScoringOutput {
  const breakdown: ScoreFactor[] = []
  let rawScore = config.baseScore

  const addFactor = (id: string, factor: string, points: number, reason: string) => {
    rawScore += points
    breakdown.push({
      id,
      factor,
      points,
      reason,
      impact: points > 0 ? 'positive' : points < 0 ? 'negative' : 'neutral',
    })
  }

  // 1. Nutri-Score
  if (input.nutriscoreGrade) {
    const pts = config.nutriscorePoints[input.nutriscoreGrade]
    addFactor(
      'nutriscore',
      `Nutri-Score ${input.nutriscoreGrade.toUpperCase()}`,
      pts,
      `Official Nutri-Score grade ${input.nutriscoreGrade.toUpperCase()}`,
    )
  }

  // 2. NOVA processing group
  if (input.novaGroup) {
    const pts = config.novaPoints[input.novaGroup]
    const novaLabels: Record<1 | 2 | 3 | 4, string> = {
      1: 'Unprocessed or minimally processed food (NOVA 1)',
      2: 'Processed culinary ingredient (NOVA 2)',
      3: 'Processed food (NOVA 3)',
      4: 'Ultra-processed food (NOVA 4)',
    }
    addFactor('nova', `NOVA Group ${input.novaGroup}`, pts, novaLabels[input.novaGroup])
  }

  // 3. Sugars per 100g/100ml
  const { sugarsG, saturatedFatG, energyKcal, fiberG, proteinsG } = input.nutriments
  if (sugarsG !== null) {
    const cfg = config.nutrients.sugars
    if (sugarsG >= cfg.veryHighMin) {
      addFactor('sugars', 'Sugars', cfg.veryHighPoints, `Very high sugar (${sugarsG}g per 100g)`)
    } else if (sugarsG >= cfg.highMin) {
      addFactor('sugars', 'Sugars', cfg.highPoints, `High sugar (${sugarsG}g per 100g)`)
    } else if (sugarsG <= cfg.lowMax) {
      addFactor('sugars', 'Sugars', cfg.lowPoints, `Low sugar (${sugarsG}g per 100g)`)
    }
  }

  // 4. Saturated fat per 100g/100ml
  if (saturatedFatG !== null) {
    const cfg = config.nutrients.saturatedFat
    if (saturatedFatG >= cfg.veryHighMin) {
      addFactor(
        'sat-fat',
        'Saturated Fat',
        cfg.veryHighPoints,
        `Very high saturated fat (${saturatedFatG}g per 100g)`,
      )
    } else if (saturatedFatG >= cfg.highMin) {
      addFactor(
        'sat-fat',
        'Saturated Fat',
        cfg.highPoints,
        `High saturated fat (${saturatedFatG}g per 100g)`,
      )
    } else if (saturatedFatG <= cfg.lowMax) {
      addFactor(
        'sat-fat',
        'Saturated Fat',
        cfg.lowPoints,
        `Low saturated fat (${saturatedFatG}g per 100g)`,
      )
    }
  }

  // 5. Salt / Sodium per 100g/100ml
  const saltG = resolveSaltGrams(input.nutriments.saltG, input.nutriments.sodiumG)
  if (saltG !== null) {
    const cfg = config.nutrients.salt
    if (saltG >= cfg.veryHighMin) {
      addFactor('salt', 'Salt', cfg.veryHighPoints, `Very high salt (${saltG}g per 100g)`)
    } else if (saltG >= cfg.highMin) {
      addFactor('salt', 'Salt', cfg.highPoints, `High salt (${saltG}g per 100g)`)
    } else if (saltG <= cfg.lowMax) {
      addFactor('salt', 'Salt', cfg.lowPoints, `Low salt (${saltG}g per 100g)`)
    }
  }

  // 6. Energy (kcal)
  if (energyKcal !== null) {
    const cfg = config.nutrients.energyKcal
    if (energyKcal >= cfg.veryHighMin) {
      addFactor('energy', 'Calories', cfg.veryHighPoints, `Very calorie-dense (${Math.round(energyKcal)} kcal/100g)`)
    } else if (energyKcal >= cfg.highMin) {
      addFactor('energy', 'Calories', cfg.highPoints, `Calorie-dense (${Math.round(energyKcal)} kcal/100g)`)
    }
  }

  // 7. Fiber & Protein positives
  if (fiberG !== null) {
    const cfg = config.nutrients.fiber
    if (fiberG >= cfg.highMin) {
      addFactor('fiber', 'Fiber', cfg.highPoints, `High fiber (${fiberG}g per 100g)`)
    } else if (fiberG >= cfg.goodMin) {
      addFactor('fiber', 'Fiber', cfg.goodPoints, `Good source of fiber (${fiberG}g per 100g)`)
    }
  }

  if (proteinsG !== null) {
    const cfg = config.nutrients.protein
    if (proteinsG >= cfg.highMin) {
      addFactor('protein', 'Protein', cfg.highPoints, `High protein (${proteinsG}g per 100g)`)
    } else if (proteinsG >= cfg.goodMin) {
      addFactor('protein', 'Protein', cfg.goodPoints, `Good protein content (${proteinsG}g per 100g)`)
    }
  }

  // 8. Additives & flagged additives
  const normalizedTags = input.additivesTags.map((tag) => tag.toLowerCase())
  if (normalizedTags.length === 0 && input.novaGroup !== null && input.novaGroup <= 2) {
    addFactor('additives-none', 'Additives', config.additives.noneBonus, 'No food additives listed')
  } else if (normalizedTags.length > config.additives.excessThreshold) {
    const excess = normalizedTags.length - config.additives.excessThreshold
    const penalty = Math.max(config.additives.maxExcessPenalty, excess * config.additives.perExcessPenalty)
    addFactor(
      'additives-count',
      'Additive Count',
      penalty,
      `Contains ${normalizedTags.length} additives`,
    )
  }

  for (const tag of normalizedTags) {
    const rule = config.additives.flagged[tag]
    if (rule) {
      addFactor(
        `flagged-${tag}`,
        rule.name,
        rule.points,
        `Contains flagged ${rule.severity}-concern additive ${rule.name}`,
      )
    }
  }

  // 9. Sweeteners, palm oil, artificial colors
  if (input.hasSweeteners) {
    addFactor('sweeteners', 'Sweeteners', config.flags.sweetenersPenalty, 'Contains artificial sweeteners')
  }
  if (input.hasPalmOil) {
    addFactor('palm-oil', 'Palm Oil', config.flags.palmOilPenalty, 'Contains palm oil')
  }
  if (input.hasArtificialColors) {
    addFactor(
      'artificial-colors',
      'Artificial Colors',
      config.flags.artificialColorsPenalty,
      'Contains artificial food colors',
    )
  }

  const totalSignals = 8
  const availableSignals = countAvailableSignals(input, saltG)
  const confidence = resolveConfidence(availableSignals, config)
  const score = clamp(Math.round(rawScore), 0, 100)
  const verdict = resolveVerdict(score, config)
  const summaryReason = buildSummaryReason(verdict, confidence, breakdown)

  return {
    score,
    verdict,
    summaryReason,
    confidence,
    availableSignals,
    totalSignals,
    breakdown,
  }
}
