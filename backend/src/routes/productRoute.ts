import express from "express";
import {
  getAllproducts,
  getProductById,
  getProductVariants,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../services/productService.js";
import validateJWT from "../middlewares/validateJWT.js";
import validateAdmin from "../middlewares/validateAdmin.js";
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

// نسخ المنتج (نفس المجموعة)، مثل: /product/abc123/variants
// يرجع [] إذا المنتج ما له مجموعة
router.get("/:id/variants", async (request, response) => {
  try {
    const variants = await getProductVariants(request.params.id);
    if (!variants) {
      response.status(404).json({ message: "Product not found" });
      return;
    }
    response.status(200).json(variants);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

// إضافة منتج
router.post("/", validateJWT, validateAdmin, async (request, response) => {
  try {
    const { statusCode, data } = await createProduct(request.body);
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

// تعديل منتج
router.put("/:id", validateJWT, validateAdmin, async (request, response) => {
  try {
    const { statusCode, data } = await updateProduct(
      String(request.params.id),
      request.body,
    );
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

// حذف منتج
router.delete("/:id", validateJWT, validateAdmin, async (request, response) => {
  try {
    const { statusCode, data } = await deleteProduct(String(request.params.id));
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

export default router;
