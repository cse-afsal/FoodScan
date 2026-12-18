import { z } from 'zod'

export const ProductSchema = z.object({
  code: z.string().optional().default(''),
  product: z.object({
    product_name: z.string().nullish().transform((v) => v?.trim() || 'Unnamed product'),
    brands: z.string().nullish().transform((v) => v?.trim() || ''),
    quantity: z.string().nullish().transform((v) => v?.trim() || ''),
    image_front_url: z.string().url().nullish().catch(null),
    categories: z.string().nullish().transform((v) => v?.trim() || ''),
  }).passthrough().optional(),
  status: z.number().optional(),
}).passthrough()

export type Product = {
  barcode: string
  name: string
  brand: string
  quantity: string
  image: string | null
  categories: string[]
}

export type LookupResult = { kind: 'found'; product: Product } | { kind: 'not-found' }
