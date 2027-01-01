import { OctagonAlert } from 'lucide-react-native'
import { StyleSheet, Text, View } from 'react-native'
import type { ProfileConflict } from '../lib/profile/conflicts'

interface PersonalConflictsBannerProps {
  conflicts: ProfileConflict[]
}

export function PersonalConflictsBanner({ conflicts }: PersonalConflictsBannerProps) {
  if (conflicts.length === 0) return null

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`Personal profile warning: ${conflicts.map((c) => c.title).join(', ')}`}
    >
      <View style={styles.headerRow}>
        <OctagonAlert size={18} color="#ffffff" />
        <Text style={styles.title}>
          Profile Conflict{conflicts.length > 1 ? `s (${conflicts.length})` : ''}
        </Text>
      </View>

      <View style={styles.list}>
        {conflicts.map((c) => (
          <View key={c.id} style={styles.item}>
            <Text style={styles.itemTitle}>• {c.title}</Text>
            <Text style={styles.itemReason}>{c.reason}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#b53d2d',
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  list: {
    marginTop: 10,
    gap: 8,
  },
  item: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 10,
    padding: 10,
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  itemReason: {
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
  },
})
