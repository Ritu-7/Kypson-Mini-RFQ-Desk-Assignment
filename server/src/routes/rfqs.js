import { Router } from "express";
import mongoose from "mongoose";
import RFQ from "../models/RFQ.js";
import Product from "../models/Product.js";
import Quote from "../models/Quote.js";
import { fetchRfqsWithStats } from "./products.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const city = typeof req.query.city === "string" ? req.query.city : "";
    const rfqData = await fetchRfqsWithStats(city);
    res.json(rfqData);
  } catch (err) {
    res.status(500).json({ message: "Could not load RFQs." });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      productId,
      buyerName = "",
      quantity,
      deliveryCity = "",
      notes = "",
    } = req.body;

    const errors = {};
    const trimmedBuyer = String(buyerName).trim();
    const trimmedCity = String(deliveryCity).trim();
    const trimmedNotes = String(notes || "").trim();
    const qty = Number(quantity);

    if (!trimmedBuyer) {
      errors.buyerName = "Buyer name cannot be empty.";
    } else if (trimmedBuyer.length > 100) {
      errors.buyerName = "Buyer name must be 100 characters or fewer.";
    }

    if (!mongoose.isValidObjectId(productId) || !(await Product.exists({ _id: productId }))) {
      errors.productId = "Please select a valid packaging product.";
    }

    if (quantity === "" || quantity === null || quantity === undefined || !Number.isInteger(qty) || qty <= 0) {
      errors.quantity = "Quantity must be a whole number greater than 0.";
    }

    if (!trimmedCity) {
      errors.deliveryCity = "Delivery city cannot be empty.";
    } else if (trimmedCity.length > 80) {
      errors.deliveryCity = "Delivery city must be 80 characters or fewer.";
    }

    if (trimmedNotes.length > 255) {
      errors.notes = "Notes must be 255 characters or fewer.";
    }

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      return res.status(400).json({ message: firstError, errors });
    }

    const rfq = await RFQ.create({
      product: productId,
      buyerName: trimmedBuyer,
      quantity: qty,
      deliveryCity: trimmedCity,
      notes: trimmedNotes,
    });

    res.status(201).json({
      message: "RFQ created successfully.",
      rfqId: rfq._id,
    });
  } catch (err) {
    res.status(500).json({ message: "Could not create RFQ." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid RFQ id." });
    }

    const rfq = await RFQ.findById(req.params.id).populate("product", "name category unit");
    if (!rfq) {
      return res.status(404).json({ message: "RFQ not found." });
    }

    // Sort lowest unit price first; break ties by earliest submission
    const quotes = await Quote.find({ rfq: rfq._id }).sort({ unitPrice: 1, createdAt: 1 });
    res.json({ rfq, quotes });
  } catch (err) {
    res.status(500).json({ message: "Could not load RFQ details." });
  }
});

router.post("/:id/quotes", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || !(await RFQ.exists({ _id: req.params.id }))) {
      return res.status(404).json({ message: "RFQ not found." });
    }

    const { supplierName = "", unitPrice, deliveryDays } = req.body;
    const errors = {};
    const trimmedSupplier = String(supplierName).trim();
    const price = Number(unitPrice);
    const days = Number(deliveryDays);

    if (!trimmedSupplier) {
      errors.supplierName = "Supplier name cannot be empty.";
    } else if (trimmedSupplier.length > 100) {
      errors.supplierName = "Supplier name must be 100 characters or fewer.";
    }

    if (unitPrice === "" || unitPrice === null || unitPrice === undefined || !Number.isFinite(price) || price <= 0) {
      errors.unitPrice = "Unit price must be greater than 0.";
    }

    if (deliveryDays === "" || deliveryDays === null || deliveryDays === undefined || !Number.isInteger(days) || days <= 0) {
      errors.deliveryDays = "Delivery days must be a whole number greater than 0.";
    }

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      return res.status(400).json({ message: firstError, errors });
    }

    const quote = await Quote.create({
      rfq: req.params.id,
      supplierName: trimmedSupplier,
      unitPrice: Math.round(price * 100) / 100,
      deliveryDays: days,
    });

    res.status(201).json({
      message: "Quote submitted successfully.",
      quote,
    });
  } catch (err) {
    res.status(500).json({ message: "Could not save quote." });
  }
});

export default router;
