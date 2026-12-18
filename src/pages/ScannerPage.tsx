import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader, IScannerControls, DecodeHintType, BarcodeFormat } from '@zxing/browser'
import { Html5Qrcode } from 'html5-qrcode'
import { ArrowLeft, Camera, CameraOff, Flashlight, FlashlightOff, RefreshCw } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { normalizeScannedCode } from '../lib/barcode'
import { useAppStore } from '../store/appStore'

export function ScannerPage() {
  const video = useRef<HTMLVideoElement>(null)
  const scannerRef = useRef<BrowserMultiFormatReader | null>(null)
  const controls = useRef<IScannerControls | null>(null)
  const [cameraState, setCameraState] = useState<'starting' | 'ready' | 'denied' | 'error'>('starting')
  const [facing, setFacing] = useState<'environment' | 'user'>('environment')
  const [torch, setTorch] = useState(false)
  const navigate = useNavigate()
  const lookup = useAppStore((s) => s.lookup)

  useEffect(() => {
    let active = true
    const hints = new Map<DecodeHintType, unknown>()
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E, BarcodeFormat.QR_CODE])
    const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 220, delayBetweenScanSuccess: 900 })
    scannerRef.current = reader
    void reader.decodeFromConstraints({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }, video.current!, async (result, _error, scanControls) => {
      controls.current = scanControls
      if (!active) return
      if (result) {
        const code = normalizeScannedCode(result.getText())
        if (!code) return
        active = false; controls.current?.stop()
        if ('vibrate' in navigator) navigator.vibrate(80)
        try { const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; const ctx = new AudioCtx(); const oscillator = ctx.createOscillator(); const gain = ctx.createGain(); oscillator.frequency.value = 880; gain.gain.value = 0.07; oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(); oscillator.stop(ctx.currentTime + .11); oscillator.onended = () => void ctx.close() } catch { /* haptic is enough */ }
        await lookup(code); navigate(`/product/${code}`)
      }
    }).then((scanControls) => { controls.current = scanControls; if (active) setCameraState('ready'); else scanControls.stop() }).catch((error: unknown) => {
      if (!active) return
      const name = error instanceof Error ? error.name : ''
      setCameraState(name === 'NotAllowedError' || name === 'PermissionDeniedError' ? 'denied' : 'error')
    })
    return () => { active = false; controls.current?.stop(); scannerRef.current?.reset() }
  }, [facing, lookup, navigate])

  const toggleTorch = async () => {
    const track = video.current?.srcObject instanceof MediaStream ? video.current.srcObject.getVideoTracks()[0] : null
    if (!track) return
    try { await track.applyConstraints({ advanced: [{ torch: !torch } as MediaTrackConstraintSet] }); setTorch(!torch) } catch { setTorch(false) }
  }
  const fallback = async () => {
    if (!video.current || !navigator.mediaDevices?.getUserMedia) { setCameraState('error'); return }
    try {
      const scanner = new Html5Qrcode('fallback-scanner', { verbose: false })
      await scanner.start({ facingMode: facing }, { fps: 10, qrbox: { width: 250, height: 170 }, formatsToSupport: [0, 1, 2, 3, 4] }, async (text) => {
        const code = normalizeScannedCode(text); if (!code) return
        await scanner.stop(); if ('vibrate' in navigator) navigator.vibrate(80); await lookup(code); navigate(`/product/${code}`)
      }, () => {})
      setCameraState('ready')
    } catch { setCameraState('error') }
  }

  return <div className="scanner-page"><header className="scanner-header"><Link to="/" className="scanner-back"><ArrowLeft size={20}/><span>Close</span></Link><span className="scanner-title">Scan a product</span><button className="flip-button" onClick={() => setFacing((value) => value === 'environment' ? 'user' : 'environment')} aria-label="Flip camera"><RefreshCw size={19}/></button></header>
    <div className="camera-view"><video ref={video} className="camera-video" muted playsInline/><div className="camera-shade"/><div className="scan-frame"><i/><i/><i/><i/><div className="scan-line"/></div><div id="fallback-scanner" className="fallback-scanner"/><div className="camera-center-message">{cameraState === 'starting' && <span className="camera-message"><span className="spinner light-spinner"/>Starting camera…</span>}{cameraState === 'denied' && <div className="camera-message permission-message"><CameraOff size={26}/><strong>Camera access is off</strong><span>Allow camera access in your browser settings, then try again. You can also enter the barcode manually.</span><button onClick={() => window.location.reload()}>Try camera again</button></div>}{cameraState === 'error' && <div className="camera-message permission-message"><Camera size={25}/><strong>Camera unavailable</strong><span>Check your browser permissions and use the manual entry option below.</span><button onClick={() => void fallback()}>Try backup scanner</button></div>}</div></div>
    <div className="scanner-footer"><p>Place the barcode inside the frame</p><div className="scanner-controls"><button onClick={() => void toggleTorch()} className={torch ? 'control-button selected' : 'control-button'} aria-label={torch ? 'Turn torch off' : 'Turn torch on'}>{torch ? <FlashlightOff size={19}/> : <Flashlight size={19}/>}<span>{torch ? 'Torch on' : 'Torch'}</span></button><span className="scanner-hint">EAN · UPC · QR</span><Link to="/" className="manual-link"><BarcodeIcon/><span>Type it in</span></Link></div></div>
  </div>
}
function BarcodeIcon() { return <span className="barcode-control">▥</span> }
