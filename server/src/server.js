import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import products from "./routes/products.js";
import rfqs from "./routes/rfqs.js";
import Product from "./models/Product.js";
import { ensureSeededProducts } from "./seedData.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/products", products);
app.use("/api/rfqs", rfqs);

const port = process.env.PORT || 5000;

try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");

  const existingCount = await Product.countDocuments();
  if (existingCount === 0) {
    await ensureSeededProducts();
    console.log("Seeded starter products automatically");
  }

  app.listen(port, () => console.log(`API running on ${port}`));
} catch (err) {
  console.error("MongoDB connection failed:", err.message);
  process.exit(1);
}
