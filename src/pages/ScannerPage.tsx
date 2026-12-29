import { useRef, useState } from 'react'
import { BarcodeScanningResult, CameraType, CameraView, useCameraPermissions } from 'expo-camera'
import { ArrowLeft, Barcode, CameraOff, Flashlight, FlashlightOff, RefreshCw } from 'lucide-react-native'
import { ActivityIndicator, Pressable, StyleSheet, Text, Vibration, View } from 'react-native'
import { normalizeScannedCode } from '../utils/barcode'

interface ScannerPageProps {
  onClose: () => void
  onScanned: (barcode: string) => void
}

export function ScannerPage({ onClose, onScanned }: ScannerPageProps) {
  const [permission, requestPermission] = useCameraPermissions()
  const [facing, setFacing] = useState<CameraType>('back')
  const [torch, setTorch] = useState(false)
  const scannedLock = useRef(false)

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    if (scannedLock.current) return
    const code = normalizeScannedCode(result.data)
    if (!code) return
    scannedLock.current = true
    Vibration.vibrate(80)
    onScanned(code)
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.headerBtn} onPress={onClose} accessibilityRole="button">
          <ArrowLeft size={20} color="rgba(255,255,255,0.85)" />
          <Text style={styles.headerBtnText}>Close</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Scan a product</Text>
        <Pressable
          style={styles.headerBtn}
          onPress={() => setFacing((prev) => (prev === 'back' ? 'front' : 'back'))}
          accessibilityRole="button"
          accessibilityLabel="Flip camera"
        >
          <RefreshCw size={19} color="rgba(255,255,255,0.85)" />
        </Pressable>
      </View>

      <View style={styles.cameraArea}>
        {!permission ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#d9edac" />
            <Text style={styles.centerText}>Checking camera permission…</Text>
          </View>
        ) : !permission.granted ? (
          <View style={styles.permissionCard}>
            <CameraOff size={28} color="#d9edac" />
            <Text style={styles.permissionTitle}>Camera access needed</Text>
            <Text style={styles.permissionBody}>
              Allow camera access so FoodScan can read EAN-13, EAN-8, UPC-A, and UPC-E barcodes.
            </Text>
            <Pressable style={styles.permissionButton} onPress={() => void requestPermission()}>
              <Text style={styles.permissionButtonText}>Allow camera</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing={facing}
              enableTorch={torch}
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'],
              }}
              onBarcodeScanned={handleBarcodeScanned}
            />
            <View style={styles.overlay} pointerEvents="none">
              <View style={styles.scanFrame}>
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>
            </View>
          </>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerHint}>Place the barcode inside the frame</Text>
        <View style={styles.controls}>
          <Pressable
            style={styles.controlButton}
            onPress={() => setTorch((prev) => !prev)}
            accessibilityRole="button"
          >
            {torch ? <FlashlightOff size={19} color="#d9edac" /> : <Flashlight size={19} color="#ffffff" />}
            <Text style={[styles.controlText, torch && styles.controlTextActive]}>
              {torch ? 'Torch on' : 'Torch'}
            </Text>
          </Pressable>

          <Text style={styles.formatHint}>EAN-13 · EAN-8 · UPC</Text>

          <Pressable style={styles.controlButton} onPress={onClose} accessibilityRole="button">
            <Barcode size={19} color="#d9edac" />
            <Text style={styles.controlTextActive}>Type it in</Text>
          </Pressable>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#12271f' },
  header: {
    height: 60,
    paddingHorizontal: 18,
    backgroundColor: '#162d24',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6 },
  headerBtnText: { color: 'rgba(255,255,255,0.85)', fontSize: 14 },
  headerTitle: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  cameraArea: {
    flex: 1,
    backgroundColor: '#14211c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(7, 17, 13, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: '78%',
    maxWidth: 320,
    height: 180,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(217, 237, 172, 0.4)',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#d9edac',
  },
  topLeft: { top: -1, left: -1, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 18 },
  topRight: { top: -1, right: -1, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 18 },
  bottomLeft: { bottom: -1, left: -1, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 18 },
  bottomRight: { bottom: -1, right: -1, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 18 },
  centerBox: { alignItems: 'center', gap: 12 },
  centerText: { color: '#ffffff', fontSize: 13 },
  permissionCard: {
    width: '84%',
    maxWidth: 320,
    backgroundColor: 'rgba(18, 39, 31, 0.94)',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  permissionTitle: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  permissionBody: { color: 'rgba(255,255,255,0.72)', fontSize: 13, textAlign: 'center', lineHeight: 19 },
  permissionButton: {
    marginTop: 6,
    backgroundColor: '#d9edac',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  permissionButtonText: { color: '#193d33', fontSize: 13, fontWeight: '700' },
  footer: {
    backgroundColor: '#162d24',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
  },
  footerHint: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
    marginBottom: 16,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controlButton: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6 },
  controlText: { color: 'rgba(255,255,255,0.85)', fontSize: 12 },
  controlTextActive: { color: '#d9edac', fontSize: 12, fontWeight: '600' },
  formatHint: { color: 'rgba(255,255,255,0.45)', fontSize: 10, letterSpacing: 1 },
})
