import type { ScoringConfig } from './types'

export const SCORING_CONFIG: ScoringConfig = {
  baseScore: 68,
  verdictThresholds: {
    goodChoiceMin: 75,
    moderationMin: 50,
  },
  nutriscorePoints: {
    a: 18,
    b: 10,
    c: 0,
    d: -10,
    e: -22,
  },
  novaPoints: {
    1: 12,
    2: 4,
    3: -4,
    4: -14,
  },
  nutrients: {
    sugars: {
      lowMax: 5,
      highMin: 15,
      veryHighMin: 22.5,
      lowPoints: 5,
      highPoints: -8,
      veryHighPoints: -16,
    },
    saturatedFat: {
      lowMax: 1.5,
      highMin: 5,
      veryHighMin: 8,
      lowPoints: 4,
      highPoints: -6,
      veryHighPoints: -13,
    },
    salt: {
      lowMax: 0.3,
      highMin: 1.2,
      veryHighMin: 1.5,
      lowPoints: 3,
      highPoints: -6,
      veryHighPoints: -12,
    },
    energyKcal: {
      highMin: 450,
      veryHighMin: 550,
      highPoints: -4,
      veryHighPoints: -8,
    },
    fiber: {
      goodMin: 3,
      highMin: 6,
      goodPoints: 4,
      highPoints: 8,
    },
    protein: {
      goodMin: 8,
      highMin: 15,
      goodPoints: 4,
      highPoints: 7,
    },
  },
  additives: {
    noneBonus: 4,
    excessThreshold: 3,
    perExcessPenalty: -2,
    maxExcessPenalty: -10,
    flagged: {
      'en:e102': { name: 'Tartrazine (E102)', severity: 'high', points: -6 },
      'en:e104': { name: 'Quinoline Yellow (E104)', severity: 'high', points: -6 },
      'en:e110': { name: 'Sunset Yellow (E110)', severity: 'high', points: -6 },
      'en:e122': { name: 'Azorubine (E122)', severity: 'high', points: -6 },
      'en:e124': { name: 'Ponceau 4R (E124)', severity: 'high', points: -6 },
      'en:e129': { name: 'Allura Red (E129)', severity: 'high', points: -6 },
      'en:e250': { name: 'Sodium nitrite (E250)', severity: 'high', points: -7 },
      'en:e251': { name: 'Sodium nitrate (E251)', severity: 'high', points: -6 },
      'en:e320': { name: 'BHA (E320)', severity: 'high', points: -7 },
      'en:e321': { name: 'BHT (E321)', severity: 'high', points: -7 },
      'en:e621': { name: 'Monosodium glutamate (E621)', severity: 'moderate', points: -4 },
      'en:e950': { name: 'Acesulfame K (E950)', severity: 'moderate', points: -4 },
      'en:e951': { name: 'Aspartame (E951)', severity: 'moderate', points: -4 },
      'en:e955': { name: 'Sucralose (E955)', severity: 'moderate', points: -4 },
    },
  },
  flags: {
    sweetenersPenalty: -5,
    palmOilPenalty: -6,
    artificialColorsPenalty: -6,
  },
  confidence: {
    highMinSignals: 6,
    mediumMinSignals: 3,
  },
}

export const ARTIFICIAL_COLOR_TAGS = new Set([
  'en:e102',
  'en:e104',
  'en:e110',
  'en:e122',
  'en:e124',
  'en:e129',
  'en:e131',
  'en:e132',
  'en:e133',
  'en:e142',
  'en:e151',
])

export const SWEETENER_TAGS = new Set([
  'en:e950',
  'en:e951',
  'en:e952',
  'en:e954',
  'en:e955',
  'en:e960',
  'en:e961',
  'en:e965',
  'en:e967',
])
