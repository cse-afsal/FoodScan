import { useState } from 'react'
import { Check, Minus, Plus, X } from 'lucide-react-native'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { extractPerServingNutrients } from '../lib/tracking/tracking'
import { useTrackingStore } from '../store/trackingStore'
import type { Product } from '../types/product'
import type { MealType } from '../types/tracking'

interface AddToTodayModalProps {
  visible: boolean
  product: Product
  onClose: () => void
  onAdded: () => void
}

const MEALS: Array<{ key: MealType; label: string }> = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'snack', label: 'Snack' },
  { key: 'dinner', label: 'Dinner' },
]

export function AddToTodayModal({ visible, product, onClose, onAdded }: AddToTodayModalProps) {
  const [mealType, setMealType] = useState<MealType>('snack')
  const [servings, setServings] = useState(1)
  const addMealEntry = useTrackingStore((s) => s.addMealEntry)

  const { nutrients, servingLabel } = extractPerServingNutrients(product)

  const handleSave = () => {
    addMealEntry(product, mealType, servings)
    onAdded()
    onClose()
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <Text style={styles.title}>Add to today’s log</Text>
            <Pressable onPress={onClose} accessibilityLabel="Close">
              <X size={20} color="#687a70" />
            </Pressable>
          </View>

          <Text style={styles.productName} numberOfLines={1}>
            {product.name}
          </Text>
          <Text style={styles.servingInfo}>1 serving = {servingLabel}</Text>

          <Text style={styles.label}>Meal</Text>
          <View style={styles.mealRow}>
            {MEALS.map((m) => {
              const active = mealType === m.key
              return (
                <Pressable
                  key={m.key}
                  style={[styles.mealChip, active && styles.mealChipActive]}
                  onPress={() => setMealType(m.key)}
                >
                  <Text style={[styles.mealText, active && styles.mealTextActive]}>{m.label}</Text>
                </Pressable>
              )
            })}
          </View>

          <Text style={styles.label}>Servings</Text>
          <View style={styles.stepperRow}>
            <Pressable
              style={styles.stepBtn}
              onPress={() => setServings((s) => Math.max(0.5, Number((s - 0.5).toFixed(2))))}
              accessibilityLabel="Decrease servings"
            >
              <Minus size={18} color="#193d33" />
            </Pressable>
            <Text style={styles.servingsVal}>{servings}</Text>
            <Pressable
              style={styles.stepBtn}
              onPress={() => setServings((s) => Math.min(20, Number((s + 0.5).toFixed(2))))}
              accessibilityLabel="Increase servings"
            >
              <Plus size={18} color="#193d33" />
            </Pressable>
          </View>

          <View style={styles.previewBox}>
            <Text style={styles.previewText}>
              {Math.round(nutrients.calories * servings)} kcal · {(nutrients.sugar * servings).toFixed(1)}g sugar ·{' '}
              {(nutrients.protein * servings).toFixed(1)}g protein
            </Text>
          </View>

          <Pressable style={styles.saveBtn} onPress={handleSave}>
            <Check size={17} color="#ffffff" />
            <Text style={styles.saveText}>Add to {mealType}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(12,26,20,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 28,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 18, fontWeight: '800', color: '#193d33' },
  productName: { fontSize: 14, fontWeight: '700', color: '#2b473c' },
  servingInfo: { fontSize: 12, color: '#75877e', marginTop: 2, marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '700', color: '#496157', marginBottom: 8 },
  mealRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  mealChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#dde5d9',
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: '#f9fbf7',
  },
  mealChipActive: { backgroundColor: '#193d33', borderColor: '#193d33' },
  mealText: { fontSize: 12, fontWeight: '600', color: '#2b473c' },
  mealTextActive: { color: '#d9edac', fontWeight: '700' },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 14,
  },
  stepBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#eef4ea',
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsVal: { fontSize: 22, fontWeight: '800', color: '#193d33', minWidth: 44, textAlign: 'center' },
  previewBox: {
    backgroundColor: '#f6f8f4',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  previewText: { fontSize: 12, fontWeight: '600', color: '#3b5449' },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1d493a',
    borderRadius: 12,
    paddingVertical: 14,
  },
  saveText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
})
