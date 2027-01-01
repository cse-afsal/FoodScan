import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Minus,
  OctagonAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { ScoringOutput, VerdictLabel } from '../lib/scoring/types'
import { ScoreRing } from './ScoreRing'

interface VerdictCardProps {
  verdict: ScoringOutput
  personalizedNote?: string | null
}

const VERDICT_STYLES: Record<
  VerdictLabel,
  { color: string; bg: string; border: string; icon: 'good' | 'moderate' | 'limit' }
> = {
  'Good Choice': {
    color: '#256b43',
    bg: '#eaf5ec',
    border: '#bfe0c6',
    icon: 'good',
  },
  'Okay in Moderation': {
    color: '#9c6211',
    bg: '#fdf4e4',
    border: '#f0d8a8',
    icon: 'moderate',
  },
  'Limit or Avoid': {
    color: '#b53d2d',
    bg: '#fdedea',
    border: '#f1c2ba',
    icon: 'limit',
  },
}

function VerdictIcon({ kind, color }: { kind: 'good' | 'moderate' | 'limit'; color: string }) {
  if (kind === 'good') return <CheckCircle2 size={18} color={color} />
  if (kind === 'moderate') return <AlertTriangle size={18} color={color} />
  return <OctagonAlert size={18} color={color} />
}

export function VerdictCard({ verdict, personalizedNote }: VerdictCardProps) {
  const [expanded, setExpanded] = useState(false)
  const palette = VERDICT_STYLES[verdict.verdict]

  return (
    <View style={styles.card} accessible accessibilityLabel={`Verdict: ${verdict.verdict}. Score ${verdict.score} out of 100.`}>
      <View style={styles.topRow}>
        <ScoreRing score={verdict.score} color={palette.color} />

        <View style={styles.summaryCol}>
          <View
            style={[
              styles.badge,
              { backgroundColor: palette.bg, borderColor: palette.border },
            ]}
            accessibilityRole="text"
            accessibilityLabel={`Verdict: ${verdict.verdict}`}
          >
            <VerdictIcon kind={palette.icon} color={palette.color} />
            <Text style={[styles.badgeText, { color: palette.color }]}>{verdict.verdict}</Text>
          </View>

          <Text style={styles.reason}>{verdict.summaryReason}</Text>

          {!!personalizedNote && (
            <View style={styles.personalNoteBox}>
              <Text style={styles.personalNoteText}>{personalizedNote}</Text>
            </View>
          )}

          <View style={styles.confidenceRow}>
            <Info size={12} color="#75877e" />
            <Text style={styles.confidenceText}>
              Confidence: <Text style={styles.confidenceBold}>{verdict.confidence}</Text>
              {verdict.confidence === 'Low' ? ' · Limited data' : ''}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        style={styles.expandButton}
        onPress={() => setExpanded((prev) => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={expanded ? 'Hide score breakdown' : 'Show score breakdown'}
      >
        <Text style={styles.expandText}>
          {expanded ? 'Hide score breakdown' : `Show score breakdown (${verdict.breakdown.length})`}
        </Text>
        {expanded ? (
          <ChevronUp size={17} color="#285d4c" />
        ) : (
          <ChevronDown size={17} color="#285d4c" />
        )}
      </Pressable>

      {expanded && (
        <View style={styles.breakdownList}>
          {verdict.breakdown.length === 0 ? (
            <Text style={styles.emptyBreakdown}>
              Not enough nutrition or ingredient fields to itemize factors.
            </Text>
          ) : (
            verdict.breakdown.map((item) => (
              <View key={item.id} style={styles.factorRow}>
                <View style={styles.factorIcon}>
                  {item.impact === 'positive' ? (
                    <TrendingUp size={15} color="#256b43" />
                  ) : item.impact === 'negative' ? (
                    <TrendingDown size={15} color="#b53d2d" />
                  ) : (
                    <Minus size={15} color="#819088" />
                  )}
                </View>
                <View style={styles.factorCopy}>
                  <Text style={styles.factorTitle}>{item.factor}</Text>
                  <Text style={styles.factorReason}>{item.reason}</Text>
                </View>
                <Text
                  style={[
                    styles.factorPoints,
                    item.points > 0
                      ? styles.pointsPositive
                      : item.points < 0
                        ? styles.pointsNegative
                        : styles.pointsNeutral,
                  ]}
                >
                  {item.points > 0 ? `+${item.points}` : item.points}
                </Text>
              </View>
            ))
          )}
        </View>
      )}

      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>
          General nutrition information, not medical advice. Data from Open Food Facts, which is community-contributed and may be incomplete.
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e8ede5',
    padding: 18,
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  summaryCol: {
    flex: 1,
    gap: 7,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 11,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  reason: {
    fontSize: 13,
    lineHeight: 19,
    color: '#2b473c',
  },
  personalNoteBox: {
    backgroundColor: '#fdf2ef',
    borderLeftWidth: 3,
    borderLeftColor: '#b53d2d',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  personalNoteText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9c2f21',
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  confidenceText: {
    fontSize: 11,
    color: '#75877e',
  },
  confidenceBold: {
    fontWeight: '700',
    color: '#193d33',
  },
  expandButton: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eef1ec',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expandText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#285d4c',
  },
  breakdownList: {
    marginTop: 12,
    gap: 10,
  },
  emptyBreakdown: {
    fontSize: 12,
    color: '#819088',
    fontStyle: 'italic',
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#f8faf6',
    borderRadius: 10,
    padding: 10,
  },
  factorIcon: {
    marginTop: 2,
  },
  factorCopy: {
    flex: 1,
  },
  factorTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#193d33',
  },
  factorReason: {
    fontSize: 11,
    color: '#687a70',
    marginTop: 2,
  },
  factorPoints: {
    fontSize: 12,
    fontWeight: '800',
  },
  pointsPositive: { color: '#256b43' },
  pointsNegative: { color: '#b53d2d' },
  pointsNeutral: { color: '#819088' },
  disclaimerBox: {
    marginTop: 14,
    backgroundColor: '#f4f7f1',
    borderRadius: 10,
    padding: 10,
  },
  disclaimerText: {
    fontSize: 11,
    lineHeight: 16,
    color: '#6e7e75',
  },
})
