import mongoose from "mongoose";
import { orderModel, orderStatuses } from "../models/orderModle.js";
import { userModel } from "../models/userModel.js";
import { sendOrderEmail } from "../utils/orderEmails.js";

// كل الطلبات، الأحدث أول
export const getAllOrders = async () => {
  return await orderModel
    .find()
    .sort({ _id: -1 })
    // populate تجيب بيانات الزبون بدل الـ id حقه
    // و select تحدد الحقول، عشان الباسورد ما يطلع أبداً
    .populate({
      path: "userId",
      model: userModel,
      select: "firstName lastName email",
    });
};

// تغيير حالة الطلب
export const updateOrderStatus = async (id: string, status: string) => {
  // نتأكد إن الحالة من القائمة المسموحة
  if (!orderStatuses.includes(status)) {
    return { data: { message: "Invalid status" }, statusCode: 400 };
  }

  // إذا الـ id شكله غلط أو الطلب مو موجود نرجع 404
  const order = mongoose.isValidObjectId(id)
    ? await orderModel.findById(id)
    : null;
  if (!order) return { data: { message: "Order not found" }, statusCode: 404 };

  const changed = order.status !== status;
  order.status = status;
  await order.save();

  // لو رجعتها pending ما نرسل، لأن إيميل الاستلام وصله من قبل
  if (changed && status !== "pending") void sendOrderEmail(order);
  return { data: { _id: order._id, status: order.status }, statusCode: 200 };
};
