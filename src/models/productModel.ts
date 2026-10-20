import mongoose, {Schema, Document} from "mongoose";


export interface IProduct extends Document {
    title: string;
    image: string;
    price: number;
    stock: number;
}


const productSchema = new Schema<IProduct>({
    title: {type: String, reuired: true},
    image: {type: String, reuired: true},
    price: {type: Number, reuired: true},
    stock: {type: Number, reuired: true, default: 0}
})

export const productModel = mongoose.model<IProduct>('product', productSchema);