import "dotenv/config";
import { hashPassword } from "../src/infrastructure/security/password";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  CategoryType,
  PrismaClient,
  Segment,
  UserRole,
  UserStatus,
} from "../src/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL wajib tersedia untuk seed.");
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

async function main() {
  const passwordHash = await hashPassword("JelajahBareng2026!");
  const user = await prisma.user.upsert({
    where: { email: "demo@jelajahbareng.local" },
    update: {},
    create: {
      name: "Raka Penjelajah",
      email: "demo@jelajahbareng.local",
      passwordHash,
      emailVerified: new Date(),
      role: UserRole.MEMBER,
      status: UserStatus.ACTIVE,
      profile: {
        create: {
          username: "raka",
          displayName: "Raka Penjelajah",
          city: "Bandung",
          bio: "Senang mendaki dan berlari di jalur.",
        },
      },
      preferences: {
        create: {
          interests: ["pendakian", "trail-running", "komunitas-lokal"],
        },
      },
    },
  });
  const categoryDefinitions = [
    {
      name: "Pecinta Alam",
      slug: "pecinta-alam",
      type: CategoryType.PECINTA_ALAM,
      description:
        "Diskusi kegiatan alam bebas yang aman dan bertanggung jawab.",
    },
    {
      name: "Running",
      slug: "running",
      type: CategoryType.RUNNING,
      description: "Ruang pelari dari pemula hingga ultra.",
    },
    {
      name: "Regional",
      slug: "regional",
      type: CategoryType.REGIONAL,
      description: "Temukan komunitas dan kegiatan di daerahmu.",
    },
  ];
  const categories = new Map<string, string>();
  for (const [sortOrder, item] of categoryDefinitions.entries()) {
    const category = await prisma.category.upsert({
      where: { slug: item.slug },
      update: { ...item, sortOrder },
      create: { ...item, sortOrder },
    });
    categories.set(item.slug, category.id);
  }
  const forumDefinitions = [
    ...[
      "Pendakian Gunung",
      "Camping",
      "Hiking dan Trekking",
      "Panjat Tebing",
      "Susur Gua",
      "Rafting dan Aktivitas Air",
      "Survival dan Bushcraft",
      "Peralatan Outdoor",
      "Konservasi Alam",
      "Laporan Perjalanan",
      "Cari Teman Mendaki",
      "Info Cuaca dan Jalur",
    ].map((name) => ({
      name,
      category: "pecinta-alam",
      segment: Segment.PECINTA_ALAM,
    })),
    ...[
      "Road Running",
      "Trail Running",
      "Marathon",
      "Half Marathon",
      "Ultra Running",
      "Running untuk Pemula",
      "Program Latihan",
      "Nutrisi dan Recovery",
      "Cedera dan Pencegahan",
      "Sepatu dan Peralatan",
      "Review Event Lari",
      "Cari Teman Lari",
      "Komunitas Running Daerah",
    ].map((name) => ({ name, category: "running", segment: Segment.RUNNING })),
    ...[
      "Jakarta",
      "Bandung",
      "Bogor",
      "Yogyakarta",
      "Surabaya",
      "Bali",
      "Makassar",
      "Medan",
    ].map((name) => ({
      name,
      category: "regional",
      segment: Segment.PECINTA_ALAM,
    })),
  ];
  for (const item of forumDefinitions) {
    const slug = item.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    await prisma.forum.upsert({
      where: { slug },
      update: { categoryId: categories.get(item.category) },
      create: {
        ownerId: user.id,
        categoryId: categories.get(item.category),
        name: item.name,
        slug,
        description: `Forum ${item.name} untuk bertanya dan berbagi pengalaman komunitas.`,
        segment: item.segment,
      },
    });
  }
  const forum = await prisma.forum.upsert({
    where: { slug: "pendakian-dan-trail-running" },
    update: {},
    create: {
      ownerId: user.id,
      name: "Pendakian & Trail Running",
      slug: "pendakian-dan-trail-running",
      description:
        "Ruang berbagi jalur, pengalaman, dan persiapan kegiatan alam.",
      segment: Segment.PECINTA_ALAM,
    },
  });
  await prisma.thread.upsert({
    where: { slug: "jalur-ramah-pemula-sekitar-bandung" },
    update: {},
    create: {
      forumId: forum.id,
      authorId: user.id,
      title: "Jalur ramah pemula di sekitar Bandung",
      slug: "jalur-ramah-pemula-sekitar-bandung",
      content:
        "Bagikan rekomendasi jalur, kondisi medan, akses, dan tips keselamatan untuk pemula.",
    },
  });
}

main().finally(() => prisma.$disconnect());
