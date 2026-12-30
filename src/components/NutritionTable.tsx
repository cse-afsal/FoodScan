import { useEffect, useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { buildNutritionTable, type DailyValueStandard } from '../lib/nutrition/nutrition'
import type { ProductNutriments } from '../types/product'
import { getDailyValueStandard, setDailyValueStandard } from '../utils/storage'

interface NutritionTableProps {
  nutriments?: ProductNutriments
  servingSize?: string
  servingQuantity?: number | null
}

export function NutritionTable({ nutriments, servingSize, servingQuantity }: NutritionTableProps) {
  const [standard, setStandard] = useState<DailyValueStandard>('WHO')

  useEffect(() => {
    void getDailyValueStandard().then(setStandard)
  }, [])

  const toggleStandard = (next: DailyValueStandard) => {
    setStandard(next)
    void setDailyValueStandard(next)
  }

  const table = useMemo(
    () => buildNutritionTable(nutriments, servingSize, servingQuantity, standard),
    [nutriments, servingSize, servingQuantity, standard],
  )

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>NUTRITION FACTS</Text>
          {table.serving && (
            <Text style={styles.servingNote}>Serving: {table.serving.label}</Text>
          )}
        </View>

        <View style={styles.switchWrap} accessibilityRole="radiogroup" accessibilityLabel="Daily value reference">
          {(['WHO', 'FDA'] as const).map((opt) => {
            const active = standard === opt
            return (
              <Pressable
                key={opt}
                style={[styles.switchBtn, active && styles.switchBtnActive]}
                onPress={() => toggleStandard(opt)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
              >
                <Text style={[styles.switchText, active && styles.switchTextActive]}>{opt}</Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {!table.hasAnyData ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No nutrition data available</Text>
          <Text style={styles.emptyBody}>
            Open Food Facts does not have nutrition values for this product yet. Check the physical package label.
          </Text>
        </View>
      ) : (
        <View style={styles.table}>
          <View style={[styles.row, styles.headRow]}>
            <Text style={[styles.cellLabel, styles.headText]}>Nutrient</Text>
            <Text style={[styles.cellVal, styles.headText]}>100g</Text>
            <Text style={[styles.cellVal, styles.headText]}>Serving</Text>
            <Text style={[styles.cellDv, styles.headText]}>% {standard}</Text>
          </View>

          {table.rows.map((row) => (
            <View key={row.key} style={styles.row}>
              <Text style={[styles.cellLabel, row.indent && styles.indentText]}>{row.label}</Text>
              <Text style={styles.cellVal}>
                {row.per100g !== null ? `${row.per100g}${row.unit === 'kcal' ? '' : row.unit}` : '—'}
              </Text>
              <Text style={styles.cellVal}>
                {row.perServing !== null ? `${row.perServing}${row.unit === 'kcal' ? '' : row.unit}` : '—'}
              </Text>
              <Text style={styles.cellDv}>
                {row.dailyValuePct !== null ? `${row.dailyValuePct}%` : '—'}
              </Text>
            </View>
          ))}
        </View>
      )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.4, color: '#8b9991' },
  servingNote: { fontSize: 12, color: '#496157', marginTop: 3, fontWeight: '600' },
  switchWrap: {
    flexDirection: 'row',
    backgroundColor: '#f0f4ec',
    borderRadius: 8,
    padding: 2,
  },
  switchBtn: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 6 },
  switchBtnActive: { backgroundColor: '#193d33' },
  switchText: { fontSize: 10, fontWeight: '700', color: '#687a70' },
  switchTextActive: { color: '#d9edac' },
  emptyBox: {
    backgroundColor: '#f8faf6',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e8ede5',
  },
  emptyTitle: { fontSize: 13, fontWeight: '700', color: '#193d33' },
  emptyBody: { fontSize: 12, lineHeight: 18, color: '#75877e', marginTop: 4 },
  table: { borderTopWidth: 1, borderTopColor: '#eef1ec' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f6f1',
  },
  headRow: { backgroundColor: '#f9fbf7', paddingHorizontal: 4 },
  headText: { fontSize: 10, fontWeight: '700', color: '#75877e', textTransform: 'uppercase' },
  cellLabel: { flex: 1.6, fontSize: 12, fontWeight: '600', color: '#193d33' },
  indentText: { paddingLeft: 10, fontWeight: '500', color: '#4d6359' },
  cellVal: { flex: 0.9, fontSize: 12, color: '#2b473c', textAlign: 'right' },
  cellDv: { flex: 0.75, fontSize: 12, fontWeight: '700', color: '#285d4c', textAlign: 'right' },
})
