import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const occasions = [
  { name: "Birthday", slug: "birthday", tagline: "Another trip around the sun, wrapped in petals.", accent: "#F2C6B4" },
  { name: "Anniversary", slug: "anniversary", tagline: "For every year that only got sweeter.", accent: "#E7B7BE" },
  { name: "Mother's Day", slug: "mothers-day", tagline: "Soft blooms for the softest heart.", accent: "#F3D9C9" },
  { name: "Valentine's", slug: "valentines", tagline: "Say it in red, say it in roses.", accent: "#E49A9F" },
  { name: "Eid", slug: "eid", tagline: "Eidi, but make it bloom.", accent: "#D9C89B" },
  { name: "Nikkah & Weddings", slug: "nikkah-weddings", tagline: "Pretty things for the biggest day.", accent: "#EEE3D0" },
  { name: "Congratulations", slug: "congratulations", tagline: "New job, new home, new chapter.", accent: "#CFD9B7" },
  { name: "Get Well Soon", slug: "get-well-soon", tagline: "A little sunshine for the bedside.", accent: "#F3E1A6" },
  { name: "Just Because", slug: "just-because", tagline: "No reason needed. Ever.", accent: "#D8CFE6" },
];

const products: {
  name: string; type: string; price: number; comparePrice?: number; trending?: boolean;
  occasions: string[]; description: string;
}[] = [
  { name: "Blush Garden Bouquet", type: "BOUQUET", price: 4500, trending: true, occasions: ["birthday", "mothers-day", "just-because"],
    description: "Pink roses, spray roses and baby's breath, hand-tied and wrapped in our signature blush paper with a satin ribbon." },
  { name: "Midnight Red Roses (24)", type: "BOUQUET", price: 6500, comparePrice: 7500, trending: true, occasions: ["valentines", "anniversary"],
    description: "Two dozen deep red roses, wrapped in black and forest-green paper. Classic, dramatic, unforgettable." },
  { name: "Sunlit Tulip Wrap", type: "BOUQUET", price: 5200, occasions: ["birthday", "congratulations", "get-well-soon"],
    description: "Seasonal tulips in warm yellows and peach, finished with eucalyptus and a handwritten tag." },
  { name: "Ivory Lilies & Eucalyptus", type: "FLOWERS", price: 3800, occasions: ["nikkah-weddings", "get-well-soon", "just-because"],
    description: "Fragrant white lilies loosely arranged with silver dollar eucalyptus. Fresh-cut the morning of delivery." },
  { name: "Ferrero Rose Bouquet", type: "BOUQUET", price: 5500, trending: true, occasions: ["birthday", "valentines", "anniversary"],
    description: "Red roses tucked between Ferrero Rocher, wrapped in matte paper. The crowd favourite for a reason." },
  { name: "Chocolate Fudge Cake (2 lb)", type: "CAKE", price: 3200, occasions: ["birthday", "congratulations"],
    description: "Moist chocolate sponge, fudge ganache and a fresh-flower topper. Message on cake on request." },
  { name: "Floral Lambeth Cake", type: "CAKE", price: 4800, trending: true, occasions: ["birthday", "anniversary", "mothers-day"],
    description: "Vintage-piped vanilla cake in pastel buttercream, topped with sugar pearls and fresh roses." },
  { name: "Bento Cake + Mini Bouquet", type: "COMBO", price: 3900, occasions: ["birthday", "just-because"],
    description: "A 4-inch bento cake with your message, paired with a petite hand-tied bouquet. Small, sweet, perfect." },
  { name: "Eid Mubarak Hamper", type: "BASKET", price: 7800, trending: true, occasions: ["eid"],
    description: "Wicker hamper with dry fruits, premium chocolates, mithai, a mini bouquet and an Eid card." },
  { name: "Self-Care Gift Basket", type: "BASKET", price: 6900, occasions: ["mothers-day", "get-well-soon", "just-because"],
    description: "Candle, bath salts, face mask, herbal tea, chocolates and fresh blooms, nested in a keepsake basket." },
  { name: "Signature Rose Box", type: "BOX", price: 5900, trending: true, occasions: ["anniversary", "valentines", "mothers-day"],
    description: "Round hat box filled edge-to-edge with roses in your choice of colour. Lid on for the reveal." },
  { name: "Chocolate & Bloom Box", type: "BOX", price: 4900, occasions: ["birthday", "congratulations", "eid"],
    description: "A keepsake box with a floral half and a treat half: assorted chocolates, macarons and blooms." },
  { name: "Nikkah Tray Florals", type: "FLOWERS", price: 9500, occasions: ["nikkah-weddings"],
    description: "Matching floral arrangements for nikkah trays, rings and mehndi platters. Custom colours available." },
  { name: "Graduation Cap Bouquet", type: "BOUQUET", price: 4700, occasions: ["congratulations"],
    description: "A bright bouquet crowned with a mini graduation cap and a congratulations banner." },
  { name: "Mom's Favourite Combo", type: "COMBO", price: 8500, comparePrice: 9500, trending: true, occasions: ["mothers-day"],
    description: "Blush Garden Bouquet + Floral Lambeth Cake + a handwritten card. Everything she deserves." },
  { name: "Money Bouquet", type: "BOUQUET", price: 3500, occasions: ["eid", "birthday", "nikkah-weddings"],
    description: "We fold your notes into blooms and wrap them with fresh flowers. Price excludes the cash you provide." },
];

async function main() {
  console.log("Seeding…");
  for (const [i, o] of occasions.entries()) {
    await db.occasion.upsert({ where: { slug: o.slug }, update: {}, create: { ...o, sortOrder: i } });
  }

  const slug = (s: string) => s.toLowerCase().replace(/['’()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  for (const p of products) {
    await db.product.upsert({
      where: { slug: slug(p.name) },
      update: {},
      create: {
        name: p.name, slug: slug(p.name), type: p.type, price: p.price, comparePrice: p.comparePrice,
        trending: !!p.trending, description: p.description,
        occasions: { connect: p.occasions.map((s) => ({ slug: s })) },
      },
    });
  }

  // Sample bakery accounts — edit names/branches in Admin → Finance → Bakery accounts
  if ((await db.bakeryAccount.count()) === 0) {
    for (const branch of ["Gulberg", "DHA", "Johar Town"]) {
      await db.bakeryAccount.create({ data: { name: "Cake A Lot", branch, paymentTerms: 15 } });
    }
  }
  console.log("Done ✿");
}

main().finally(() => db.$disconnect());
