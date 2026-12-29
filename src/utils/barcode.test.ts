import { describe, expect, it } from 'vitest'
import { isValidBarcode, normalizeScannedCode } from './barcode'

describe('barcode validation', () => {
  it('accepts valid EAN-13, EAN-8, UPC-A, and UPC-E codes', () => {
    expect(isValidBarcode('5000159484695')).toBe(true) // EAN-13
    expect(isValidBarcode('96385074')).toBe(true) // EAN-8
    expect(isValidBarcode('036000291452')).toBe(true) // UPC-A
    expect(isValidBarcode('04252614')).toBe(true) // UPC-E
  })

  it('rejects invalid check digits and non-numeric input', () => {
    expect(isValidBarcode('5000159484690')).toBe(false)
    expect(isValidBarcode('123')).toBe(false)
    expect(isValidBarcode('abc12345')).toBe(false)
  })

  it('normalizes scanned barcode strings', () => {
    expect(normalizeScannedCode(' 5000159484695 ')).toBe('5000159484695')
    expect(normalizeScannedCode('not-a-code')).toBeNull()
  })
})
