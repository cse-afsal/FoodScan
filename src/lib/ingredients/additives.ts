/**
 * Local E-number additive knowledge base loader.
 * Sources:
 * - EFSA (European Food Safety Authority) & EU Regulation (EC) No 1333/2008
 * - FSSAI (Food Safety and Standards Authority of India) Food Additives Regulations
 * - US FDA Food Additive Status List & WHO/IARC/JECFA evaluations
 */
import additivesData from '../../data/additives.json'

export type AdditiveCategory = 'color' | 'preservative' | 'sweetener' | 'emulsifier' | 'additive'

export interface AdditiveEntry {
  code: string
  name: string
  purpose: string
  category: AdditiveCategory
  regulatoryNote: string
  whyItMatters: string
  source: string
  uncertain?: boolean
}

const DB = additivesData.additives as Record<string, AdditiveEntry>

export function normalizeENumber(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/^EN:/, '')
    .replace(/\s+/g, '')
    .replace(/^INS/, 'E')
  const match = cleaned.match(/^E?(\d{3,4}[A-Z]?)$/)
  if (!match) return null
  return `E${match[1]}`
}

export function lookupAdditive(rawCode: string): AdditiveEntry {
  const code = normalizeENumber(rawCode) ?? rawCode.trim().toUpperCase()
  const exact = DB[code]
  if (exact) return exact

  // Try base code without trailing letter (e.g., E322i -> E322)
  const baseCode = code.replace(/[A-Z]+$/, '')
  if (baseCode !== code && DB[baseCode]) {
    return { ...DB[baseCode], code }
  }

  return {
    code,
    name: `Food Additive ${code}`,
    purpose: 'Registered food additive (exact function not in local database)',
    category: 'additive',
    regulatoryNote:
      'Uncertain — check local FSSAI, EFSA, or FDA additive schedules for specific limits.',
    whyItMatters:
      'This E-number is not yet detailed in our offline guide. Presence of additives generally indicates industrial processing.',
    source: 'Open Food Facts additives_tags (local detail unavailable — marked uncertain)',
    uncertain: true,
  }
}
