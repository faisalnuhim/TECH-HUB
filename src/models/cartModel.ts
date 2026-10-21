import mongoose, {Schema, Document, type ObjectId} from "mongoose";
import type { IProduct } from "./productModel.js";

const cartStatusEnum = ["active", "completed"]


export interface ICartItem extends Document{
    product: IProduct;
    unitPrice: number;
    quantity: number;
}


export interface ICart extends Document {
    userId:ObjectId | string;
    items: ICartItem[]
    totalAmount: number;
    status: "active" | "completed"
}


const cartItemSchema = new Schema<ICartItem>({
    product: {type: Schema.Types.ObjectId, ref: "product", required: true},
    quantity: {type: Number, reuired: true, default: 1},
    unitPrice: {type: Number, required: true}
})

export const cartSchema = new Schema<ICart>({
    userId: {type: Schema.Types.ObjectId, ref: "User", required: true},
    items: [cartItemSchema],
    totalAmount: {type: Number, required: true},
    status: {type: String, enum: cartStatusEnum, default: "active"}
});

export const cartModel = mongoose.model<ICart>('Cart', cartSchema);