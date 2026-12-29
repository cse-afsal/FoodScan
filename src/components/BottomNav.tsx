import { Activity, Clock3, ScanLine, UserRound } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

export type TabKey = 'scan' | 'history' | 'insights' | 'profile'

interface BottomNavProps {
  activeTab: TabKey
  onSelectTab: (tab: TabKey) => void
}

const TABS: Array<{ key: TabKey; label: string; icon: typeof ScanLine }> = [
  { key: 'scan', label: 'Scan', icon: ScanLine },
  { key: 'history', label: 'History', icon: Clock3 },
  { key: 'insights', label: 'Insights', icon: Activity },
  { key: 'profile', label: 'Profile', icon: UserRound },
]

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <View style={styles.nav} accessibilityRole="tablist">
      {TABS.map(({ key, label, icon: Icon }) => {
        const active = activeTab === key
        return (
          <Pressable
            key={key}
            style={styles.item}
            onPress={() => onSelectTab(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
          >
            <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
              <Icon size={20} color={active ? '#193d33' : '#93a099'} strokeWidth={1.9} />
            </View>
            <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  nav: {
    height: 68,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(25, 61, 51, 0.08)',
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
  },
  item: {
    minWidth: 64,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    height: 29,
    width: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: '#e9f0df',
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: '#93a099',
  },
  labelActive: {
    color: '#193d33',
    fontWeight: '700',
  },
})
