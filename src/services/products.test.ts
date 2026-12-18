import { describe, expect, it, vi } from 'vitest'
import { lookupProduct, ProductLookupError } from './products'

const item = { status: 1, code: '5000159484695', product: { product_name: 'Orange juice', brands: 'Sun Farm', quantity: '1 L', image_front_url: 'https://example.com/juice.jpg', categories: 'Drinks, Juices' } }

describe('product schema and lookup', () => {
  it('validates and normalizes product data', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(item), { status: 200 }))
    await expect(lookupProduct('5000159484695', { fetcher })).resolves.toMatchObject({ kind: 'found', product: { name: 'Orange juice', brand: 'Sun Farm', categories: ['Drinks', 'Juices'] } })
  })
  it('renders safe defaults for missing and malformed optional data', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 1, product: { image_front_url: 'not a url' } }), { status: 200 }))
    await expect(lookupProduct('5000159484695', { fetcher })).resolves.toMatchObject({ kind: 'found', product: { name: 'Unnamed product', brand: '', image: null, categories: [] } })
  })
  it('retries failed requests and returns not found cleanly', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 0 }), { status: 200 }))
    await expect(lookupProduct('5000159484695', { fetcher })).resolves.toEqual({ kind: 'not-found' })
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
  it('rejects an invalid barcode before a request', async () => {
    await expect(lookupProduct('123')).rejects.toMatchObject({ code: 'invalid' } satisfies Partial<ProductLookupError>)
  })
})
