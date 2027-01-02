import { useMemo, useState } from 'react'
import { Lock, Plus, RotateCcw, ShieldAlert, X } from 'lucide-react-native'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useProfileStore } from '../store/profileStore'
import { useTrackingStore } from '../store/trackingStore'
import {
  KNOWN_AVOID_SUGGESTIONS,
  type AllergyType,
  type DietType,
  type HealthFocus,
} from '../types/profile'

const DIET_OPTIONS: Array<{ key: DietType; label: string; hint?: string }> = [
  { key: 'none', label: 'No restriction' },
  { key: 'vegetarian', label: 'Vegetarian' },
  { key: 'vegan', label: 'Vegan' },
  { key: 'eggetarian', label: 'Eggetarian' },
  { key: 'jain', label: 'Jain', hint: 'No onion, garlic, or root veg' },
  { key: 'halal', label: 'Halal' },
  { key: 'kosher', label: 'Kosher' },
]

const HEALTH_OPTIONS: Array<{ key: HealthFocus; label: string }> = [
  { key: 'diabetes_friendly', label: 'Diabetes-friendly (low sugar)' },
  { key: 'low_sodium', label: 'Low sodium' },
  { key: 'heart_healthy', label: 'Heart-healthy (low sat fat)' },
  { key: 'gluten_free', label: 'Gluten-free' },
  { key: 'lactose_free', label: 'Lactose-free' },
]

const ALLERGY_OPTIONS: Array<{ key: AllergyType; label: string }> = [
  { key: 'nut', label: 'Tree Nuts' },
  { key: 'peanut', label: 'Peanut' },
  { key: 'dairy', label: 'Dairy' },
  { key: 'egg', label: 'Egg' },
  { key: 'soy', label: 'Soy' },
  { key: 'sesame', label: 'Sesame' },
  { key: 'shellfish', label: 'Shellfish' },
]

export function ProfilePage() {
  const {
    profile,
    setDiet,
    toggleHealthFocus,
    toggleAllergy,
    addCustomAvoid,
    removeCustomAvoid,
    setReferenceStandard,
    setUnits,
    reopenOnboarding,
  } = useProfileStore()

  const { setCustomTargets, resetCustomTargets, getEffectiveTargets } = useTrackingStore()
  const targets = getEffectiveTargets(profile.referenceStandard)

  const [avoidInput, setAvoidInput] = useState('')

  const suggestions = useMemo(() => {
    const q = avoidInput.trim().toLowerCase()
    if (!q) return []
    return KNOWN_AVOID_SUGGESTIONS.filter(
      (s) =>
        s.toLowerCase().includes(q) &&
        !profile.customAvoid.some((c) => c.toLowerCase() === s.toLowerCase()),
    ).slice(0, 5)
  }, [avoidInput, profile.customAvoid])

  const handleAddCustom = (term: string) => {
    if (!term.trim()) return
    addCustomAvoid(term)
    setAvoidInput('')
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>PERSONALIZATION</Text>
      <Text style={styles.pageTitle}>Dietary Profile</Text>

      <View style={styles.privacyBanner}>
        <Lock size={15} color="#285d4c" />
        <Text style={styles.privacyText}>
          Your profile is stored locally on this device only. Nothing is uploaded or shared.
        </Text>
      </View>

      {/* Diet */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Diet</Text>
        <View style={styles.chipGrid}>
          {DIET_OPTIONS.map((opt) => {
            const active = profile.diet === opt.key
            return (
              <Pressable
                key={opt.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setDiet(opt.key)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                {opt.hint && (
                  <Text style={[styles.chipHint, active && styles.chipHintActive]}>{opt.hint}</Text>
                )}
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* Health Focus */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Health Focus</Text>
        <View style={styles.chipGrid}>
          {HEALTH_OPTIONS.map((opt) => {
            const active = profile.healthFocus.includes(opt.key)
            return (
              <Pressable
                key={opt.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleHealthFocus(opt.key)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: active }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* Allergies */}
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <ShieldAlert size={16} color="#b53d2d" />
          <Text style={styles.cardTitle}>Allergies</Text>
        </View>
        <View style={styles.chipGrid}>
          {ALLERGY_OPTIONS.map((opt) => {
            const active = profile.allergies.includes(opt.key)
            return (
              <Pressable
                key={opt.key}
                style={[styles.chip, active && styles.allergyChipActive]}
                onPress={() => toggleAllergy(opt.key)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: active }}
              >
                <Text style={[styles.chipText, active && styles.allergyChipTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* Custom Avoid List */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Custom Avoid List</Text>
        <Text style={styles.cardSub}>
          Add any ingredient or additive (e.g., palm oil, MSG, aspartame).
        </Text>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={avoidInput}
            onChangeText={setAvoidInput}
            placeholder="Type an ingredient to avoid…"
            placeholderTextColor="#9aa79f"
            onSubmitEditing={() => handleAddCustom(avoidInput)}
            returnKeyType="done"
          />
          <Pressable
            style={[styles.addBtn, !avoidInput.trim() && styles.addBtnDisabled]}
            onPress={() => handleAddCustom(avoidInput)}
            disabled={!avoidInput.trim()}
            accessibilityLabel="Add avoided ingredient"
          >
            <Plus size={18} color="#ffffff" />
          </Pressable>
        </View>

        {suggestions.length > 0 && (
          <View style={styles.suggestionsBox}>
            {suggestions.map((s) => (
              <Pressable key={s} style={styles.suggestionRow} onPress={() => handleAddCustom(s)}>
                <Text style={styles.suggestionText}>{s}</Text>
                <Plus size={14} color="#285d4c" />
              </Pressable>
            ))}
          </View>
        )}

        {profile.customAvoid.length > 0 && (
          <View style={[styles.chipGrid, { marginTop: 12 }]}>
            {profile.customAvoid.map((term) => (
              <Pressable
                key={term}
                style={styles.avoidChip}
                onPress={() => removeCustomAvoid(term)}
                accessibilityLabel={`Remove ${term}`}
              >
                <Text style={styles.avoidChipText}>{term}</Text>
                <X size={13} color="#9c2f21" />
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Reference Standard & Units */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Nutrition &amp; Units</Text>

        <Text style={styles.subLabel}>Daily Value Reference</Text>
        <View style={styles.segmentRow}>
          {(['WHO', 'FDA'] as const).map((std) => {
            const active = profile.referenceStandard === std
            return (
              <Pressable
                key={std}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                onPress={() => setReferenceStandard(std)}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {std} Guidelines
                </Text>
              </Pressable>
            )
          })}
        </View>

        <Text style={[styles.subLabel, { marginTop: 14 }]}>Units</Text>
        <View style={styles.segmentRow}>
          {([
            { key: 'metric', label: 'Metric (g, ml)' },
            { key: 'us', label: 'US (oz, fl oz)' },
          ] as const).map((u) => {
            const active = profile.units === u.key
            return (
              <Pressable
                key={u.key}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                onPress={() => setUnits(u.key)}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{u.label}</Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* Daily Nutrition Targets */}
      <View style={styles.card}>
        <View style={styles.targetHeader}>
          <Text style={styles.cardTitle}>Daily Nutrition Targets</Text>
          <Pressable onPress={resetCustomTargets}>
            <Text style={styles.resetText}>Reset to {profile.referenceStandard}</Text>
          </Pressable>
        </View>
        <Text style={styles.cardSub}>
          Customize your daily limits for the Nutrition Insights dashboard.
        </Text>

        <View style={styles.targetsGrid}>
          {([
            { key: 'calories', label: 'Calories (kcal)' },
            { key: 'sugar', label: 'Sugar (g)' },
            { key: 'sodium', label: 'Sodium (mg)' },
            { key: 'saturatedFat', label: 'Sat Fat (g)' },
            { key: 'protein', label: 'Protein (g)' },
          ] as const).map((field) => (
            <View key={field.key} style={styles.targetField}>
              <Text style={styles.targetLabel}>{field.label}</Text>
              <TextInput
                style={styles.targetInput}
                keyboardType="number-pad"
                value={String(targets[field.key])}
                onChangeText={(txt) => {
                  const num = Number(txt.replace(/[^0-9]/g, ''))
                  if (Number.isFinite(num) && num > 0) {
                    setCustomTargets({ [field.key]: num })
                  }
                }}
              />
            </View>
          ))}
        </View>
      </View>

      <Pressable style={styles.onboardingBtn} onPress={reopenOnboarding}>
        <RotateCcw size={15} color="#285d4c" />
        <Text style={styles.onboardingBtnText}>View App Intro &amp; Setup</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8faf6' },
  content: { padding: 20, paddingBottom: 36 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#49705b' },
  pageTitle: { fontSize: 26, fontWeight: '800', color: '#193d33', marginTop: 4, marginBottom: 14 },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#eef4ea',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  privacyText: { flex: 1, fontSize: 12, lineHeight: 17, color: '#285d4c', fontWeight: '600' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e8ede5',
    padding: 16,
    marginBottom: 14,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#193d33', marginBottom: 8 },
  cardSub: { fontSize: 12, color: '#75877e', marginBottom: 10 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#dde5d9',
    backgroundColor: '#f9fbf7',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  chipActive: { backgroundColor: '#193d33', borderColor: '#193d33' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#2b473c' },
  chipTextActive: { color: '#d9edac', fontWeight: '700' },
  chipHint: { fontSize: 10, color: '#75877e', marginTop: 2 },
  chipHintActive: { color: 'rgba(217, 237, 172, 0.8)' },
  allergyChipActive: { backgroundColor: '#b53d2d', borderColor: '#b53d2d' },
  allergyChipTextActive: { color: '#ffffff', fontWeight: '700' },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#dde5d9',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#193d33',
    backgroundColor: '#f9fbf7',
  },
  addBtn: {
    height: 44,
    width: 44,
    borderRadius: 10,
    backgroundColor: '#1d493a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: { backgroundColor: '#cfd9cc' },
  suggestionsBox: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#e4ebe0',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f5ef',
  },
  suggestionText: { fontSize: 13, color: '#193d33', fontWeight: '600' },
  avoidChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fdf2ef',
    borderWidth: 1,
    borderColor: '#f0c0b5',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  avoidChipText: { fontSize: 12, fontWeight: '700', color: '#9c2f21' },
  subLabel: { fontSize: 12, fontWeight: '600', color: '#5c6f65', marginBottom: 8 },
  segmentRow: { flexDirection: 'row', gap: 8 },
  segmentBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#dde5d9',
    backgroundColor: '#f9fbf7',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  segmentBtnActive: { backgroundColor: '#193d33', borderColor: '#193d33' },
  segmentText: { fontSize: 12, fontWeight: '700', color: '#3b5449' },
  segmentTextActive: { color: '#d9edac' },
  onboardingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  onboardingBtnText: { fontSize: 13, fontWeight: '700', color: '#285d4c' },
  targetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resetText: { fontSize: 12, fontWeight: '700', color: '#285d4c' },
  targetsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  targetField: { width: '47%', gap: 4 },
  targetLabel: { fontSize: 11, fontWeight: '600', color: '#5c6f65' },
  targetInput: {
    height: 40,
    borderWidth: 1,
    borderColor: '#dde5d9',
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 13,
    fontWeight: '700',
    color: '#193d33',
    backgroundColor: '#f9fbf7',
  },
})
