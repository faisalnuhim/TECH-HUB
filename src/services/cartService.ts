import { cartModel } from "../models/cartModel.js";

interface createCartForUser{
    userId: string;
}

const createCartForUser = async ({userId}: createCartForUser) => {
    const cart = await cartModel.create({userId, totalAmount: 0})
    await cart.save();
    return cart;
}

interface getActiveCartForUser{
    userId: string;
}

export const getActiveCartForUser = async ({userId}: createCartForUser) => {
    let cart = await cartModel.findOne({userId, status: "active"})

    if(!cart){
        cart = await createCartForUser({userId})
    }

    return cart;
}