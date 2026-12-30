import { useEffect, useState } from 'react'
import * as Linking from 'expo-linking'
import { Barcode, ExternalLink, Flag, Globe, MapPin, Package, ShieldCheck, Store, Tag, X } from 'lucide-react-native'
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { searchBrandProducts } from '../services/products'
import type { BrandProductSummary, Product } from '../types/product'

interface BrandDetailsCardProps {
  product: Product
  onSelectBarcode: (barcode: string) => void
}

const ISSUE_TYPES = [
  'Wrong ingredients list',
  'Wrong nutrition values',
  'Wrong product name or brand',
  'Outdated or wrong image',
  'Missing product details',
]

export function BrandDetailsCard({ product, onSelectBarcode }: BrandDetailsCardProps) {
  const [otherProducts, setOtherProducts] = useState<BrandProductSummary[]>([])
  const [reportOpen, setReportOpen] = useState(false)
  const [issueType, setIssueType] = useState(ISSUE_TYPES[0])
  const [issueNote, setIssueNote] = useState('')

  useEffect(() => {
    let active = true
    if (!product.brand) {
      setOtherProducts([])
      return
    }
    void searchBrandProducts(product.brand, product.barcode).then((items) => {
      if (active) setOtherProducts(items)
    })
    return () => {
      active = false
    }
  }, [product.brand, product.barcode])

  const openFoodFactsUrl = `https://world.openfoodfacts.org/product/${encodeURIComponent(product.barcode)}`
  const editUrl = `https://world.openfoodfacts.org/cgi/product.pl?type=edit&code=${encodeURIComponent(product.barcode)}`

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>BRAND, ORIGIN &amp; DETAILS</Text>

      {/* Indian-market Veg / Non-Veg & FSSAI indicators */}
      {(product.vegStatus || product.fssaiLicense) && (
        <View style={styles.indianRow}>
          {product.vegStatus && (
            <View style={styles.vegBadge}>
              <View
                style={[
                  styles.vegSquare,
                  { borderColor: product.vegStatus === 'non-veg' ? '#b53d2d' : '#1e7e34' },
                ]}
              >
                <View
                  style={[
                    styles.vegDot,
                    { backgroundColor: product.vegStatus === 'non-veg' ? '#b53d2d' : '#1e7e34' },
                  ]}
                />
              </View>
              <Text style={styles.vegText}>
                {product.vegStatus === 'vegan'
                  ? 'Vegan'
                  : product.vegStatus === 'veg'
                    ? 'Vegetarian'
                    : 'Non-Vegetarian'}
              </Text>
            </View>
          )}

          {product.fssaiLicense && (
            <View style={styles.fssaiBadge}>
              <ShieldCheck size={14} color="#285d4c" />
              <Text style={styles.fssaiText}>FSSAI Lic. {product.fssaiLicense}</Text>
            </View>
          )}
        </View>
      )}

      {!!product.brand && (
        <View style={styles.infoRow}>
          <Store size={15} color="#687a70" />
          <Text style={styles.infoText}>
            <Text style={styles.infoLabel}>Brand: </Text>
            {product.brand}
          </Text>
        </View>
      )}

      {product.countries && product.countries.length > 0 && (
        <View style={styles.infoRow}>
          <MapPin size={15} color="#687a70" />
          <Text style={styles.infoText}>
            <Text style={styles.infoLabel}>Countries sold: </Text>
            {product.countries.slice(0, 6).join(', ')}
          </Text>
        </View>
      )}

      {product.stores && product.stores.length > 0 && (
        <View style={styles.infoRow}>
          <Store size={15} color="#687a70" />
          <Text style={styles.infoText}>
            <Text style={styles.infoLabel}>Stores: </Text>
            {product.stores.slice(0, 5).join(', ')}
          </Text>
        </View>
      )}

      {(product.packaging?.length || product.packagingText) && (
        <View style={styles.infoRow}>
          <Package size={15} color="#687a70" />
          <Text style={styles.infoText}>
            <Text style={styles.infoLabel}>Packaging &amp; recycling: </Text>
            {product.packagingText || product.packaging?.join(', ')}
          </Text>
        </View>
      )}

      {product.labels && product.labels.length > 0 && (
        <View style={styles.labelsBlock}>
          <View style={styles.labelHead}>
            <Tag size={13} color="#687a70" />
            <Text style={styles.infoLabel}>Labels &amp; certifications</Text>
          </View>
          <View style={styles.pillRow}>
            {product.labels.slice(0, 8).map((label) => (
              <View key={label} style={styles.pill}>
                <Text style={styles.pillText}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {otherProducts.length > 0 && (
        <View style={styles.otherSection}>
          <Text style={styles.subEyebrow}>MORE FROM {product.brand.split(',')[0].toUpperCase()}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.otherStrip}>
            {otherProducts.map((item) => (
              <Pressable
                key={item.barcode}
                style={styles.otherCard}
                onPress={() => onSelectBarcode(item.barcode)}
              >
                <View style={styles.otherImgWrap}>
                  {item.image ? (
                    <Image source={{ uri: item.image }} style={styles.otherImg} resizeMode="contain" />
                  ) : (
                    <Barcode size={20} color="#a9b59e" />
                  )}
                </View>
                <Text style={styles.otherName} numberOfLines={2}>
                  {item.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.linksRow}>
        <Pressable style={styles.linkButton} onPress={() => void Linking.openURL(openFoodFactsUrl)}>
          <ExternalLink size={14} color="#1d493a" />
          <Text style={styles.linkButtonText}>Open Food Facts</Text>
        </Pressable>

        {product.website && (
          <Pressable style={styles.linkButton} onPress={() => void Linking.openURL(product.website!)}>
            <Globe size={14} color="#1d493a" />
            <Text style={styles.linkButtonText}>Product website</Text>
          </Pressable>
        )}

        <Pressable style={styles.reportButton} onPress={() => setReportOpen(true)}>
          <Flag size={14} color="#9c2f21" />
          <Text style={styles.reportButtonText}>Report an issue</Text>
        </Pressable>
      </View>

      <Modal visible={reportOpen} transparent animationType="slide" onRequestClose={() => setReportOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setReportOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Report wrong product data</Text>
              <Pressable onPress={() => setReportOpen(false)} accessibilityLabel="Close report form">
                <X size={20} color="#687a70" />
              </Pressable>
            </View>
            <Text style={styles.sheetSub}>
              Select what needs fixing. You will review and submit your edit directly on Open Food Facts.
            </Text>

            <View style={styles.issueOptions}>
              {ISSUE_TYPES.map((opt) => {
                const selected = issueType === opt
                return (
                  <Pressable
                    key={opt}
                    style={[styles.issueOption, selected && styles.issueOptionSelected]}
                    onPress={() => setIssueType(opt)}
                  >
                    <Text style={[styles.issueText, selected && styles.issueTextSelected]}>{opt}</Text>
                  </Pressable>
                )
              })}
            </View>

            <TextInput
              style={styles.noteInput}
              value={issueNote}
              onChangeText={setIssueNote}
              placeholder="Optional notes for yourself before editing…"
              placeholderTextColor="#9aa79f"
              multiline
            />

            <Pressable
              style={styles.submitEditBtn}
              onPress={() => {
                setReportOpen(false)
                void Linking.openURL(editUrl)
              }}
            >
              <Text style={styles.submitEditText}>Open Open Food Facts edit page</Text>
              <ExternalLink size={15} color="#ffffff" />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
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
  indianRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  vegBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f8faf6',
    borderWidth: 1,
    borderColor: '#e4ebe0',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  vegSquare: { width: 14, height: 14, borderWidth: 1.5, borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  vegDot: { width: 7, height: 7, borderRadius: 4 },
  vegText: { fontSize: 11, fontWeight: '700', color: '#193d33' },
  fssaiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#eef4ea',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  fssaiText: { fontSize: 11, fontWeight: '700', color: '#285d4c' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18, color: '#3b5449' },
  infoLabel: { fontWeight: '700', color: '#193d33', fontSize: 12 },
  labelsBlock: { marginTop: 6, gap: 7 },
  labelHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: { backgroundColor: '#f2f6ee', borderRadius: 14, paddingHorizontal: 9, paddingVertical: 4 },
  pillText: { fontSize: 11, color: '#395547', fontWeight: '600' },
  otherSection: { marginTop: 16 },
  subEyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, color: '#8b9991', marginBottom: 8 },
  otherStrip: { gap: 10 },
  otherCard: {
    width: 110,
    backgroundColor: '#f9fbf7',
    borderWidth: 1,
    borderColor: '#e8ede5',
    borderRadius: 12,
    padding: 8,
  },
  otherImgWrap: {
    height: 60,
    backgroundColor: '#f1f4ed',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    overflow: 'hidden',
  },
  otherImg: { width: '100%', height: '100%' },
  otherName: { fontSize: 11, fontWeight: '600', color: '#193d33' },
  linksRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f2f6ee',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  linkButtonText: { fontSize: 12, fontWeight: '700', color: '#1d493a' },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fdf2ef',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  reportButtonText: { fontSize: 12, fontWeight: '700', color: '#9c2f21' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(12,26,20,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 28,
    gap: 12,
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: '#193d33' },
  sheetSub: { fontSize: 12, lineHeight: 18, color: '#687a70' },
  issueOptions: { gap: 7 },
  issueOption: {
    borderWidth: 1,
    borderColor: '#e4ebe0',
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    backgroundColor: '#f9fbf7',
  },
  issueOptionSelected: { borderColor: '#193d33', backgroundColor: '#eef4ea' },
  issueText: { fontSize: 13, color: '#3b5449', fontWeight: '600' },
  issueTextSelected: { color: '#193d33', fontWeight: '700' },
  noteInput: {
    borderWidth: 1,
    borderColor: '#e4ebe0',
    borderRadius: 10,
    padding: 10,
    minHeight: 68,
    fontSize: 13,
    color: '#193d33',
    textAlignVertical: 'top',
  },
  submitEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1d493a',
    borderRadius: 11,
    paddingVertical: 13,
  },
  submitEditText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
})
