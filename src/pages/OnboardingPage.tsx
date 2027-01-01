import { useState } from 'react'
import { ArrowRight, Check, ScanLine, ShieldCheck, Sparkles } from 'lucide-react-native'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useProfileStore } from '../store/profileStore'
import type { AllergyType, DietType } from '../types/profile'

const INTRO_SLIDES = [
  {
    icon: ScanLine,
    eyebrow: 'STEP 1 OF 3',
    title: 'Scan any packaged food',
    body: 'Point your Android camera at an EAN or UPC barcode — or type it in — to look up ingredients and nutrition in seconds.',
  },
  {
    icon: Sparkles,
    eyebrow: 'STEP 2 OF 3',
    title: 'Get a clear health verdict',
    body: 'We translate Nutri-Score, NOVA processing, sugar, salt, fat, and E-number additives into a 0–100 score with plain-English reasons.',
  },
  {
    icon: ShieldCheck,
    eyebrow: 'STEP 3 OF 3',
    title: 'Tailored to your rules',
    body: 'Set your diet, allergies, and avoided ingredients. Everything stays privately on your device.',
  },
]

const QUICK_DIETS: Array<{ key: DietType; label: string }> = [
  { key: 'none', label: 'No restriction' },
  { key: 'vegetarian', label: 'Vegetarian' },
  { key: 'vegan', label: 'Vegan' },
  { key: 'eggetarian', label: 'Eggetarian' },
  { key: 'jain', label: 'Jain' },
  { key: 'halal', label: 'Halal' },
  { key: 'kosher', label: 'Kosher' },
]

const QUICK_ALLERGIES: Array<{ key: AllergyType; label: string }> = [
  { key: 'nut', label: 'Tree Nuts' },
  { key: 'peanut', label: 'Peanut' },
  { key: 'dairy', label: 'Dairy' },
  { key: 'egg', label: 'Egg' },
  { key: 'soy', label: 'Soy' },
  { key: 'sesame', label: 'Sesame' },
  { key: 'shellfish', label: 'Shellfish' },
]

export function OnboardingPage() {
  const [step, setStep] = useState(0) // 0..2 = intro slides, 3 = quick profile setup
  const { profile, setDiet, toggleAllergy, completeOnboarding } = useProfileStore()

  if (step < 3) {
    const slide = INTRO_SLIDES[step]
    const Icon = slide.icon
    return (
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Text style={styles.brand}>foodscan</Text>
          <Pressable onPress={completeOnboarding}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.slideCard}>
          <View style={styles.iconCircle}>
            <Icon size={34} color="#193d33" />
          </View>
          <Text style={styles.eyebrow}>{slide.eyebrow}</Text>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.body}>{slide.body}</Text>
        </View>

        <View style={styles.dotsRow}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
          ))}
        </View>

        <Pressable style={styles.primaryBtn} onPress={() => setStep((s) => s + 1)}>
          <Text style={styles.primaryBtnText}>{step === 2 ? 'Set up my profile' : 'Next'}</Text>
          <ArrowRight size={18} color="#193d33" />
        </Pressable>
      </View>
    )
  }

  return (
    <ScrollView style={styles.setupScroll} contentContainerStyle={styles.setupContent}>
      <Text style={styles.eyebrow}>QUICK PROFILE SETUP</Text>
      <Text style={styles.setupTitle}>Any dietary rules or allergies?</Text>
      <Text style={styles.setupSub}>
        You can change these anytime in the Profile tab. Stored locally on your phone only.
      </Text>

      <Text style={styles.groupLabel}>Diet</Text>
      <View style={styles.chipGrid}>
        {QUICK_DIETS.map((d) => {
          const active = profile.diet === d.key
          return (
            <Pressable
              key={d.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setDiet(d.key)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{d.label}</Text>
            </Pressable>
          )
        })}
      </View>

      <Text style={[styles.groupLabel, { marginTop: 20 }]}>Allergies</Text>
      <View style={styles.chipGrid}>
        {QUICK_ALLERGIES.map((a) => {
          const active = profile.allergies.includes(a.key)
          return (
            <Pressable
              key={a.key}
              style={[styles.chip, active && styles.allergyActive]}
              onPress={() => toggleAllergy(a.key)}
            >
              <Text style={[styles.chipText, active && styles.allergyTextActive]}>{a.label}</Text>
            </Pressable>
          )
        })}
      </View>

      <Pressable style={[styles.primaryBtn, { marginTop: 28 }]} onPress={completeOnboarding}>
        <Check size={18} color="#193d33" />
        <Text style={styles.primaryBtnText}>Start Scanning</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#193d33',
    padding: 24,
    justifyContent: 'space-between',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontSize: 20, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
  skipText: { fontSize: 13, fontWeight: '600', color: 'rgba(217, 237, 172, 0.85)' },
  slideCard: { alignItems: 'center', paddingHorizontal: 8 },
  iconCircle: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: '#d9edac',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#9dcd5b', marginBottom: 8 },
  title: { fontSize: 27, fontWeight: '800', color: '#ffffff', textAlign: 'center', marginBottom: 12 },
  body: { fontSize: 14, lineHeight: 22, color: 'rgba(255,255,255,0.78)', textAlign: 'center' },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.25)' },
  dotActive: { width: 22, backgroundColor: '#d9edac' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#d9edac',
    borderRadius: 14,
    paddingVertical: 15,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '800', color: '#193d33' },
  setupScroll: { flex: 1, backgroundColor: '#f8faf6' },
  setupContent: { padding: 22, paddingBottom: 40 },
  setupTitle: { fontSize: 24, fontWeight: '800', color: '#193d33', marginBottom: 6 },
  setupSub: { fontSize: 13, lineHeight: 19, color: '#687a70', marginBottom: 22 },
  groupLabel: { fontSize: 13, fontWeight: '700', color: '#193d33', marginBottom: 10 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#dde5d9',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 13,
  },
  chipActive: { backgroundColor: '#193d33', borderColor: '#193d33' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#2b473c' },
  chipTextActive: { color: '#d9edac', fontWeight: '700' },
  allergyActive: { backgroundColor: '#b53d2d', borderColor: '#b53d2d' },
  allergyTextActive: { color: '#ffffff', fontWeight: '700' },
})
