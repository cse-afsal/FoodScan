import { useEffect, useMemo, useState } from 'react'
import * as Linking from 'expo-linking'
import { ArrowLeft, Barcode, Check, ExternalLink, PlusCircle, RotateCcw } from 'lucide-react-native'
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { AddToTodayModal } from '../components/AddToTodayModal'
import { AllergensBanner } from '../components/AllergensBanner'
import { BrandDetailsCard } from '../components/BrandDetailsCard'
import { IngredientsSection } from '../components/IngredientsSection'
import { NutritionTable } from '../components/NutritionTable'
import { PersonalConflictsBanner } from '../components/PersonalConflictsBanner'
import { ScoresBadgesCard } from '../components/ScoresBadgesCard'
import { VerdictCard } from '../components/VerdictCard'
import { useBarcodeLookup } from '../hooks/useBarcodeLookup'
import { extractAllergens } from '../lib/ingredients/allergens'
import { evaluateProfileConflicts } from '../lib/profile/conflicts'
import { useProfileStore } from '../store/profileStore'

interface ProductPageProps {
  barcode: string
  onBack: () => void
  onSelectBarcode: (barcode: string) => void
}

export function ProductPage({ barcode, onBack, onSelectBarcode }: ProductPageProps) {
  const { product, lookupState, error, lookup, clearLookup } = useBarcodeLookup()
  const profile = useProfileStore((s) => s.profile)
  const [logOpen, setLogOpen] = useState(false)
  const [addedBanner, setAddedBanner] = useState(false)

  const allergenResult = useMemo(() => {
    if (!product) return null
    return extractAllergens({
      allergensTags: product.allergensTags,
      allergensText: product.allergensText,
      tracesTags: product.tracesTags,
      tracesText: product.tracesText,
      ingredientsText: product.ingredientsText,
    })
  }, [product])

  const profileEval = useMemo(() => {
    if (!product) return null
    return evaluateProfileConflicts(product, profile)
  }, [product, profile])

  useEffect(() => {
    void lookup(barcode)
    return () => {
      clearLookup()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [barcode])

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable style={styles.backLink} onPress={onBack} accessibilityRole="button">
        <ArrowLeft size={17} color="#687a70" />
        <Text style={styles.backLinkText}>Back to scan</Text>
      </Pressable>

      {(lookupState === 'loading' || lookupState === 'idle') && (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color="#47764e" />
          <Text style={styles.loadingText}>Looking up your product…</Text>
        </View>
      )}

      {(lookupState === 'error' || lookupState === 'invalid') && (
        <View style={styles.stateCard}>
          <View style={[styles.stateIcon, styles.errorIcon]}>
            <Barcode size={24} color="#b55740" />
          </View>
          <Text style={styles.stateTitle}>
            {lookupState === 'invalid' ? 'Check that barcode' : 'Couldn’t connect'}
          </Text>
          <Text style={styles.stateBody}>
            {error || 'Check your connection and try again.'}
          </Text>
          <View style={styles.stateActions}>
            {lookupState === 'invalid' ? (
              <Pressable style={styles.primaryButton} onPress={onBack}>
                <Text style={styles.primaryButtonText}>Try manual entry</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.primaryButton} onPress={() => void lookup(barcode)}>
                <RotateCcw size={16} color="#ffffff" />
                <Text style={styles.primaryButtonText}>Try again</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}

      {lookupState === 'not-found' && (
        <View style={styles.stateCard}>
          <View style={styles.stateIcon}>
            <Barcode size={24} color="#52724c" />
          </View>
          <Text style={styles.stateTitle}>Not in the database yet</Text>
          <Text style={styles.stateBody}>
            We couldn’t find a match for <Text style={styles.bold}>{barcode}</Text>. Try manual entry or contribute this product to Open Food Facts.
          </Text>
          <View style={styles.stateActions}>
            <Pressable style={styles.primaryButton} onPress={onBack}>
              <Text style={styles.primaryButtonText}>Try manual entry</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => void lookup(barcode)}>
              <RotateCcw size={15} color="#1d493a" />
              <Text style={styles.secondaryButtonText}>Try again</Text>
            </Pressable>
          </View>
          <Pressable
            style={styles.contributeLink}
            onPress={() =>
              void Linking.openURL(
                `https://world.openfoodfacts.org/cgi/product.pl?type=add&code=${encodeURIComponent(barcode)}`,
              )
            }
          >
            <Text style={styles.contributeText}>Add product to Open Food Facts</Text>
            <ExternalLink size={14} color="#285d4c" />
          </Pressable>
        </View>
      )}

      {lookupState === 'found' && product && (
        <>
          {profileEval && <PersonalConflictsBanner conflicts={profileEval.conflicts} />}
          {allergenResult && <AllergensBanner result={allergenResult} />}

          <Pressable
            style={styles.addTodayBtn}
            onPress={() => setLogOpen(true)}
            accessibilityRole="button"
          >
            {addedBanner ? <Check size={17} color="#d9edac" /> : <PlusCircle size={17} color="#d9edac" />}
            <Text style={styles.addTodayText}>
              {addedBanner ? 'Added to today’s log' : 'Add to today'}
            </Text>
          </Pressable>

          {product.healthVerdict && (
            <VerdictCard
              verdict={product.healthVerdict}
              personalizedNote={profileEval?.personalizedNote}
            />
          )}
          <View style={styles.productCard}>
          <View style={styles.productImageArea}>
            {product.image ? (
              <Image source={{ uri: product.image }} style={styles.productImage} resizeMode="contain" />
            ) : (
              <View style={styles.productPlaceholder}>
                <Barcode size={34} color="#b5c09f" />
              </View>
            )}
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusBadgeText}>PRODUCT FOUND</Text>
            </View>
          </View>

          <View style={styles.productInfo}>
            <Text style={styles.eyebrow}>A CLOSER LOOK</Text>
            <Text style={styles.productName}>{product.name}</Text>
            {!!product.brand && <Text style={styles.productBrand}>{product.brand}</Text>}

            <View style={styles.metaRow}>
              {!!product.quantity && (
                <View style={styles.pill}>
                  <Text style={styles.pillText}>{product.quantity}</Text>
                </View>
              )}
              <View style={styles.pill}>
                <Text style={styles.pillText}>Barcode · {product.barcode}</Text>
              </View>
            </View>

            {product.categories.length > 0 && (
              <>
                <View style={styles.divider} />
                <Text style={styles.eyebrow}>CATEGORIES</Text>
                <View style={styles.metaRow}>
                  {product.categories.map((category) => (
                    <View key={category} style={styles.pill}>
                      <Text style={styles.pillText}>{category}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            <View style={styles.divider} />
            <IngredientsSection
              ingredientsText={product.ingredientsText}
              additivesTags={product.additivesTags}
            />
          </View>
        </View>

        <View style={styles.spacer} />
        <ScoresBadgesCard
          nutriScoreGrade={product.nutriScoreGrade}
          ecoScoreGrade={product.ecoScoreGrade}
        />
        <NutritionTable
          nutriments={product.nutriments}
          servingSize={product.servingSize}
          servingQuantity={product.servingQuantity}
        />
        <BrandDetailsCard product={product} onSelectBarcode={onSelectBarcode} />
        <AddToTodayModal
          visible={logOpen}
          product={product}
          onClose={() => setLogOpen(false)}
          onAdded={() => setAddedBanner(true)}
        />
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8faf6' },
  content: { padding: 20, paddingBottom: 36 },
  backLink: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 16 },
  backLinkText: { color: '#687a70', fontSize: 13, fontWeight: '600' },
  loadingCard: {
    height: 240,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e8ede5',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: { color: '#849187', fontSize: 14 },
  stateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e8ede5',
    padding: 28,
    alignItems: 'center',
  },
  stateIcon: {
    height: 50,
    width: 50,
    borderRadius: 15,
    backgroundColor: '#edf3e5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  errorIcon: { backgroundColor: '#fbefea' },
  stateTitle: { fontSize: 21, fontWeight: '700', color: '#193d33', marginBottom: 8, textAlign: 'center' },
  stateBody: { fontSize: 13, lineHeight: 20, color: '#819088', textAlign: 'center', marginBottom: 18 },
  bold: { fontWeight: '700', color: '#193d33' },
  stateActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#1d493a',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  primaryButtonText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f7faf5',
    borderWidth: 1,
    borderColor: '#d7e1d4',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  secondaryButtonText: { color: '#1d493a', fontSize: 13, fontWeight: '600' },
  contributeLink: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 16 },
  contributeText: {
    color: '#285d4c',
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  productCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e8ede5',
    overflow: 'hidden',
  },
  productImageArea: {
    height: 220,
    backgroundColor: '#f2f5ef',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  productImage: { width: '75%', height: '85%' },
  productPlaceholder: {
    height: 82,
    width: 82,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#96c25f' },
  statusBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, color: '#6b826c' },
  productInfo: { padding: 20 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.4, color: '#8b9991' },
  productName: { fontSize: 23, fontWeight: '800', color: '#193d33', marginTop: 6 },
  productBrand: { fontSize: 14, color: '#79877f', marginTop: 4 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  pill: {
    borderWidth: 1,
    borderColor: '#e8ede5',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  pillText: { fontSize: 11, color: '#75837a' },
  divider: { height: 1, backgroundColor: '#eef1ec', marginVertical: 18 },
  spacer: { height: 14 },
  addTodayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#193d33',
    borderRadius: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  addTodayText: { color: '#d9edac', fontSize: 13, fontWeight: '700' },
  ingredientsText: { marginTop: 8, fontSize: 14, lineHeight: 22, color: '#2b473c' },
  ingredientsEmpty: { marginTop: 8, fontSize: 13, color: '#819088', fontStyle: 'italic' },
  comingCard: {
    marginTop: 20,
    backgroundColor: '#f2f6e9',
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  comingCopy: { flex: 1 },
  comingTitle: { fontSize: 12, fontWeight: '700', color: '#38533d' },
  comingBody: { fontSize: 11, color: '#8b9987', marginTop: 2 },
})
