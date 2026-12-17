import Product from "./models/Product.js";

export const STARTER_PRODUCTS = [
  { name: "Corrugated Boxes", category: "Corrugated", unit: "pcs" },
  { name: "Plastic Bottles", category: "Plastic", unit: "pcs" },
  { name: "BOPP Bags", category: "Flexible", unit: "pcs" },
  { name: "Woven PP Sacks", category: "Woven", unit: "pcs" },
  { name: "Shrink Film", category: "Flexible", unit: "kg" },
];

export async function ensureSeededProducts() {
  // Upsert by name so seeding stays idempotent on repeat runs
  for (const product of STARTER_PRODUCTS) {
    await Product.updateOne(
      { name: product.name },
      { $setOnInsert: product },
      { upsert: true }
    );
  }
}
