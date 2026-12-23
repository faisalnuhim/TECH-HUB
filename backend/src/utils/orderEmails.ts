import type { IOrder } from "../models/orderModle.js";
import { userModel } from "../models/userModel.js";
import { sendEmail } from "./sendEmail.js";
import {
  colors,
  divider,
  emailButton,
  emailLayout,
  escapeHtml,
  FONT,
  paragraph,
} from "./emailLayout.js";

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

// خطوات شريط الحالة (نفس اللي في صفحة My Orders)
const STEPS = [
  { key: "pending", label: "Preparing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

// المبلغ بفاصلة الآلاف وخانتين: 1,299.00 SAR
const money = (n: number) =>
  `${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} SAR`;

// البيانات اللي يحتاجها الإيميل (نفصلها عن الداتابيس عشان نقدر نسوي معاينة ببيانات وهمية)
export interface OrderEmailData {
  firstName: string;
  orderId: string;
  status: string;
  items: { productTitle: string; productImage: string; unitPrice: number; quantity: number }[];
  total: number;
  address: string;
  // الطلبات القديمة ما عندها جوال ولا مدينة
  city?: string | undefined;
  phone?: string | undefined;
  clientUrl?: string | undefined;
}

// شريط الحالة: تجهيز ← شحن ← توصيل، والخطوة الحالية مميزة
const statusBar = (status: string) => {
  const current = Math.max(0, STEPS.findIndex((s) => s.key === status));
  const done = current === STEPS.length - 1;
  const active = done ? colors.success : colors.blue;

  const cells = STEPS.map((step, i) => {
    const reached = i <= current;
    const isCurrent = i === current;
    // الخط فوق كل خطوة: ملون لو وصلناها
    const bar = reached
      ? `bgcolor="${active}" style="height:6px;line-height:6px;font-size:1px;background-color:${active};${done ? "" : `background-image:linear-gradient(90deg, ${colors.blue}, ${colors.purple});`}border-radius:6px;"`
      : `bgcolor="${colors.divider}" style="height:6px;line-height:6px;font-size:1px;background-color:${colors.divider};border-radius:6px;"`;
    // العلامة: ✓ للي خلصت، ● للحالية، ○ للباقي (نص، فتطلع حتى لو الصور مقفلة)
    const mark = reached && !isCurrent ? "&#10003;" : isCurrent ? "&#9679;" : "&#9675;";
    const labelColor = reached ? colors.text : colors.muted;
    return `
      <td width="33%" valign="top" style="width:33%;padding:0 4px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr><td ${bar}>&nbsp;</td></tr>
        </table>
        <p style="margin:10px 0 0 0;font-family:${FONT};font-size:13px;line-height:1.4;text-align:center;color:${labelColor};font-weight:${isCurrent ? 800 : 500};">
          <span style="color:${reached ? active : colors.muted};">${mark}</span> ${step.label}
        </p>
        ${
          isCurrent
            ? `<p style="margin:4px 0 0 0;font-family:${FONT};font-size:11px;line-height:1.4;text-align:center;color:${active};font-weight:700;text-transform:uppercase;letter-spacing:1px;">Current</p>`
            : ""
        }
      </td>`;
  }).join("");

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px 0;">
      <tr>${cells}</tr>
    </table>`;
};

// سطر لكل منتج: صورة + الاسم والكمية + المجموع
const itemRow = (item: OrderEmailData["items"][number]) => {
  const title = escapeHtml(item.productTitle);
  return `
    <tr>
      <td width="64" valign="top" style="width:64px;padding:10px 12px 10px 0;">
        <img src="${escapeHtml(item.productImage)}" alt="${title}" width="56" height="56"
          style="display:block;width:56px;height:56px;border-radius:8px;border:1px solid ${colors.divider};object-fit:cover;background-color:${colors.divider};font-family:${FONT};font-size:10px;color:${colors.muted};" />
      </td>
      <td valign="middle" style="padding:10px 8px 10px 0;font-family:${FONT};">
        <p style="margin:0;font-size:15px;line-height:1.4;font-weight:600;color:${colors.text};word-break:break-word;overflow-wrap:anywhere;">${title}</p>
        <p style="margin:4px 0 0 0;font-size:13px;line-height:1.4;color:${colors.muted};">Qty ${item.quantity} &times; ${money(item.unitPrice)}</p>
      </td>
      <td align="right" valign="middle" style="padding:10px 0;font-family:${FONT};font-size:15px;font-weight:700;white-space:nowrap;color:${colors.text};">
        ${money(item.quantity * item.unitPrice)}
      </td>
    </tr>`;
};

// يجهز عنوان الإيميل ومحتواه (بدون إرسال)
export const renderOrderEmail = (data: OrderEmailData) => {
  const message = MESSAGES[data.status];
  if (!message) return null;

  // نفس رقم الطلب اللي يطلع في الموقع
  const orderNumber = String(data.orderId).slice(-6).toUpperCase();
  const ordersUrl = `${data.clientUrl ?? ""}/my-orders`;

  const body = `
    ${paragraph(`Hi ${escapeHtml(data.firstName)},`)}
    ${paragraph(message.text)}

    <!-- رقم الطلب -->
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px 0;">
      <tr>
        <td bgcolor="${colors.page}" style="background-color:${colors.page};border:1px solid ${colors.divider};border-radius:999px;padding:6px 14px;font-family:${FONT};font-size:14px;font-weight:700;color:${colors.text};">
          Order #${orderNumber}
        </td>
      </tr>
    </table>

    ${statusBar(data.status)}
    ${divider()}

    <!-- المنتجات -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0;">
      ${data.items.map(itemRow).join("")}
    </table>

    ${divider()}

    <!-- المجموع -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0;">
      <tr>
        <td style="font-family:${FONT};font-size:14px;color:${colors.muted};">Shipping</td>
        <td align="right" style="font-family:${FONT};font-size:14px;color:${colors.muted};">Free</td>
      </tr>
      <tr>
        <td style="padding-top:8px;font-family:${FONT};font-size:18px;font-weight:800;color:${colors.text};">Total</td>
        <td align="right" style="padding-top:8px;font-family:${FONT};font-size:18px;font-weight:800;color:${colors.text};white-space:nowrap;">${money(data.total)}</td>
      </tr>
    </table>

    <!-- العنوان -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px 0;">
      <tr>
        <td bgcolor="${colors.page}" style="background-color:${colors.page};border:1px solid ${colors.divider};border-radius:12px;padding:14px 16px;font-family:${FONT};">
          <p style="margin:0 0 4px 0;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${colors.muted};">Deliver to</p>
          <p style="margin:0;font-size:15px;line-height:1.5;color:${colors.text};word-break:break-word;overflow-wrap:anywhere;">${escapeHtml(
            [data.address, data.city].filter(Boolean).join(", "),
          )}</p>
          ${
            data.phone
              ? `<p style="margin:6px 0 0 0;font-size:14px;line-height:1.5;color:${colors.muted};">Phone: <span dir="ltr" style="color:${colors.text};white-space:nowrap;">${escapeHtml(data.phone)}</span></p>`
              : ""
          }
        </td>
      </tr>
    </table>

    ${emailButton("View my orders", ordersUrl)}
  `;

  return {
    subject: `${message.subject} (#${orderNumber})`,
    html: emailLayout({
      title: message.subject,
      preheader: `${message.text} Order #${orderNumber}, total ${money(data.total)}.`,
      body,
      clientUrl: data.clientUrl,
    }),
  };
};

export const sendOrderEmail = async (order: IOrder) => {
  try {
    const user = await userModel.findById(order.userId);
    if (!user) return;

    const email = renderOrderEmail({
      firstName: user.firstName,
      orderId: String(order._id),
      status: order.status,
      items: order.orderItems,
      total: order.total,
      address: order.address,
      city: order.city,
      phone: order.phone,
      clientUrl: process.env.CLIENT_URL,
    });
    // حالة مو معروفة: ما نرسل شي (نفس السلوك القديم)
    if (!email) return;

    await sendEmail({ to: user.email, subject: email.subject, html: email.html });
  } catch (err) {
    // لو الإيميل فشل نسجل الخطأ بس، والطلب يكمل عادي
    console.error("Order email failed", err);
  }
};
