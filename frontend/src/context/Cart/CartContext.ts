import { createContext, useContext } from "react";
import type { CartItem } from "../../types/CartItem";

interface CartContextType {
    cartItems:CartItem[];
    totalAmount: number;
    addItemToCart: (productId: string) => void;
    updateItemInCart: (productId: string, quantity: number) => void;
    removeItemFromCart: (productId: string) => void;
    clearCart: () => void
    // تفضّي السلة في الواجهة بس، بدون ما تكلم السيرفر
    resetCart: () => void;
}

export const CartContext = createContext<CartContextType>({
    cartItems: [],
    totalAmount: 0,
    addItemToCart: () => {},
    updateItemInCart: () => {},
    removeItemFromCart: () => {},
    clearCart: () => {},
    resetCart: () => {},
    
});

export const useCart = () => useContext(CartContext);
