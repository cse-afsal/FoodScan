import { useEffect, useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { BackHandler, StyleSheet } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { AppHeader } from './src/components/AppHeader'
import { BottomNav, type TabKey } from './src/components/BottomNav'
import { HomePage } from './src/pages/HomePage'
import { PlaceholderPage } from './src/pages/PlaceholderPage'
import { ProductPage } from './src/pages/ProductPage'
import { ScannerPage } from './src/pages/ScannerPage'

type Screen =
  | { name: 'tabs' }
  | { name: 'scanner' }
  | { name: 'product'; barcode: string }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'tabs' })
  const [activeTab, setActiveTab] = useState<TabKey>('scan')

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen.name !== 'tabs') {
        setScreen({ name: 'tabs' })
        return true
      }
      if (activeTab !== 'scan') {
        setActiveTab('scan')
        return true
      }
      return false
    })
    return () => subscription.remove()
  }, [screen.name, activeTab])

  const showChrome = screen.name !== 'scanner'

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safeArea, screen.name === 'scanner' && styles.scannerSafeArea]}
        edges={['top', 'bottom']}
      >
        <StatusBar style={screen.name === 'scanner' ? 'light' : 'dark'} />
        {showChrome && <AppHeader />}

        {screen.name === 'scanner' && (
          <ScannerPage
            onClose={() => setScreen({ name: 'tabs' })}
            onScanned={(barcode) => setScreen({ name: 'product', barcode })}
          />
        )}

        {screen.name === 'product' && (
          <ProductPage
            barcode={screen.barcode}
            onBack={() => setScreen({ name: 'tabs' })}
            onSelectBarcode={(barcode) => setScreen({ name: 'product', barcode })}
          />
        )}

        {screen.name === 'tabs' && activeTab === 'scan' && (
          <HomePage
            onOpenScanner={() => setScreen({ name: 'scanner' })}
            onSelectBarcode={(barcode) => setScreen({ name: 'product', barcode })}
          />
        )}

        {screen.name === 'tabs' && activeTab === 'history' && (
          <PlaceholderPage
            title="Scan History"
            subtitle="Searchable scan history, favorites, and side-by-side product comparisons arrive in Phase 6."
          />
        )}

        {screen.name === 'tabs' && activeTab === 'insights' && (
          <PlaceholderPage
            title="Nutrition Insights"
            subtitle="Daily sugar, salt, and calorie tracking from your scanned foods arrives in Phase 5."
          />
        )}

        {screen.name === 'tabs' && activeTab === 'profile' && (
          <PlaceholderPage
            title="Dietary Profile"
            subtitle="Dietary preferences, allergen alerts, and custom avoided ingredients arrive in Phase 5."
          />
        )}

        {showChrome && (
          <BottomNav
            activeTab={activeTab}
            onSelectTab={(tab) => {
              setActiveTab(tab)
              setScreen({ name: 'tabs' })
            }}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8faf6' },
  scannerSafeArea: { backgroundColor: '#12271f' },
})
