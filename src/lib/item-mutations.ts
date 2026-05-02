import { prisma } from "./db";
import { slugify } from "./format";
import type { ItemInput } from "./item-schema";

async function ensureCategories(slugs: string[]): Promise<{ id: string }[]> {
  const out: { id: string }[] = [];
  for (const raw of slugs) {
    const slug = slugify(raw);
    if (!slug) continue;
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      out.push({ id: existing.id });
    } else {
      const created = await prisma.category.create({
        data: { slug, name: raw },
      });
      out.push({ id: created.id });
    }
  }
  return out;
}

async function uniqueSlug(base: string, exceptId?: string): Promise<string> {
  let slug = base || "item";
  let n = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.item.findUnique({ where: { slug } });
    if (!existing || existing.id === exceptId) return slug;
    n++;
    slug = `${base}-${n}`;
    if (n > 200) return `${base}-${Date.now()}`;
  }
}

export async function createItem(input: ItemInput) {
  const slug = await uniqueSlug(slugify(input.name));
  const cats = await ensureCategories(input.categories);

  return prisma.item.create({
    data: {
      slug,
      name: input.name,
      brand: input.brand,
      description: input.description ?? null,
      conditionTag: input.conditionTag,
      measurements: input.measurements ?? null,
      priceKzt: input.priceKzt,
      etaText: input.etaText,
      status: input.status,
      sourceUrl: input.sourceUrl ?? null,
      tags: input.tags,
      categories: { connect: cats },
      sizes: {
        create: input.sizes.map((s, i) => ({
          label: s.label,
          available: s.available,
          order: i,
        })),
      },
      photos: {
        create: input.photos.map((p, i) => ({ url: p.url, order: i })),
      },
    },
  });
}

export async function updateItem(id: string, input: ItemInput) {
  const existing = await prisma.item.findUnique({
    where: { id },
    select: { id: true, name: true, slug: true },
  });
  if (!existing) throw new Error("not_found");

  const slug =
    existing.name === input.name
      ? existing.slug
      : await uniqueSlug(slugify(input.name), id);

  const cats = await ensureCategories(input.categories);

  // wipe and recreate sizes/photos for simplicity
  await prisma.$transaction([
    prisma.itemSize.deleteMany({ where: { itemId: id } }),
    prisma.itemPhoto.deleteMany({ where: { itemId: id } }),
    prisma.item.update({
      where: { id },
      data: {
        slug,
        name: input.name,
        brand: input.brand,
        description: input.description ?? null,
        conditionTag: input.conditionTag,
        measurements: input.measurements ?? null,
        priceKzt: input.priceKzt,
        etaText: input.etaText,
        status: input.status,
        sourceUrl: input.sourceUrl ?? null,
        tags: input.tags,
        categories: { set: cats },
        sizes: {
          create: input.sizes.map((s, i) => ({
            label: s.label,
            available: s.available,
            order: i,
          })),
        },
        photos: {
          create: input.photos.map((p, i) => ({ url: p.url, order: i })),
        },
      },
    }),
  ]);

  return prisma.item.findUnique({ where: { id } });
}
