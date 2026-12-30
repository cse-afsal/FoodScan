import { AlertTriangle } from 'lucide-react-native'
import { StyleSheet, Text, View } from 'react-native'
import type { AllergenResult } from '../lib/ingredients/allergens'

interface AllergensBannerProps {
  result: AllergenResult
}

export function AllergensBanner({ result }: AllergensBannerProps) {
  if (result.allergens.length === 0 && result.traces.length === 0) {
    return null
  }

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`Allergen warning: ${result.allergens.join(', ')}`}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <AlertTriangle size={18} color="#b53d2d" />
          <Text style={styles.title}>Allergen Warning</Text>
        </View>
        {result.detectedFromIngredients && (
          <View style={styles.detectedBadge}>
            <Text style={styles.detectedBadgeText}>Detected from ingredients</Text>
          </View>
        )}
      </View>

      {result.allergens.length > 0 && (
        <View style={styles.group}>
          <Text style={styles.label}>CONTAINS</Text>
          <View style={styles.chipRow}>
            {result.allergens.map((allergen) => (
              <View key={allergen} style={styles.chip}>
                <Text style={styles.chipText}>{allergen}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {result.traces.length > 0 && (
        <View style={styles.group}>
          <Text style={styles.label}>MAY CONTAIN TRACES OF</Text>
          <View style={styles.chipRow}>
            {result.traces.map((trace) => (
              <View key={trace} style={[styles.chip, styles.traceChip]}>
                <Text style={styles.traceChipText}>{trace}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fdf2ef',
    borderWidth: 1,
    borderColor: '#f0c0b5',
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: '#9c2f21',
  },
  detectedBadge: {
    backgroundColor: '#fae1da',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  detectedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9c2f21',
  },
  group: {
    marginTop: 10,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#9c4e43',
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    backgroundColor: '#b53d2d',
    borderRadius: 14,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  chipText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  traceChip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5a99e',
  },
  traceChipText: {
    color: '#9c2f21',
    fontSize: 11,
    fontWeight: '600',
  },
})
