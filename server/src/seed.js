import "dotenv/config";
import mongoose from "mongoose";
import { ensureSeededProducts } from "./seedData.js";

try {
  await mongoose.connect(process.env.MONGODB_URI);
  await ensureSeededProducts();
  console.log("Seed complete: five starter products available.");
} catch (err) {
  console.error("Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
