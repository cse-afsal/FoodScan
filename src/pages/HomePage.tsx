import { useEffect, useState } from 'react'
import { ArrowUpRight, Barcode, ChevronRight, Clock3, ScanLine, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { isValidBarcode } from '../lib/barcode'
import { useAppStore } from '../store/appStore'

export function HomePage() {
  const [barcode, setBarcode] = useState('')
  const navigate = useNavigate()
  const { lookup, lookupState, error, recent, loadRecent } = useAppStore()
  const cleaned = barcode.replace(/[\s-]/g, '')
  const valid = isValidBarcode(cleaned)
  useEffect(() => { void loadRecent() }, [loadRecent])
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (!valid) return; await lookup(cleaned); navigate(`/product/${cleaned}`) }
  return <div className="home-page">
    <div className="eyebrow"><span className="eyebrow-dot" /> YOUR FOOD, DECODED</div>
    <section className="hero-card">
      <div className="hero-copy"><div className="hero-kicker"><Sparkles size={14} /> Make a smarter pick</div><h1>Know what’s<br />in your <em>food.</em></h1><p>A little clarity for every aisle.</p><Link className="scan-cta" to="/scanner"><ScanLine size={19} /> Scan barcode <ArrowUpRight size={17} /></Link></div>
      <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="fruit fruit-one">◒</div><div className="fruit fruit-two">◕</div><div className="leaf-shape"/><div className="hero-barcode"><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/></div><span className="hero-art-caption">GOOD THINGS, INSIDE</span></div>
      <span className="hero-index">01 / 04</span>
    </section>
    <section className="manual-section"><div className="section-heading"><div><span className="eyebrow muted-eyebrow">NO CAMERA? NO PROBLEM</span><h2>Enter a barcode</h2></div><Barcode size={21} className="section-icon" /></div>
      <form className="manual-form" onSubmit={submit} noValidate><label className="sr-only" htmlFor="barcode">Barcode number</label><input id="barcode" inputMode="numeric" autoComplete="off" maxLength={18} placeholder="e.g. 5000159484695" value={barcode} onChange={(e) => setBarcode(e.target.value)} aria-invalid={barcode.length > 0 && !valid} /><button type="submit" disabled={!valid || lookupState === 'loading'} aria-label="Look up barcode"><ChevronRight size={22}/></button></form>
      <div className="form-foot"><span className={barcode && !valid ? 'field-error' : ''}>{barcode && !valid ? 'Check the digits and try again' : 'EAN-13 · EAN-8 · UPC-A · UPC-E'}</span><span>Check digit verified</span></div>
    </section>
    <section className="recent-section"><div className="section-heading compact"><div><span className="eyebrow muted-eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Recent scans</h2></div><Clock3 size={20} className="section-icon" /></div>
      {recent.length ? <div className="recent-strip">{recent.map((item) => <button className="recent-card" key={item.barcode} onClick={async () => { await lookup(item.barcode); navigate(`/product/${item.barcode}`) }}><span className="recent-image">{item.image ? <img src={item.image} alt="" /> : <Barcode size={23}/>}</span><span className="recent-name">{item.name}</span><span className="recent-brand">{item.brand || item.barcode}</span></button>)}</div> : <div className="empty-recent"><span className="empty-icon"><ScanLine size={18}/></span><div><strong>Your shelf is still empty</strong><p>Scanned products will show up here.</p></div></div>}
      {lookupState === 'error' && <p className="inline-error" role="alert">{error}</p>}
    </section>
    <div className="privacy-note"><span className="privacy-dot"/> Your scans stay on this device</div>
  </div>
}
