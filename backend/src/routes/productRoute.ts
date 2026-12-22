import express from "express";
import { getAllproducts, getProductById } from "../services/productService.js";

const router = express.Router();

router.get("/", async (request, response) => {
  try {
    const products = await getAllproducts();
    response.status(200).json(products);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

// يرجع منتج واحد، مثل: /product/abc123
router.get("/:id", async (request, response) => {
  try {
    const product = await getProductById(request.params.id);
    if (!product) {
      response.status(404).json({ message: "Product not found" });
      return;
    }
    response.status(200).json(product);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

export default router;
