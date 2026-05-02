import { z } from "zod";

export const ItemInputSchema = z.object({
  name: z.string().min(1).max(200),
  brand: z.string().min(1).max(120),
  description: z.string().max(4000).optional().nullable(),
  conditionTag: z.string().max(40).default("new"),
  measurements: z.string().max(2000).optional().nullable(),
  priceKzt: z.number().int().min(0).max(100_000_000),
  etaText: z.string().min(1).max(80),
  status: z.enum(["AVAILABLE", "SOLD_OUT", "HIDDEN"]).default("AVAILABLE"),
  sourceUrl: z.string().max(2000).optional().nullable(),
  tags: z.array(z.string().max(60)).max(20).default([]),
  categories: z.array(z.string().min(1).max(60)).max(10).default([]),
  sizes: z
    .array(
      z.object({
        label: z.string().min(1).max(40),
        available: z.boolean().default(true),
      })
    )
    .max(40)
    .default([]),
  photos: z
    .array(z.object({ url: z.string().url().max(1000) }))
    .max(8)
    .default([]),
});

export type ItemInput = z.infer<typeof ItemInputSchema>;
