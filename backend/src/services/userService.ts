// اي شي له علاقه باليوزر بننشأها هنا
//like register and login

import { userModel } from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { orderModel } from "../models/orderModle.js";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";
import { renderResetPasswordEmail } from "../utils/resetPasswordEmail.js";

// كم دقيقة يبقى رابط استعادة الباسورد صالح
// (رقم واحد للصلاحية وللكلام اللي في الإيميل، عشان ما يختلفون)
const RESET_LINK_MINUTES = 15;

interface RegisterParams {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}
export const register = async ({
  firstName,
  lastName,
  email,
  password,
}: RegisterParams) => {
  // الاسم الأول والأخير مطلوبين (trim تشيل المسافات)
  if (
    typeof firstName !== "string" ||
    !firstName.trim() ||
    typeof lastName !== "string" ||
    !lastName.trim()
  ) {
    return { data: "Please enter your first and last name", statusCode: 400 };
  }
  // الإيميل لازم يكون بهالشكل: شي@شي.شي
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
    return { data: "Please enter a valid email", statusCode: 400 };
  }
  // الباسورد 6 أحرف أو أكثر
  if (typeof password !== "string" || password.length < 6) {
    return { data: "Password must be at least 6 characters", statusCode: 400 };
  }
  // check if user is aleardy exist in database, use await when call data from backend like email.
  const findUser = await userModel.findOne({ email });

  if (findUser) {
    return { data: "user is already exsits!", statusCode: 400 };
  }

  const hashPassword = await bcrypt.hash(password, 10);
  const newUser = new userModel({
    email,
    password: hashPassword,
    firstName,
    lastName,
  });
  await newUser.save();

  // نرجع التوكن والاسم مع بعض عشان الفرونت يعرض الاسم
  return {
    data: { token: generateJWT({ firstName, lastName, email }), firstName },
    statusCode: 200,
  };
};

interface loginParams {
  email: string;
  password: string;
}
export const login = async ({ email, password }: loginParams) => {
  // لازم الإيميل والباسورد يكونون نصوص
  if (typeof email !== "string" || typeof password !== "string") {
    return { data: "Incorrect email or password!", statusCode: 400 };
  }
  const findUser = await userModel.findOne({ email });

  if (!findUser) {
    return { data: "Incorrect email or password!", statusCode: 400 };
  }

  const passoerdMatch = await bcrypt.compare(password, findUser.password);
  if (passoerdMatch) {
    // بدل ما نرجع التوكن لحاله، نرجع object فيه التوكن + الاسم الأول
    return {
      data: {
        token: generateJWT({
          email,
          firstName: findUser.firstName,
          lastName: findUser.lastName,
        }),
        firstName: findUser.firstName,
        isAdmin: findUser.isAdmin,
      },
      statusCode: 200,
    };
  }

  return { data: "Incorrect email or password!", statusCode: 400 };
};

interface GetMyOrdersParams {
  userId: string;
}

export const getMyOrders = async ({ userId }: GetMyOrdersParams) => {
  try {
    // sort مع -1 = الأحدث أول
    return {
      data: await orderModel.find({ userId }).sort({ _id: -1 }),
      statusCode: 200,
    };
  } catch (err) {
    throw err;
  }
};

const generateJWT = (data: any) => {
  return jwt.sign(data, process.env.JWT_SECRET!, { expiresIn: "7d" });
};

// ===== 1) طلب استعادة كلمة المرور =====
export const forgotPassword = async ({ email }: { email: string }) => {
  // لازم الإيميل يكون نص، عشان محد يرسل شي غريب للداتابيس
  if (typeof email !== "string" || !email) {
    return { data: { message: "Please enter your email" }, statusCode: 400 };
  }
  const user = await userModel.findOne({ email });

  // نرجع نفس الرسالة سواء الإيميل موجود أو لا，
  // عشان محد يقدر يعرف إذا الإيميل مسجل عندنا أو لا
  const message = "If this email exists, a reset link has been sent";
  // إذا الإيميل مو مسجل نرجع خطأ واضح (404 = غير موجود)
  if (!user) {
    return {
      data: { message: "This email is not registered" },
      statusCode: 404,
    };
  }

  // نسوي كود عشوائي طويل (هذا اللي يروح في الرابط)
  const resetToken = crypto.randomBytes(32).toString("hex");

  // نحفظ نسخة مشفّرة منه في قاعدة البيانات (لو أحد سرق الداتابيس ما يقدر يستخدمه)
  user.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  // الكود صالح 15 دقيقة بس
  user.resetPasswordExpires = new Date(Date.now() + RESET_LINK_MINUTES * 60 * 1000);
  await user.save();

  // الرابط يفتح صفحة في الفرونت ومعه الكود
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  // نفس قالب إيميلات الموقع
  const resetEmail = renderResetPasswordEmail({
    firstName: user.firstName,
    resetUrl,
    minutes: RESET_LINK_MINUTES,
    clientUrl: process.env.CLIENT_URL,
  });
  await sendEmail({
    to: user.email,
    subject: resetEmail.subject,
    html: resetEmail.html,
  });

  return { data: { message }, statusCode: 200 };
};

// ===== 2) تعيين كلمة مرور جديدة =====
export const resetPassword = async ({
  token,
  password,
}: {
  token: string;
  password: string;
}) => {
  if (!password || password.length < 6) {
    return {
      data: { message: "Password must be at least 6 characters" },
      statusCode: 400,
    };
  }

  // نشفّر الكود اللي جانا بنفس الطريقة عشان نقارنه باللي في الداتابيس
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  // ندور يوزر عنده نفس الكود، والكود ما انتهى وقته ($gt = أكبر من الحين)
  const user = await userModel.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    return { data: { message: "Invalid or expired link" }, statusCode: 400 };
  }

  // نشفّر الباسورد الجديد ونمسح الكود عشان ما ينستخدم مرة ثانية
  user.password = await bcrypt.hash(password, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return {
    data: { message: "Password has been reset successfully" },
    statusCode: 200,
  };
};
