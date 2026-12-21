import mongoose, { Schema, Document } from "mongoose";

// data of users
export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  // كود استعادة كلمة المرور (نحفظه مشفّر) ووقت انتهائه
  resetPasswordToken?: string | undefined;
  resetPasswordExpires?: Date | undefined;
}

const userSchema = new Schema<IUser>({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  // اختيارية، لأنها ما تنملأ إلا لما اليوزر يطلب استعادة
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
});

export const userModel = mongoose.model<IUser>("user", userSchema);
