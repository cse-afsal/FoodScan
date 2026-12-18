import { describe, expect, it } from 'vitest'
import { isValidBarcode, normalizeScannedCode } from './barcode'

describe('barcode validation', () => {
  it('accepts known EAN-13 and UPC-A values', () => {
    expect(isValidBarcode('5000159484695')).toBe(true)
    expect(isValidBarcode('036000291452')).toBe(true)
  })
  it('rejects wrong check digits, unsupported lengths, and letters', () => {
    expect(isValidBarcode('5000159484694')).toBe(false)
    expect(isValidBarcode('12345')).toBe(false)
    expect(isValidBarcode('ABC0000000000')).toBe(false)
  })
  it('extracts a valid numeric barcode from a QR payload', () => {
    expect(normalizeScannedCode('https://example.org/item/5000159484695')).toBe('5000159484695')
    expect(normalizeScannedCode('hello world')).toBe(null)
  })
})
