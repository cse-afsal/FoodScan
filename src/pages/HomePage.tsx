import { useEffect, useState } from 'react'
import { ArrowUpRight, Barcode, ChevronRight, Clock3, ScanLine, Sparkles } from 'lucide-react-native'
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useBarcodeLookup } from '../hooks/useBarcodeLookup'
import { isValidBarcode } from '../utils/barcode'

interface HomePageProps {
  onOpenScanner: () => void
  onSelectBarcode: (barcode: string) => void
}

export function HomePage({ onOpenScanner, onSelectBarcode }: HomePageProps) {
  const [barcode, setBarcode] = useState('')
  const { recent, loadRecent, lookupState } = useBarcodeLookup()
  const cleaned = barcode.replace(/[\s-]/g, '')
  const valid = isValidBarcode(cleaned)

  useEffect(() => {
    void loadRecent()
  }, [loadRecent])

  const submit = () => {
    if (!valid || lookupState === 'loading') return
    onSelectBarcode(cleaned)
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowDot} />
          <Text style={styles.eyebrow}>YOUR FOOD, DECODED</Text>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroKicker}>
            <Sparkles size={13} color="#d9edac" />
            <Text style={styles.heroKickerText}>Make a smarter pick</Text>
          </View>
          <Text style={styles.heroTitle}>
            Know what’s{'\n'}in your <Text style={styles.heroTitleAccent}>food.</Text>
          </Text>
          <Text style={styles.heroSubtitle}>A little clarity for every aisle.</Text>

          <Pressable
            style={({ pressed }) => [styles.scanCta, pressed && styles.pressed]}
            onPress={onOpenScanner}
            accessibilityRole="button"
            accessibilityLabel="Scan Barcode"
          >
            <ScanLine size={19} color="#193d33" />
            <Text style={styles.scanCtaText}>Scan Barcode</Text>
            <ArrowUpRight size={17} color="#193d33" />
          </Pressable>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.mutedEyebrow}>NO CAMERA? NO PROBLEM</Text>
              <Text style={styles.sectionTitle}>Enter a barcode</Text>
            </View>
            <Barcode size={21} color="#83958b" />
          </View>

          <View style={[styles.manualForm, barcode.length > 0 && !valid && styles.manualFormInvalid]}>
            <TextInput
              style={styles.input}
              value={barcode}
              onChangeText={setBarcode}
              placeholder="e.g. 5000159484695"
              placeholderTextColor="#adb7b0"
              keyboardType="number-pad"
              returnKeyType="search"
              onSubmitEditing={submit}
              maxLength={18}
              accessibilityLabel="Barcode number"
            />
            <Pressable
              style={[styles.submitButton, (!valid || lookupState === 'loading') && styles.submitDisabled]}
              onPress={submit}
              disabled={!valid || lookupState === 'loading'}
              accessibilityRole="button"
              accessibilityLabel="Look up barcode"
            >
              <ChevronRight size={22} color={valid ? '#ffffff' : '#9ba79e'} />
            </Pressable>
          </View>

          <View style={styles.formFoot}>
            <Text style={[styles.footText, barcode.length > 0 && !valid && styles.fieldError]}>
              {barcode.length > 0 && !valid
                ? 'Check the digits and try again'
                : 'EAN-13 · EAN-8 · UPC-A · UPC-E'}
            </Text>
            <Text style={styles.footText}>Check digit verified</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.mutedEyebrow}>PICK UP WHERE YOU LEFT OFF</Text>
              <Text style={styles.sectionTitle}>Recent scans</Text>
            </View>
            <Clock3 size={20} color="#83958b" />
          </View>

          {recent.length > 0 ? (
            <View style={styles.recentGrid}>
              {recent.map((item) => (
                <Pressable
                  key={item.barcode}
                  style={({ pressed }) => [styles.recentCard, pressed && styles.pressed]}
                  onPress={() => onSelectBarcode(item.barcode)}
                >
                  <View style={styles.recentImageWrap}>
                    {item.image ? (
                      <Image source={{ uri: item.image }} style={styles.recentImage} resizeMode="contain" />
                    ) : (
                      <Barcode size={23} color="#a9b59e" />
                    )}
                  </View>
                  <Text style={styles.recentName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.recentBrand} numberOfLines={1}>
                    {item.brand || item.barcode}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyRecent}>
              <View style={styles.emptyIcon}>
                <ScanLine size={18} color="#67815d" />
              </View>
              <View style={styles.emptyCopy}>
                <Text style={styles.emptyTitle}>Your shelf is still empty</Text>
                <Text style={styles.emptySubtitle}>Scanned products will show up here.</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.privacyRow}>
          <View style={styles.privacyDot} />
          <Text style={styles.privacyText}>Your scans stay on this device</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: '#f8faf6' },
  content: { padding: 20, paddingBottom: 36 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 12 },
  eyebrowDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#9dcd5b' },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, color: '#49705b' },
  heroCard: {
    borderRadius: 22,
    backgroundColor: '#1b4135',
    padding: 22,
    shadowColor: '#193d33',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  heroKicker: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(217, 237, 172, 0.32)',
  },
  heroKickerText: { fontSize: 11, fontWeight: '600', color: '#d9edac' },
  heroTitle: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    color: '#ffffff',
    marginTop: 16,
    marginBottom: 8,
    letterSpacing: -0.8,
  },
  heroTitleAccent: { color: '#d9edac' },
  heroSubtitle: { fontSize: 13, color: 'rgba(255, 255, 255, 0.7)', marginBottom: 20 },
  scanCta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#d9edac',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  scanCtaText: { fontSize: 14, fontWeight: '700', color: '#193d33' },
  pressed: { opacity: 0.85 },
  section: { marginTop: 26 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  mutedEyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.4, color: '#8b9991' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#213f34', marginTop: 3 },
  manualForm: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5ebe3',
    borderRadius: 12,
    paddingLeft: 14,
    paddingRight: 6,
  },
  manualFormInvalid: { borderColor: '#d48272' },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#193d33',
    paddingVertical: 8,
  },
  submitButton: {
    height: 39,
    width: 40,
    borderRadius: 9,
    backgroundColor: '#1d493a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitDisabled: { backgroundColor: '#dfe7dd' },
  formFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 2,
  },
  footText: { fontSize: 11, color: '#9ba69f' },
  fieldError: { color: '#b85342' },
  recentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  recentCard: {
    width: '31.5%',
    borderWidth: 1,
    borderColor: '#e9eee7',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 9,
  },
  recentImageWrap: {
    height: 62,
    borderRadius: 8,
    backgroundColor: '#f2f5ed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    overflow: 'hidden',
  },
  recentImage: { width: '100%', height: '100%' },
  recentName: { fontSize: 11, fontWeight: '700', color: '#193d33' },
  recentBrand: { fontSize: 10, color: '#909d95', marginTop: 2 },
  emptyRecent: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#dce5d9',
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  emptyIcon: {
    height: 36,
    width: 36,
    borderRadius: 10,
    backgroundColor: '#eff4e8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCopy: { flex: 1 },
  emptyTitle: { fontSize: 12, fontWeight: '700', color: '#193d33' },
  emptySubtitle: { fontSize: 11, color: '#98a39c', marginTop: 2 },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 28,
  },
  privacyDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#a9c983' },
  privacyText: { fontSize: 11, color: '#9aa59e' },
})
