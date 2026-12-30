import { Award, Leaf } from 'lucide-react-native'
import { StyleSheet, Text, View } from 'react-native'
import type { NutriScoreGrade } from '../lib/scoring/types'

interface ScoresBadgesCardProps {
  nutriScoreGrade?: NutriScoreGrade | null
  ecoScoreGrade?: NutriScoreGrade | null
}

const GRADE_COLORS: Record<NutriScoreGrade, { bg: string; text: string }> = {
  a: { bg: '#1e7e34', text: '#ffffff' },
  b: { bg: '#6da832', text: '#ffffff' },
  c: { bg: '#e3b017', text: '#1f2924' },
  d: { bg: '#e06d1a', text: '#ffffff' },
  e: { bg: '#c92a2a', text: '#ffffff' },
}

const NUTRI_EXPLANATIONS: Record<NutriScoreGrade, string> = {
  a: 'Highest nutritional quality (low in sugar, salt, and saturated fat).',
  b: 'Good nutritional balance overall.',
  c: 'Moderate nutritional quality; enjoy in balance.',
  d: 'Lower nutritional quality (higher in sugar, salt, or saturated fat).',
  e: 'Lowest nutritional quality; best kept for occasional treats.',
}

const ECO_EXPLANATIONS: Record<NutriScoreGrade, string> = {
  a: 'Very low environmental impact across production and packaging.',
  b: 'Low environmental impact.',
  c: 'Moderate environmental impact.',
  d: 'High environmental impact.',
  e: 'Very high environmental impact.',
}

export function ScoresBadgesCard({ nutriScoreGrade, ecoScoreGrade }: ScoresBadgesCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>OFFICIAL RATINGS</Text>

      <View style={styles.row}>
        <View style={styles.badgeBox}>
          <View style={styles.titleRow}>
            <Award size={15} color="#285d4c" />
            <Text style={styles.title}>Nutri-Score</Text>
          </View>
          {nutriScoreGrade ? (
            <>
              <View
                style={[styles.gradePill, { backgroundColor: GRADE_COLORS[nutriScoreGrade].bg }]}
                accessibilityLabel={`Nutri-Score grade ${nutriScoreGrade.toUpperCase()}`}
              >
                <Text style={[styles.gradeText, { color: GRADE_COLORS[nutriScoreGrade].text }]}>
                  Grade {nutriScoreGrade.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.desc}>{NUTRI_EXPLANATIONS[nutriScoreGrade]}</Text>
            </>
          ) : (
            <Text style={styles.naText}>Not available for this product.</Text>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.badgeBox}>
          <View style={styles.titleRow}>
            <Leaf size={15} color="#285d4c" />
            <Text style={styles.title}>Eco-Score</Text>
          </View>
          {ecoScoreGrade ? (
            <>
              <View
                style={[styles.gradePill, { backgroundColor: GRADE_COLORS[ecoScoreGrade].bg }]}
                accessibilityLabel={`Eco-Score grade ${ecoScoreGrade.toUpperCase()}`}
              >
                <Text style={[styles.gradeText, { color: GRADE_COLORS[ecoScoreGrade].text }]}>
                  Grade {ecoScoreGrade.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.desc}>{ECO_EXPLANATIONS[ecoScoreGrade]}</Text>
            </>
          ) : (
            <Text style={styles.naText}>Not available for this product.</Text>
          )}
        </View>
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
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.4, color: '#8b9991', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 14 },
  badgeBox: { flex: 1, gap: 7 },
  divider: { width: 1, backgroundColor: '#eef1ec' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  title: { fontSize: 13, fontWeight: '700', color: '#193d33' },
  gradePill: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  gradeText: { fontSize: 12, fontWeight: '800' },
  desc: { fontSize: 11, lineHeight: 16, color: '#5c6f65' },
  naText: { fontSize: 11, color: '#8b9991', fontStyle: 'italic' },
})
