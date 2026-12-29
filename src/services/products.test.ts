import { describe, expect, it, vi } from 'vitest'
import { lookupProduct, ProductLookupError } from './products'

const item = {
  status: 1,
  code: '5000159484695',
  product: {
    product_name: 'Orange juice',
    brands: 'Sun Farm',
    quantity: '1 L',
    image_front_url: 'https://example.com/juice.jpg',
    categories: 'Drinks, Juices',
    ingredients_text: '100% squeezed orange juice, vitamin C',
    nutriscore_grade: 'b',
    nova_group: 1,
    nutriments: {
      'energy-kcal_100g': 45,
      sugars_100g: 8.5,
      'saturated-fat_100g': 0,
      salt_100g: 0.01,
      fiber_100g: 0.2,
      proteins_100g: 0.7,
    },
    additives_tags: [],
    ingredients_analysis_tags: [],
  },
}

describe('product schema and lookup', () => {
  it('validates and normalizes product data including health verdict', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(item), { status: 200 }))
    const result = await lookupProduct('5000159484695', { fetcher })
    expect(result.kind).toBe('found')
    if (result.kind === 'found') {
      expect(result.product.name).toBe('Orange juice')
      expect(result.product.categories).toEqual(['Drinks', 'Juices'])
      expect(result.product.ingredientsText).toBe('100% squeezed orange juice, vitamin C')
      expect(result.product.healthVerdict?.verdict).toBe('Good Choice')
      expect(result.product.healthVerdict?.confidence).toBe('High')
    }
  })

  it('renders safe defaults and Low confidence for missing nutrition data', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 1, product: { image_front_url: 'not a url' } }), { status: 200 }),
    )
    const result = await lookupProduct('5000159484695', { fetcher })
    expect(result.kind).toBe('found')
    if (result.kind === 'found') {
      expect(result.product.name).toBe('Unnamed product')
      expect(result.product.image).toBeNull()
      expect(result.product.healthVerdict?.confidence).toBe('Low')
    }
  })

  it('returns not found cleanly when status is 0', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 0 }), { status: 200 }))
    await expect(lookupProduct('5000159484695', { fetcher })).resolves.toEqual({ kind: 'not-found' })
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('throws a network error after retries fail', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('Network down'))
    await expect(lookupProduct('5000159484695', { fetcher, retries: 1 })).rejects.toMatchObject({
      code: 'network',
    } satisfies Partial<ProductLookupError>)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('rejects an invalid barcode before a request', async () => {
    await expect(lookupProduct('123')).rejects.toMatchObject({
      code: 'invalid',
    } satisfies Partial<ProductLookupError>)
  })
})
