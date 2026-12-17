import { Router } from "express";
import Product from "../models/Product.js";
import RFQ from "../models/RFQ.js";
import Quote from "../models/Quote.js";

const router = Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function fetchRfqsWithStats(cityFilter = "") {
  const trimmedCity = String(cityFilter || "").trim();
  const query = trimmedCity
    ? { deliveryCity: new RegExp(escapeRegex(trimmedCity), "i") }
    : {};

  const [rfqs, allCities, totalRfqCount] = await Promise.all([
    RFQ.find(query)
      .populate("product", "name category unit")
      .sort({ createdAt: -1 })
      .lean(),
    RFQ.distinct("deliveryCity"),
    RFQ.countDocuments(),
  ]);

  // Batch-aggregate quote counts and lowest prices to avoid per-RFQ queries
  const rfqIds = rfqs.map((rfq) => rfq._id);
  const stats = rfqIds.length
    ? await Quote.aggregate([
        { $match: { rfq: { $in: rfqIds } } },
        {
          $group: {
            _id: "$rfq",
            quoteCount: { $sum: 1 },
            bestPrice: { $min: "$unitPrice" },
          },
        },
      ])
    : [];

  const statsMap = new Map(stats.map((item) => [String(item._id), item]));

  const enrichedRfqs = rfqs.map((rfq) => {
    const stat = statsMap.get(String(rfq._id));
    return {
      ...rfq,
      quoteCount: stat ? stat.quoteCount : 0,
      bestPrice: stat ? stat.bestPrice : null,
    };
  });

  const cities = allCities
    .map((city) => String(city || "").trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  return {
    rfqs: enrichedRfqs,
    cities: [...new Set(cities)],
    totalRfqCount,
  };
}

router.get("/", async (req, res) => {
  try {
    const city = typeof req.query.city === "string" ? req.query.city : "";
    const [products, rfqData] = await Promise.all([
      Product.find().sort({ createdAt: 1, name: 1 }).lean(),
      fetchRfqsWithStats(city),
    ]);

    res.json({
      products,
      rfqs: rfqData.rfqs,
      cities: rfqData.cities,
      totalRfqCount: rfqData.totalRfqCount,
    });
  } catch (err) {
    res.status(500).json({ message: "Could not load products and RFQs." });
  }
});

export default router;
