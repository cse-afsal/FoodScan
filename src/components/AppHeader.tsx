import { Leaf } from 'lucide-react-native'
import { StyleSheet, Text, View } from 'react-native'

export function AppHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View style={styles.brandMark}>
          <Leaf size={18} color="#d9edac" />
        </View>
        <Text style={styles.brandText}>
          food<Text style={styles.brandLight}>scan</Text>
        </Text>
      </View>
      <View style={styles.statusDot} accessibilityLabel="Ready" />
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(25, 61, 51, 0.08)',
    backgroundColor: '#f8faf6',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandMark: {
    height: 30,
    width: 30,
    borderRadius: 10,
    backgroundColor: '#193d33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#193d33',
    letterSpacing: -0.5,
  },
  brandLight: {
    fontWeight: '500',
    color: '#75877e',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9dcd5b',
  },
})
