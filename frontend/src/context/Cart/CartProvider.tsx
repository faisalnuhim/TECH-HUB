import { useEffect, useState, type FC, type PropsWithChildren } from "react";
import { Alert, Snackbar } from "@mui/material";
import { CartContext } from "./CartContext";
import type { CartItem } from "../../types/CartItem";
import { BASE_URL } from "../../constants/baseUrl";
import { useAuth } from "../Auth/AutchContext";

const CartProvider: FC<PropsWithChildren> = ({ children }) => {
  const { token, logout } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [error, setError] = useState("");

  useEffect(() => {
    // إذا ما فيه توكن (يعني سوّى تسجيل خروج) نفضي السلة ونوقف
    if (!token) {
      setCartItems([]);
      setTotalAmount(0);
      return;
    }

    const fetchCart = async () => {
      const response = await fetch(`${BASE_URL}/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // 403 = السيرفر رفض التوكن (منتهي أو غلط)، فنسجل خروجه
      if (response.status === 403) {
        logout();
        setError("Your session has expired, please login again");
        return;
      }

      // أي خطأ ثاني: نعرض رسالة ونوقف
      if (!response.ok) {
        setError("Failed to fetch user cart. please try again");
        return;
      }

      const cart = await response.json();

      const cartItemsMapped = cart.items.map(
        ({
          product,
          quantity,
          unitPrice,
        }: {
          product: any;
          quantity: number;
          unitPrice: number;
        }) => ({
          productId: product._id,
          title: product.title,
          image: product.image,
          quantity,
          unitPrice,
        }),
      );
      setCartItems(cartItemsMapped);
      setTotalAmount(cart.totalAmount);
    };

    fetchCart();
  }, [token]);

  // ترجع true لو السيرفر أكد الإضافة، و false لو فشلت
  const addItemToCart = async (productId: string): Promise<boolean> => {
    try {
      const response = await fetch(`${BASE_URL}/cart/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId,
          quantity: 1,
        }),
      });

      if (!response.ok) {
        // نفس الفكرة: نعرض السبب ونوقف
        const data = await response.json();
        setError(typeof data === "string" ? data : data.message);
        return false;
      }

      const cart = await response.json();

      if (!cart) {
        setError("Failed to parse cart data");
      }

      // نجيب unitPrice من عنصر السلة نفسه، مو من product
      // (المنتج ما فيه unitPrice، اسمها هناك price، وعشان كذا كان يطلع undefined)
      const cartItemsMapped = cart.items.map(
        ({
          product,
          quantity,
          unitPrice,
        }: {
          product: any;
          quantity: number;
          unitPrice: number;
        }) => ({
          productId: product._id,
          title: product.title,
          image: product.image,
          quantity,
          unitPrice,
        }),
      );

      setCartItems([...cartItemsMapped]);
      setTotalAmount(cart.totalAmount);
      return true;
    } catch (error) {
      console.error(error);
      // السيرفر ما رد (طافي أو ما فيه نت): نعرض رسالة للزبون
      setError("Network error, please try again.");
      return false;
    }
  };

  const updateItemInCart = async (productId: string, quantity: number) => {
    try {
      const response = await fetch(`${BASE_URL}/cart/items`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId,
          quantity,
        }),
      });

      if (!response.ok) {
        // ناخذ سبب الرفض من السيرفر ونعرضه
        const data = await response.json();
        setError(typeof data === "string" ? data : data.message);
        return; // نوقف هنا وما نكمل
      }

      const cart = await response.json();

      if (!cart) {
        setError("Failed to parse cart data");
      }

      const cartItemsMapped = cart.items.map(
        ({
          product,
          quantity,
          unitPrice,
        }: {
          product: any;
          quantity: number;
          unitPrice: number;
        }) => ({
          productId: product._id,
          title: product.title,
          image: product.image,
          quantity,
          unitPrice,
        }),
      );

      setCartItems([...cartItemsMapped]);
      setTotalAmount(cart.totalAmount);
    } catch (error) {
      console.error(error);
    }
  };

  const removeItemFromCart = async (productId: string) => {
    try {
      const response = await fetch(`${BASE_URL}/cart/items/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        setError("Failed to delete to cart");
      }

      const cart = await response.json();

      if (!cart) {
        setError("Failed to parse cart data");
      }

      const cartItemsMapped = cart.items.map(
        ({
          product,
          quantity,
          unitPrice,
        }: {
          product: any;
          quantity: number;
          unitPrice: number;
        }) => ({
          productId: product._id,
          title: product.title,
          image: product.image,
          quantity,
          unitPrice,
        }),
      );

      setCartItems([...cartItemsMapped]);
      setTotalAmount(cart.totalAmount);
    } catch (error) {
      console.error(error);
    }
  };

  const clearCart = async () => {
    try {
      const response = await fetch(`${BASE_URL}/cart`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        setError("Failed to empty to cart");
      }

      const cart = await response.json();

      if (!cart) {
        setError("Failed to parse cart data");
      }

      setCartItems([]);
      setTotalAmount(0);
    } catch (error) {
      console.error(error);
    }
  };

  // نستخدمها بعد الدفع أو تسجيل الخروج عشان نفضي السلة من الواجهة
  const resetCart = () => {
    setCartItems([]);
    setTotalAmount(0);
  };
  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalAmount,
        addItemToCart,
        updateItemInCart,
        removeItemFromCart,
        clearCart,
        resetCart,
      }}
    >
      {children}
      {/* رسالة حمراء تطلع إذا فيه خطأ، وتختفي بعد 3 ثواني */}
      <Snackbar
        open={!!error}
        autoHideDuration={3000}
        onClose={() => setError("")}
      >
        <Alert severity="error" variant="filled">
          {error}
        </Alert>
      </Snackbar>
    </CartContext.Provider>
  );
};

export default CartProvider;
