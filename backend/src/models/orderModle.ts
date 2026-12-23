import mongoose, {Schema, Document, type ObjectId} from "mongoose";

export interface IOrderItem{
    productTitle: string;
    productImage: string;
    unitPrice: number;
    quantity: number;
}


export interface IOrder extends Document{
    orderItems: IOrderItem[]
    total: number;
    address: string;
    // الطلبات القديمة ما عندها جوال ولا مدينة
    phone?: string; // دايمًا بصيغة +9665XXXXXXXX
    city?: string;
    status: string;
    userId: ObjectId | string;
}

// حالات الطلب: قيد التجهيز، انشحن، وصل
export const orderStatuses = ["pending", "shipped", "delivered"];

const OrderItemSchema = new Schema<IOrderItem>({
    productTitle: {type: String, required: true},
    productImage: {type: String, required: true},
    unitPrice: {type: Number, required: true},
    quantity: {type: Number, required: true}
})

const OrderSchema = new Schema<IOrder>({
    orderItems: [OrderItemSchema], 
    total: {type: Number, required: true},
    address: {type: String, required: true},
    // مو required هنا عشان الطلبات القديمة تنحفظ عادي لما تتغير حالتها.
    // الطلبات الجديدة لازم يكون فيها الاثنين (نتأكد في checkout)
    phone: {type: String},
    city: {type: String},
    // enum = ما يقبل إلا الحالات اللي في القائمة
    status: {type: String, enum: orderStatuses, default: "pending"},
     userId: {type: Schema.Types.ObjectId, ref: "User", required: true},
}, { timestamps: true }) // يضيف createdAt (تاريخ الإنشاء) لكل طلب

export const orderModel = mongoose.model<IOrder>("order", OrderSchema);