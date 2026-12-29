export type NutriScoreGrade = 'a' | 'b' | 'c' | 'd' | 'e'
export type NovaGroup = 1 | 2 | 3 | 4
export type VerdictLabel = 'Good Choice' | 'Okay in Moderation' | 'Limit or Avoid'
export type ConfidenceLevel = 'High' | 'Medium' | 'Low'
export type FactorImpact = 'positive' | 'negative' | 'neutral'

export interface NutrimentsInput {
  energyKcal: number | null
  sugarsG: number | null
  saturatedFatG: number | null
  saltG: number | null
  sodiumG: number | null
  fiberG: number | null
  proteinsG: number | null
}

export interface ScoringInput {
  nutriscoreGrade: NutriScoreGrade | null
  novaGroup: NovaGroup | null
  nutriments: NutrimentsInput
  additivesTags: string[]
  hasSweeteners: boolean
  hasPalmOil: boolean
  hasArtificialColors: boolean
}

export interface ScoreFactor {
  id: string
  factor: string
  points: number
  reason: string
  impact: FactorImpact
}

export interface ScoringOutput {
  score: number
  verdict: VerdictLabel
  summaryReason: string
  confidence: ConfidenceLevel
  availableSignals: number
  totalSignals: number
  breakdown: ScoreFactor[]
}

export interface FlaggedAdditiveRule {
  name: string
  severity: 'high' | 'moderate'
  points: number
}

export interface ScoringConfig {
  baseScore: number
  verdictThresholds: {
    goodChoiceMin: number
    moderationMin: number
  }
  nutriscorePoints: Record<NutriScoreGrade, number>
  novaPoints: Record<NovaGroup, number>
  nutrients: {
    sugars: {
      lowMax: number
      highMin: number
      veryHighMin: number
      lowPoints: number
      highPoints: number
      veryHighPoints: number
    }
    saturatedFat: {
      lowMax: number
      highMin: number
      veryHighMin: number
      lowPoints: number
      highPoints: number
      veryHighPoints: number
    }
    salt: {
      lowMax: number
      highMin: number
      veryHighMin: number
      lowPoints: number
      highPoints: number
      veryHighPoints: number
    }
    energyKcal: {
      highMin: number
      veryHighMin: number
      highPoints: number
      veryHighPoints: number
    }
    fiber: {
      goodMin: number
      highMin: number
      goodPoints: number
      highPoints: number
    }
    protein: {
      goodMin: number
      highMin: number
      goodPoints: number
      highPoints: number
    }
  }
  additives: {
    noneBonus: number
    excessThreshold: number
    perExcessPenalty: number
    maxExcessPenalty: number
    flagged: Record<string, FlaggedAdditiveRule>
  }
  flags: {
    sweetenersPenalty: number
    palmOilPenalty: number
    artificialColorsPenalty: number
  }
  confidence: {
    highMinSignals: number
    mediumMinSignals: number
  }
}
