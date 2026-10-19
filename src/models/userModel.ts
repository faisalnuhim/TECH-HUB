import mongoose, {Schema, Document} from "mongoose";

// data of users
export interface IUser extends Document{
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}


const userSchema = new Schema<IUser>({
    firstName:{type: String, reuired: true},
    lastName:{type: String, reuired: true},
    email:{type: String, reuired: true},
    password:{type: String, reuired: true}
})

export const userModel = mongoose.model<IUser>('user', userSchema);