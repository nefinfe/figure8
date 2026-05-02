import { prisma } from "./db";
import { Prisma } from "@prisma/client";

export type CatalogFilters = {
  category?: string;
  brand?: string;
  size?: string;
  min?: number;
  max?: number;
  includeSold?: boolean;
  includeHidden?: boolean;
  take?: number;
  skip?: number;
};

export async function listCatalogItems(f: CatalogFilters = {}) {
  const where: Prisma.ItemWhereInput = {};
  if (!f.includeHidden) {
    where.status = f.includeSold
      ? { in: ["AVAILABLE", "SOLD_OUT"] }
      : "AVAILABLE";
  }
  if (f.category) {
    where.categories = { some: { slug: f.category } };
  }
  if (f.brand) {
    where.brand = { equals: f.brand, mode: "insensitive" };
  }
  if (f.size) {
    where.sizes = { some: { label: f.size, available: true } };
  }
  if (f.min || f.max) {
    where.priceKzt = {};
    if (f.min) where.priceKzt.gte = f.min;
    if (f.max) where.priceKzt.lte = f.max;
  }
  return prisma.item.findMany({
    where,
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: f.take,
    skip: f.skip,
    include: {
      photos: { orderBy: { order: "asc" }, take: 1 },
      categories: true,
    },
  });
}

export async function getDistinctBrands(): Promise<string[]> {
  const rows = await prisma.item.findMany({
    where: { status: { in: ["AVAILABLE", "SOLD_OUT"] } },
    select: { brand: true },
    distinct: ["brand"],
    orderBy: { brand: "asc" },
  });
  return rows.map((r) => r.brand).filter(Boolean);
}

export async function getDistinctSizes(): Promise<string[]> {
  const rows = await prisma.itemSize.findMany({
    where: { available: true, item: { status: "AVAILABLE" } },
    select: { label: true },
    distinct: ["label"],
    orderBy: { label: "asc" },
  });
  return rows.map((r) => r.label);
}

export async function getCategoriesWithCounts() {
  const cats = await prisma.category.findMany({
    orderBy: { order: "asc" },
    include: {
      _count: {
        select: {
          items: { where: { status: "AVAILABLE" } },
        },
      },
    },
  });
  return cats.map((c) => ({
    slug: c.slug,
    name: c.name,
    count: c._count.items,
  }));
}

export async function getFavoriteIdSet(userId: string): Promise<Set<string>> {
  const favs = await prisma.favorite.findMany({
    where: { userId },
    select: { itemId: true },
  });
  return new Set(favs.map((f) => f.itemId));
}

export async function getItemBySlug(slug: string) {
  return prisma.item.findUnique({
    where: { slug },
    include: {
      photos: { orderBy: { order: "asc" } },
      sizes: { orderBy: { order: "asc" } },
      categories: true,
    },
  });
}
