import express from "express";
import { getAllOrders, updateOrderStatus } from "../services/orderService.js";
import validateJWT from "../middlewares/validateJWT.js";
import validateAdmin from "../middlewares/validateAdmin.js";

const router = express.Router();

// الحارس على كل الروابط اللي تحت: لازم مسجل دخول، ولازم أدمن
router.use(validateJWT, validateAdmin);

// عرض كل الطلبات
router.get("/", async (request, response) => {
  try {
    response.status(200).json(await getAllOrders());
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

// تغيير حالة طلب، والحالة الجديدة تجي في الـ Body
router.put("/:id/status", async (request, response) => {
  try {
    const { statusCode, data } = await updateOrderStatus(
      request.params.id,
      request.body.status,
    );
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

export default router;
