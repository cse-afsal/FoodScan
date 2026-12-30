import { useMemo, useState } from 'react'
import { ChevronRight, Info, Search, X } from 'lucide-react-native'
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import type { AdditiveEntry } from '../lib/ingredients/additives'
import {
  analyzeIngredients,
  type IngredientCategory,
  type ParsedIngredient,
} from '../lib/ingredients/parser'

interface IngredientsSectionProps {
  ingredientsText: string
  additivesTags: string[]
}

const CATEGORY_META: Record<IngredientCategory, { label: string; bg: string; color: string }> = {
  additive: { label: 'Additive', bg: '#eef1f6', color: '#394b63' },
  sweetener: { label: 'Sweetener', bg: '#f4ecfb', color: '#6b3fa0' },
  color: { label: 'Color', bg: '#fef2e4', color: '#a85a12' },
  preservative: { label: 'Preservative', bg: '#fdeaec', color: '#a82c3a' },
  emulsifier: { label: 'Emulsifier', bg: '#e8f3f1', color: '#1f6457' },
  palm_oil: { label: 'Palm oil', bg: '#fdebdf', color: '#a94816' },
  added_sugar: { label: 'Added sugar', bg: '#fdf3dc', color: '#94620d' },
  hidden_sugar: { label: 'Hidden sugar', bg: '#fcedda', color: '#9d4a11' },
}

type SheetSelection =
  | { kind: 'ingredient'; item: ParsedIngredient }
  | { kind: 'additive'; item: AdditiveEntry }
  | null

export function IngredientsSection({ ingredientsText, additivesTags }: IngredientsSectionProps) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<SheetSelection>(null)

  const analysis = useMemo(
    () => analyzeIngredients(ingredientsText, additivesTags),
    [ingredientsText, additivesTags],
  )

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return analysis.items
    return analysis.items.filter(
      (item) =>
        item.normalized.includes(q) ||
        (item.eNumber && item.eNumber.toLowerCase().includes(q)) ||
        item.categories.some((c) => CATEGORY_META[c].label.toLowerCase().includes(q)),
    )
  }, [analysis.items, query])

  const filteredAdditives = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return analysis.additives
    return analysis.additives.filter(
      (a) =>
        a.code.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.purpose.toLowerCase().includes(q),
    )
  }, [analysis.additives, query])

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>INGREDIENTS &amp; ADDITIVES</Text>
        {analysis.items.length > 0 && (
          <Text style={styles.countText}>{analysis.items.length} items</Text>
        )}
      </View>

      {(analysis.items.length > 0 || analysis.additives.length > 0) && (
        <View style={styles.searchBar}>
          <Search size={15} color="#819088" />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search ingredients or E-numbers…"
            placeholderTextColor="#a3afa8"
            accessibilityLabel="Search ingredients"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} accessibilityLabel="Clear search">
              <X size={15} color="#819088" />
            </Pressable>
          )}
        </View>
      )}

      {analysis.items.length === 0 ? (
        <Text style={styles.emptyText}>Ingredients list not provided for this product.</Text>
      ) : filteredItems.length === 0 ? (
        <Text style={styles.emptyText}>No ingredients match “{query}”.</Text>
      ) : (
        <View style={styles.list}>
          {filteredItems.map((item) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [styles.itemRow, pressed && styles.pressed]}
              onPress={() => setSelected({ kind: 'ingredient', item })}
              accessibilityRole="button"
              accessibilityLabel={`${item.name}. Tap for explanation.`}
            >
              <View style={styles.itemMain}>
                <Text style={styles.itemName}>{item.name}</Text>
                {item.categories.length > 0 && (
                  <View style={styles.tagRow}>
                    {item.eNumber && (
                      <View style={[styles.tag, { backgroundColor: '#193d33' }]}>
                        <Text style={[styles.tagText, { color: '#d9edac' }]}>{item.eNumber}</Text>
                      </View>
                    )}
                    {item.categories
                      .filter((c) => c !== 'additive' || !item.eNumber)
                      .map((cat) => (
                        <View
                          key={cat}
                          style={[styles.tag, { backgroundColor: CATEGORY_META[cat].bg }]}
                        >
                          <Text style={[styles.tagText, { color: CATEGORY_META[cat].color }]}>
                            {CATEGORY_META[cat].label}
                          </Text>
                        </View>
                      ))}
                  </View>
                )}
              </View>
              <ChevronRight size={16} color="#9aa79f" />
            </Pressable>
          ))}
        </View>
      )}

      {filteredAdditives.length > 0 && (
        <View style={styles.additivesBlock}>
          <Text style={styles.subEyebrow}>DETECTED ADDITIVES (E-NUMBERS)</Text>
          <View style={styles.additiveChips}>
            {filteredAdditives.map((additive) => (
              <Pressable
                key={additive.code}
                style={({ pressed }) => [styles.additiveCard, pressed && styles.pressed]}
                onPress={() => setSelected({ kind: 'additive', item: additive })}
                accessibilityRole="button"
              >
                <View style={styles.additiveTop}>
                  <Text style={styles.additiveCode}>{additive.code}</Text>
                  <Text style={styles.additiveName} numberOfLines={1}>
                    {additive.name}
                  </Text>
                </View>
                <Text style={styles.additivePurpose} numberOfLines={2}>
                  {additive.purpose}
                </Text>
                <Text style={styles.additiveSource} numberOfLines={1}>
                  Source: {additive.source}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Modal
        visible={selected !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setSelected(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <ScrollView bounces={false}>
              {selected?.kind === 'ingredient' && (
                <>
                  <View style={styles.sheetHeader}>
                    <Text style={styles.sheetTitle}>{selected.item.name}</Text>
                    <Pressable onPress={() => setSelected(null)} accessibilityLabel="Close details">
                      <X size={20} color="#687a70" />
                    </Pressable>
                  </View>

                  {selected.item.categories.length > 0 && (
                    <View style={styles.tagRow}>
                      {selected.item.categories.map((cat) => (
                        <View
                          key={cat}
                          style={[styles.tag, { backgroundColor: CATEGORY_META[cat].bg }]}
                        >
                          <Text style={[styles.tagText, { color: CATEGORY_META[cat].color }]}>
                            {CATEGORY_META[cat].label}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  <Text style={styles.sheetBody}>{selected.item.explanation}</Text>

                  <View style={styles.whyBox}>
                    <Text style={styles.whyLabel}>WHY IT MATTERS</Text>
                    <Text style={styles.whyText}>{selected.item.whyItMatters}</Text>
                  </View>

                  {selected.item.additiveInfo && (
                    <View style={styles.regBox}>
                      <Text style={styles.regLabel}>
                        REGULATORY NOTE{selected.item.additiveInfo.uncertain ? ' · UNCERTAIN' : ''}
                      </Text>
                      <Text style={styles.regText}>{selected.item.additiveInfo.regulatoryNote}</Text>
                      <Text style={styles.sourceText}>
                        Source: {selected.item.additiveInfo.source}
                      </Text>
                    </View>
                  )}
                </>
              )}

              {selected?.kind === 'additive' && (
                <>
                  <View style={styles.sheetHeader}>
                    <Text style={styles.sheetTitle}>
                      {selected.item.code} · {selected.item.name}
                    </Text>
                    <Pressable onPress={() => setSelected(null)} accessibilityLabel="Close details">
                      <X size={20} color="#687a70" />
                    </Pressable>
                  </View>

                  <Text style={styles.sheetBody}>{selected.item.purpose}</Text>

                  <View style={styles.whyBox}>
                    <Text style={styles.whyLabel}>WHY IT MATTERS</Text>
                    <Text style={styles.whyText}>{selected.item.whyItMatters}</Text>
                  </View>

                  <View style={styles.regBox}>
                    <View style={styles.regHeader}>
                      <Info size={13} color="#285d4c" />
                      <Text style={styles.regLabel}>
                        REGULATORY NOTE{selected.item.uncertain ? ' · UNCERTAIN' : ''}
                      </Text>
                    </View>
                    <Text style={styles.regText}>{selected.item.regulatoryNote}</Text>
                    <Text style={styles.sourceText}>Source: {selected.item.source}</Text>
                  </View>
                </>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { marginTop: 2 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.4, color: '#8b9991' },
  subEyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, color: '#8b9991', marginBottom: 8 },
  countText: { fontSize: 11, color: '#75877e', fontWeight: '600' },
  searchBar: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f6f8f4',
    borderWidth: 1,
    borderColor: '#e4ebe0',
    borderRadius: 10,
    paddingHorizontal: 11,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 13, color: '#193d33', paddingVertical: 4 },
  emptyText: { marginTop: 10, fontSize: 13, color: '#819088', fontStyle: 'italic' },
  list: { marginTop: 10, gap: 7 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9fbf7',
    borderWidth: 1,
    borderColor: '#ebf0e8',
    borderRadius: 11,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  pressed: { opacity: 0.78 },
  itemMain: { flex: 1, gap: 5 },
  itemName: { fontSize: 13, fontWeight: '600', color: '#193d33' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  tag: { borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  tagText: { fontSize: 10, fontWeight: '700' },
  additivesBlock: { marginTop: 18 },
  additiveChips: { gap: 8 },
  additiveCard: {
    backgroundColor: '#f4f7f1',
    borderWidth: 1,
    borderColor: '#e3eadf',
    borderRadius: 12,
    padding: 11,
    gap: 3,
  },
  additiveTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  additiveCode: {
    backgroundColor: '#193d33',
    color: '#d9edac',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  additiveName: { flex: 1, fontSize: 13, fontWeight: '700', color: '#193d33' },
  additivePurpose: { fontSize: 12, color: '#4c6358', marginTop: 2 },
  additiveSource: { fontSize: 10, color: '#7c8c83', marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(12, 26, 20, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 30,
    maxHeight: '78%',
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#d8e0d5',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  sheetTitle: { flex: 1, fontSize: 18, fontWeight: '800', color: '#193d33' },
  sheetBody: { fontSize: 14, lineHeight: 21, color: '#2b473c', marginTop: 10 },
  whyBox: {
    marginTop: 14,
    backgroundColor: '#f2f6e9',
    borderRadius: 12,
    padding: 12,
  },
  whyLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.1, color: '#4b6b3e', marginBottom: 4 },
  whyText: { fontSize: 13, lineHeight: 19, color: '#25402c' },
  regBox: {
    marginTop: 12,
    backgroundColor: '#f6f8f5',
    borderWidth: 1,
    borderColor: '#e4ebe0',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  regHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  regLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1, color: '#285d4c' },
  regText: { fontSize: 12, lineHeight: 18, color: '#3b5449' },
  sourceText: { fontSize: 11, color: '#75877e', marginTop: 3 },
})
