import { useEffect } from 'react'
import { ArrowLeft, Barcode, RotateCcw, Sparkles } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { isValidBarcode } from '../lib/barcode'
import { useAppStore } from '../store/appStore'

export function ProductPage() {
  const { barcode = '' } = useParams()
  const { product, lookupState, error, lookup, clearLookup } = useAppStore()
  useEffect(() => { if (isValidBarcode(barcode) && lookupState === 'idle') void lookup(barcode); return () => { clearLookup() } }, [barcode]) // lookup begins on route entry
  if (lookupState === 'loading' || lookupState === 'idle') return <div className="result-page"><Link to="/" className="back-link"><ArrowLeft size={17}/> Back to scan</Link><div className="loading-card"><span className="spinner"/><p>Looking up your product…</p><span className="skeleton-line"/><span className="skeleton-line short"/></div></div>
  if (lookupState === 'error' || lookupState === 'invalid') return <div className="result-page"><Link to="/" className="back-link"><ArrowLeft size={17}/> Back to scan</Link><div className="state-card error-card"><span className="state-icon error-icon"><Barcode size={22}/></span><h1>{lookupState === 'invalid' ? 'Check that barcode' : 'Couldn’t connect'}</h1><p>{error || 'Check your connection and try again.'}</p><button className="primary-button" onClick={() => void lookup(barcode)}><RotateCcw size={17}/> Try again</button></div></div>
  if (lookupState === 'not-found') return <div className="result-page"><Link to="/" className="back-link"><ArrowLeft size={17}/> Back to scan</Link><div className="state-card"><span className="state-icon"><Barcode size={22}/></span><h1>Not in the database yet</h1><p>We couldn’t find a match for <strong>{barcode}</strong>. Double-check the digits or try another scan.</p><button className="primary-button" onClick={() => void lookup(barcode)}><RotateCcw size={17}/> Try again</button><span className="muted-helper">Adding products arrives in a future update.</span></div></div>
  if (!product) return null
  return <div className="result-page"><Link to="/" className="back-link"><ArrowLeft size={17}/> Back to scan</Link><div className="product-card"><div className="product-image">{product.image ? <img src={product.image} alt={product.name}/> : <span className="product-placeholder"><Barcode size={34}/></span>}<div className="product-status"><span/> PRODUCT FOUND</div></div><div className="product-info"><div className="eyebrow muted-eyebrow">A CLOSER LOOK</div><h1>{product.name}</h1>{product.brand && <p className="product-brand">{product.brand}</p>}<div className="product-meta">{product.quantity && <span>{product.quantity}</span>}<span>Barcode · {product.barcode}</span></div>{product.categories.length > 0 && <><div className="detail-divider"/><span className="eyebrow muted-eyebrow">CATEGORIES</span><div className="category-list">{product.categories.map((c) => <span key={c}>{c}</span>)}</div></>}<div className="coming-card"><Sparkles size={16}/><div><strong>Your food verdict is coming</strong><p>Nutrition insights and goal matching are next.</p></div></div></div></div></div>
}
