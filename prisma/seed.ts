import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SAMPLE_ITEMS = [
  {
    slug: "stussy-8-ball-tee-bw",
    name: "Stüssy 8-Ball Tee",
    brand: "Stüssy",
    description:
      "Классическая футболка с легендарной графикой 8-Ball. Хлопок 100%, плотный покрой.",
    measurements: "Грудь: 56 см\nДлина: 72 см\nПлечо: 48 см",
    priceKzt: 28000,
    etaText: "2-3 недели",
    categories: ["streetwear", "archive"],
    sizes: ["S", "M", "L", "XL"],
    tags: ["new", "drop"],
    photos: [
      "https://picsum.photos/seed/vosem-stussy-1/800/1067",
      "https://picsum.photos/seed/vosem-stussy-2/800/1067",
    ],
  },
  {
    slug: "supreme-box-logo-archive",
    name: "Supreme Box Logo Tee",
    brand: "Supreme",
    description: "Архивная футболка Supreme с фирменным box logo.",
    measurements: "Грудь: 58 см\nДлина: 74 см",
    priceKzt: 95000,
    etaText: "3-4 недели",
    categories: ["archive", "streetwear"],
    sizes: ["M", "L"],
    tags: ["rare", "1of1"],
    photos: ["https://picsum.photos/seed/vosem-supreme-1/800/1067"],
  },
  {
    slug: "thrasher-skate-mag-hoodie",
    name: "Thrasher Skate Mag Hoodie",
    brand: "Thrasher",
    description: "Худи с принтом легендарного журнала Thrasher.",
    priceKzt: 42000,
    etaText: "2-3 недели",
    categories: ["sk8", "streetwear"],
    sizes: ["S", "M", "L", "XL"],
    tags: ["new"],
    photos: ["https://picsum.photos/seed/vosem-thrasher-1/800/1067"],
  },
  {
    slug: "polar-skate-co-deck",
    name: "Polar Skate Co. Deck 8.25",
    brand: "Polar",
    description: 'Дека Polar Skate Co. размер 8.25" с art-принтом.',
    priceKzt: 35000,
    etaText: "2 недели",
    categories: ["sk8"],
    sizes: ['8.0"', '8.25"', '8.5"'],
    tags: ["drop"],
    photos: ["https://picsum.photos/seed/vosem-polar-1/800/1067"],
  },
  {
    slug: "bronze56k-essential-tee",
    name: "Bronze 56K Essential Tee",
    brand: "Bronze 56K",
    description: "Базовая футболка от культового нью-йоркского скейт-бренда.",
    priceKzt: 32000,
    etaText: "2-3 недели",
    categories: ["sk8", "streetwear"],
    sizes: ["S", "M", "L"],
    tags: [],
    photos: ["https://picsum.photos/seed/vosem-bronze-1/800/1067"],
  },
  {
    slug: "cav-empt-archive-jacket",
    name: "Cav Empt Archive Jacket",
    brand: "Cav Empt",
    description: "Архивная куртка Cav Empt из коллекции 2018 года.",
    measurements: "Плечо: 52 см\nГрудь: 62 см\nДлина: 68 см\nРукав: 65 см",
    priceKzt: 180000,
    etaText: "4-6 недель",
    categories: ["archive"],
    sizes: ["M", "L"],
    tags: ["rare", "archive"],
    photos: ["https://picsum.photos/seed/vosem-cavempt-1/800/1067"],
  },
];

async function main() {
  console.log("→ Seeding categories...");
  for (const [i, cat] of [
    { slug: "sk8", name: "SK8" },
    { slug: "archive", name: "ARCHIVE" },
    { slug: "streetwear", name: "STREETWEAR" },
  ].entries()) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      create: { ...cat, order: i },
      update: { name: cat.name, order: i },
    });
  }

  console.log("→ Seeding settings...");
  await prisma.settings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton" },
    update: {},
  });

  console.log("→ Seeding items...");
  for (const item of SAMPLE_ITEMS) {
    const existing = await prisma.item.findUnique({ where: { slug: item.slug } });
    if (existing) {
      console.log(`  · ${item.slug} already exists, skipping`);
      continue;
    }
    const cats = await prisma.category.findMany({
      where: { slug: { in: item.categories } },
    });
    await prisma.item.create({
      data: {
        slug: item.slug,
        name: item.name,
        brand: item.brand,
        description: item.description,
        measurements: item.measurements ?? null,
        priceKzt: item.priceKzt,
        etaText: item.etaText,
        tags: item.tags,
        categories: { connect: cats.map((c) => ({ id: c.id })) },
        sizes: {
          create: item.sizes.map((label, i) => ({
            label,
            order: i,
            available: true,
          })),
        },
        photos: {
          create: item.photos.map((url, i) => ({ url, order: i })),
        },
      },
    });
    console.log(`  ✓ ${item.slug}`);
  }

  console.log("✓ Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
