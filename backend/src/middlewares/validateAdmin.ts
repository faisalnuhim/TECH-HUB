import type { Request, Response, NextFunction } from "express";

// نستخدمه بعد validateJWT، لأنه هو اللي يجيب بيانات اليوزر
const validateAdmin = (req: Request, res: Response, next: NextFunction) => {
  // مو أدمن: نرفض الطلب
  if (!req.user?.isAdmin) {
    res.status(403).json({ message: "Admins only" });
    return;
  }
  // أدمن: كمّل
  next();
};

export default validateAdmin;