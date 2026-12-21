import express from "express";
import { forgotPassword, getMyOrders, login, register, resetPassword } from "../services/userService.js";
import validateJWT from "../middlewares/validateJWT.js";

const router = express.Router();

router.post("/register", async (request, response) => {
  try {
    const { firstName, lastName, email, password } = request.body;
    const { statusCode, data } = await register({ firstName, lastName, email, password });
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

router.post("/login", async (request, response) => {
  try {
    const { email, password } = request.body;
    const { statusCode, data } = await login({ email, password });
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

router.get("/my-orders", validateJWT, async (request, response) => {
  try {
    const userId = request.user._id;
    const { statusCode, data } = await getMyOrders({ userId });
    // نستخدم statusCode اللي رجع من الـ service بدل 200 الثابتة
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

// اليوزر يرسل إيميله ونرسل له رابط الاستعادة
router.post("/forgot-password", async (request, response) => {
  try {
    const { email } = request.body;
    const { statusCode, data } = await forgotPassword({ email });
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

// اليوزر يرسل الكود (من الرابط) والباسورد الجديد
router.post("/reset-password/:token", async (request, response) => {
  try {
    const { token } = request.params;
    const { password } = request.body;
    const { statusCode, data } = await resetPassword({ token, password });
    response.status(statusCode).json(data);
  } catch (err) {
    response.status(500).json({ message: "Something went wrong" });
  }
});

// لازم يكون آخر سطر في الملف
export default router;