import type { IOrder } from "../models/orderModle.js";
import { userModel } from "../models/userModel.js";
import { sendEmail } from "./sendEmail.js";

// عنوان ونص الإيميل حسب حالة الطلب
const MESSAGES: Record<string, { subject: string; text: string }> = {
  pending: {
    subject: "We received your order",
    text: "Thanks for your order! We are preparing it now.",
  },
  shipped: {
    subject: "Your order is on the way",
    text: "Good news! Your order has been shipped.",
  },
  delivered: {
    subject: "Your order was delivered",
    text: "Your order has been delivered. We hope you like it!",
  },
};

// يحوّل رموز HTML لنص عادي، عشان محد يكتب كود في العنوان ويطلع في الإيميل
const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const sendOrderEmail = async (order: IOrder) => {
  try {
    const user = await userModel.findById(order.userId);
    const message = MESSAGES[order.status];
    if (!user || !message) return;

    // نفس رقم الطلب اللي يطلع في الموقع
    const orderNumber = String(order._id).slice(-6).toUpperCase();

    // سطر لكل منتج: الكمية × الاسم، والسعر
    const rows = order.orderItems
      .map(
        (item) => `
          <tr>
            <td style="padding:8px 0">${item.quantity} × ${escapeHtml(item.productTitle)}</td>
            <td style="padding:8px 0;text-align:right">${item.quantity * item.unitPrice} SAR</td>
          </tr>`,
      )
      .join("");

    await sendEmail({
      to: user.email,
      subject: `${message.subject} (#${orderNumber})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto">
          <h2 style="color:#2563eb">Tech Hub</h2>
          <p>Hi ${escapeHtml(user.firstName)},</p>
          <p>${message.text}</p>
          <p><b>Order #${orderNumber}</b></p>
          <table style="width:100%;border-collapse:collapse">${rows}</table>
          <hr />
          <p><b>Total: ${order.total} SAR</b></p>
          <p>Deliver to: ${escapeHtml(order.address)}</p>
          <a href="${process.env.CLIENT_URL}/my-orders">View my orders</a>
        </div>`,
    });
  } catch (err) {
    // لو الإيميل فشل نسجل الخطأ بس، والطلب يكمل عادي
    console.error("Order email failed", err);
  }
};
