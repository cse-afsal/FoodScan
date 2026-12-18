import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { HomePage } from './pages/HomePage'
import { ScannerPage } from './pages/ScannerPage'
import { ProductPage } from './pages/ProductPage'
import { SimplePage } from './pages/SimplePage'

export default function App() {
  const location = useLocation()
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  useEffect(() => {
    const handler = (event: Event) => { event.preventDefault(); setInstallPrompt(event as BeforeInstallPromptEvent) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])
  const install = async () => { if (!installPrompt) return; await installPrompt.prompt(); setInstallPrompt(null) }
  return <AppShell onInstall={installPrompt ? install : undefined}>
    <div key={location.pathname} className="page-transition">
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/scanner" element={<ScannerPage />} />
        <Route path="/product/:barcode" element={<ProductPage />} />
        <Route path="/history" element={<SimplePage page="History" />} />
        <Route path="/insights" element={<SimplePage page="Insights" />} />
        <Route path="/profile" element={<SimplePage page="Profile" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  </AppShell>
}

interface BeforeInstallPromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> }
