import { useMemo, useState } from 'react'
import { Info, Minus, Plus, RotateCcw, Trash2 } from 'lucide-react-native'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import {
  buildWeeklySeries,
  calculateDailyTotals,
  getGentleGuidance,
  getLocalDateKey,
} from '../lib/tracking/tracking'
import { useProfileStore } from '../store/profileStore'
import { useTrackingStore } from '../store/trackingStore'
import type { MealType, NutrientMetric } from '../types/tracking'

const METRICS: Array<{
  key: NutrientMetric
  label: string
  short: string
  unit: string
  color: string
}> = [
  { key: 'calories', label: 'Calories', short: 'Cal', unit: 'kcal', color: '#1d493a' },
  { key: 'sugar', label: 'Sugar', short: 'Sugar', unit: 'g', color: '#c4711d' },
  { key: 'sodium', label: 'Sodium', short: 'Sodium', unit: 'mg', color: '#3b6c8e' },
  { key: 'saturatedFat', label: 'Saturated Fat', short: 'Sat Fat', unit: 'g', color: '#b55740' },
  { key: 'protein', label: 'Protein', short: 'Protein', unit: 'g', color: '#3a7d44' },
]

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snack: 'Snack',
  dinner: 'Dinner',
}

export function InsightsPage() {
  const [chartMetric, setChartMetric] = useState<NutrientMetric>('calories')
  const standard = useProfileStore((s) => s.profile.referenceStandard)
  const {
    entries,
    lastDeleted,
    updateMealEntry,
    deleteMealEntry,
    undoDelete,
    getEffectiveTargets,
  } = useTrackingStore()

  const todayKey = getLocalDateKey()
  const targets = getEffectiveTargets(standard)
  const totals = useMemo(() => calculateDailyTotals(entries, todayKey), [entries, todayKey])
  const guidance = useMemo(() => getGentleGuidance(totals, targets), [totals, targets])
  const weekSeries = useMemo(() => buildWeeklySeries(entries, chartMetric), [entries, chartMetric])
  const todayEntries = useMemo(
    () => entries.filter((e) => e.dateKey === todayKey),
    [entries, todayKey],
  )

  const maxWeekVal = Math.max(1, ...weekSeries.days.map((d) => d.value), targets[chartMetric])
  const activeMetricMeta = METRICS.find((m) => m.key === chartMetric)!

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>DAILY TRACKING &amp; GOALS</Text>
      <Text style={styles.pageTitle}>Nutrition Insights</Text>

      {/* Daily Dashboard */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Today’s Totals</Text>
          <Text style={styles.standardBadge}>{standard} targets</Text>
        </View>

        <View style={styles.barsList}>
          {METRICS.map((m) => {
            const val = totals[m.key]
            const target = targets[m.key]
            const ratio = target > 0 ? Math.min(1, val / target) : 0
            return (
              <View key={m.key} style={styles.barRow}>
                <View style={styles.barLabelRow}>
                  <Text style={styles.barLabel}>{m.label}</Text>
                  <Text style={styles.barValues}>
                    {val} / {target} {m.unit}
                  </Text>
                </View>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      { width: `${Math.round(ratio * 100)}%`, backgroundColor: m.color },
                    ]}
                  />
                </View>
              </View>
            )
          })}
        </View>
      </View>

      {/* Gentle Guidance */}
      {guidance.length > 0 && (
        <View style={styles.guidanceCard}>
          <View style={styles.guidanceHeader}>
            <Info size={16} color="#285d4c" />
            <Text style={styles.guidanceTitle}>Gentle Guidance</Text>
          </View>
          {guidance.map((g) => (
            <View key={g.metric} style={styles.guidanceItem}>
              <Text style={styles.guidanceMsg}>{g.message}</Text>
              <Text style={styles.guidanceSug}>{g.suggestion}</Text>
            </View>
          ))}
        </View>
      )}

      {/* 7-Day Week View */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Last 7 Days</Text>
          <Text style={styles.avgText}>
            Avg: {weekSeries.average} {activeMetricMeta.unit}/day
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.metricPills}>
          {METRICS.map((m) => {
            const active = m.key === chartMetric
            return (
              <Pressable
                key={m.key}
                style={[styles.metricPill, active && styles.metricPillActive]}
                onPress={() => setChartMetric(m.key)}
              >
                <Text style={[styles.metricPillText, active && styles.metricPillTextActive]}>
                  {m.short}
                </Text>
              </Pressable>
            )
          })}
        </ScrollView>

        <View style={styles.chartBox}>
          {weekSeries.days.map((day) => {
            const heightPct = day.value > 0 ? Math.max(8, Math.round((day.value / maxWeekVal) * 100)) : 4
            return (
              <View key={day.dateKey} style={styles.chartCol}>
                <Text style={styles.chartVal}>{day.value > 0 ? day.value : '0'}</Text>
                <View style={styles.chartBarWrap}>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height: `${heightPct}%`,
                        backgroundColor: day.value > 0 ? activeMetricMeta.color : '#dfe7dd',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.chartDay}>{day.label}</Text>
              </View>
            )
          })}
        </View>
      </View>

      {/* Undo Banner */}
      {lastDeleted && (
        <View style={styles.undoBanner}>
          <Text style={styles.undoText} numberOfLines={1}>
            Removed {lastDeleted.entry.productName}
          </Text>
          <Pressable style={styles.undoBtn} onPress={undoDelete}>
            <RotateCcw size={14} color="#193d33" />
            <Text style={styles.undoBtnText}>Undo</Text>
          </Pressable>
        </View>
      )}

      {/* Today's Meal Log */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Today’s Meal Log ({todayEntries.length})</Text>
        {todayEntries.length === 0 ? (
          <Text style={styles.emptyLog}>
            No foods logged today yet. Scan or open any product and tap “Add to today”.
          </Text>
        ) : (
          <View style={styles.logList}>
            {todayEntries.map((entry) => (
              <View key={entry.id} style={styles.logRow}>
                <View style={styles.logInfo}>
                  <View style={styles.mealTag}>
                    <Text style={styles.mealTagText}>{MEAL_LABELS[entry.mealType]}</Text>
                  </View>
                  <Text style={styles.logName} numberOfLines={1}>
                    {entry.productName}
                  </Text>
                  <Text style={styles.logMeta}>
                    {entry.servings} × {entry.servingLabel} ·{' '}
                    {Math.round(entry.perServingNutrients.calories * entry.servings)} kcal
                  </Text>
                </View>

                <View style={styles.logActions}>
                  <Pressable
                    style={styles.smallStep}
                    onPress={() =>
                      updateMealEntry(entry.id, {
                        servings: Math.max(0.5, Number((entry.servings - 0.5).toFixed(2))),
                      })
                    }
                    accessibilityLabel="Decrease servings"
                  >
                    <Minus size={14} color="#193d33" />
                  </Pressable>
                  <Text style={styles.servingNum}>{entry.servings}</Text>
                  <Pressable
                    style={styles.smallStep}
                    onPress={() =>
                      updateMealEntry(entry.id, {
                        servings: Number((entry.servings + 0.5).toFixed(2)),
                      })
                    }
                    accessibilityLabel="Increase servings"
                  >
                    <Plus size={14} color="#193d33" />
                  </Pressable>
                  <Pressable
                    style={styles.deleteBtn}
                    onPress={() => deleteMealEntry(entry.id)}
                    accessibilityLabel={`Delete ${entry.productName}`}
                  >
                    <Trash2 size={15} color="#b53d2d" />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8faf6' },
  content: { padding: 20, paddingBottom: 36 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#49705b' },
  pageTitle: { fontSize: 26, fontWeight: '800', color: '#193d33', marginTop: 4, marginBottom: 14 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ede5',
    padding: 16,
    marginBottom: 14,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#193d33' },
  standardBadge: { fontSize: 11, fontWeight: '700', color: '#49705b', backgroundColor: '#eef4ea', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  barsList: { gap: 11 },
  barRow: { gap: 5 },
  barLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  barLabel: { fontSize: 12, fontWeight: '600', color: '#193d33' },
  barValues: { fontSize: 12, fontWeight: '700', color: '#496157' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#eef2eb', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  guidanceCard: {
    backgroundColor: '#eef4ea',
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
    gap: 8,
  },
  guidanceHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  guidanceTitle: { fontSize: 14, fontWeight: '800', color: '#193d33' },
  guidanceItem: { gap: 2 },
  guidanceMsg: { fontSize: 12, fontWeight: '700', color: '#193d33' },
  guidanceSug: { fontSize: 12, lineHeight: 17, color: '#3b5449' },
  avgText: { fontSize: 12, fontWeight: '700', color: '#285d4c' },
  metricPills: { gap: 7, marginBottom: 14 },
  metricPill: {
    borderWidth: 1,
    borderColor: '#dde5d9',
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 5,
    backgroundColor: '#f9fbf7',
  },
  metricPillActive: { backgroundColor: '#193d33', borderColor: '#193d33' },
  metricPillText: { fontSize: 11, fontWeight: '600', color: '#3b5449' },
  metricPillTextActive: { color: '#d9edac', fontWeight: '700' },
  chartBox: { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 6, paddingTop: 10 },
  chartCol: { flex: 1, alignItems: 'center', height: '100%' },
  chartVal: { fontSize: 9, color: '#75877e', fontWeight: '600', marginBottom: 4 },
  chartBarWrap: { flex: 1, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  chartBar: { width: '65%', borderRadius: 5 },
  chartDay: { fontSize: 10, color: '#5c6f65', fontWeight: '600', marginTop: 6 },
  undoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#193d33',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  undoText: { flex: 1, color: '#ffffff', fontSize: 12, fontWeight: '600', marginRight: 10 },
  undoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#d9edac',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  undoBtnText: { fontSize: 12, fontWeight: '800', color: '#193d33' },
  emptyLog: { fontSize: 12, color: '#819088', fontStyle: 'italic', marginTop: 6 },
  logList: { marginTop: 10, gap: 10 },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9fbf7',
    borderWidth: 1,
    borderColor: '#e8ede5',
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  logInfo: { flex: 1, gap: 2 },
  mealTag: { alignSelf: 'flex-start', backgroundColor: '#e9f0df', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  mealTagText: { fontSize: 9, fontWeight: '800', color: '#285d4c', textTransform: 'uppercase' },
  logName: { fontSize: 13, fontWeight: '700', color: '#193d33', marginTop: 2 },
  logMeta: { fontSize: 11, color: '#687a70' },
  logActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  smallStep: { width: 26, height: 26, borderRadius: 7, backgroundColor: '#eef4ea', alignItems: 'center', justifyContent: 'center' },
  servingNum: { fontSize: 12, fontWeight: '700', color: '#193d33', minWidth: 20, textAlign: 'center' },
  deleteBtn: { padding: 6 },
})
