import { cartModel, type ICart, type ICartItem } from "../models/cartModel.js";
import { orderModel, type IOrderItem } from "../models/orderModle.js";
import { productModel } from "../models/productModel.js";
import { sendOrderEmail } from "../utils/orderEmails.js";
import { checkOrderContact } from "../utils/orderContact.js";

interface createCartForUser {
  userId: string;
}

const createCartForUser = async ({ userId }: createCartForUser) => {
  const cart = await cartModel.create({ userId, totalAmount: 0 });
  await cart.save();
  return cart;
};

interface GetActiveCartForUser {
  userId: string;
  populateProduct?: boolean;
}

export const getActiveCartForUser = async ({
  userId,
  populateProduct,
}: GetActiveCartForUser) => {
  let cart;
  if (populateProduct) {
    cart = await cartModel
      .findOne({ userId, status: "active" })
      .populate("items.product");
  } else {
    cart = await cartModel.findOne({ userId, status: "active" });
  }

  if (!cart) {
    cart = await createCartForUser({ userId });
  }

  return cart;
};

interface ClearCart {
  userId: string;
}

export const clearCart = async ({ userId }: ClearCart) => {
  const cart = await getActiveCartForUser({ userId });

  cart.items = [];
  cart.totalAmount = 0;

  await cart.save();

  return {
    data: await getActiveCartForUser({ userId, populateProduct: true }),
    statusCode: 200,
  };
};

interface AddItemToCart {
  productId: any;
  quantity: number;
  userId: string;
}

export const addItemToCart = async ({
  productId,
  quantity,
  userId,
}: AddItemToCart) => {
  // نتأكد إن الكمية رقم صحيح وأكبر من صفر (يمنع السالب والكسور)
  if (!Number.isInteger(quantity) || quantity < 1) {
    return {
      data: "Quantity must be a positive whole number",
      statusCode: 400,
    };
  }
  const cart = await getActiveCartForUser({ userId });

  //Does the itme exist in the cart?
  const existsInCart = cart.items.find(
    (p) => p.product.toString() === productId,
  );

  if (existsInCart) {
    return { data: "Item already exists in cart!", statusCode: 400 };
  }

  // Fetch the product
  const product = await productModel.findById(productId);

  if (!product) {
    return { data: "Product not found!", statusCode: 400 };
  }

  if (product.stock < quantity) {
    return { data: "Low stock for item", statusCode: 400 };
  }

  cart.items.push({
    product: productId,
    unitPrice: product.price,
    quantity: quantity,
  });

  //update the total amount for the cart
  cart.totalAmount += product.price * quantity;

  await cart.save();

  return {
    data: await getActiveCartForUser({ userId, populateProduct: true }),
    statusCode: 200,
  };
};

interface UpdateItemInCart {
  productId: any;
  quantity: number;
  userId: string;
}

export const updateItemInCart = async ({
  productId,
  quantity,
  userId,
}: UpdateItemInCart) => {
  // نتأكد إن الكمية رقم صحيح وأكبر من صفر (يمنع السالب والكسور)
  if (!Number.isInteger(quantity) || quantity < 1) {
    return {
      data: "Quantity must be a positive whole number",
      statusCode: 400,
    };
  }
  const cart = await getActiveCartForUser({ userId });
  const existsInCart = cart.items.find(
    (p) => p.product.toString() === productId,
  );

  if (!existsInCart) {
    return { data: "Item not exist in cart", statusCode: 400 };
  }

  const product = await productModel.findById(productId);

  if (!product) {
    return { data: "Product not found!", statusCode: 400 };
  }

  if (product.stock < quantity) {
    return { data: "Low stock for item", statusCode: 400 };
  }

  const otherCartItems = cart.items.filter(
    (p) => p.product.toString() !== productId,
  );

  let total = calculateCartTotalItems({ cartItems: otherCartItems });

  existsInCart.quantity = quantity;
  total += existsInCart.quantity * existsInCart.unitPrice;

  cart.totalAmount = total;

  await cart.save();

  return {
    data: await getActiveCartForUser({ userId, populateProduct: true }),
    statusCode: 200,
  };
};

interface DeleteItemInCart {
  productId: any;
  userId: string;
}

export const deleteItemInCart = async ({
  userId,
  productId,
}: DeleteItemInCart) => {
  const cart = await getActiveCartForUser({ userId });
  const existsInCart = cart.items.find(
    (p) => p.product.toString() === productId,
  );

  if (!existsInCart) {
    return { data: "Item not exist in cart", statusCode: 400 };
  }

  const otherCartItems = cart.items.filter(
    (p) => p.product.toString() !== productId,
  );

  const total = calculateCartTotalItems({ cartItems: otherCartItems });

  cart.items = otherCartItems;
  cart.totalAmount = total;

  await cart.save();

  return {
    data: await getActiveCartForUser({ userId, populateProduct: true }),
    statusCode: 200,
  };
};

const calculateCartTotalItems = ({ cartItems }: { cartItems: ICartItem[] }) => {
  const total = cartItems.reduce((sum, product) => {
    sum += product.quantity * product.unitPrice;
    return sum;
  }, 0);

  return total;
};

interface Checkout {
  userId: string;
  address: unknown;
  phone: unknown;
  city: unknown;
}

export const checkout = async ({ userId, address: rawAddress, phone: rawPhone, city: rawCity }: Checkout) => {
  // نفحص بيانات التوصيل كلها قبل ما نلمس المخزون أو ننشئ الطلب
  const contact = checkOrderContact({ phone: rawPhone, city: rawCity });
  if ("message" in contact) {
    return { data: { message: contact.message }, statusCode: 400 };
  }
  const { phone, city } = contact;
  const address = typeof rawAddress === "string" ? rawAddress.trim() : "";
  if (!address) {
    return { data: { message: "Please add the address" }, statusCode: 400 };
  }

  const cart = await getActiveCartForUser({ userId });
  // إذا السلة فاضية نوقف هنا، عشان ما ينشئ طلب بقيمة صفر
  if (cart.items.length === 0) {
    return { data: { message: "Cart is empty" }, statusCode: 400 };
  }

  const orderItems: IOrderItem[] = [];

  // Loop cartItems and create orderItems
  for (const item of cart.items) {
    const product = await productModel.findById(item.product);

    if (!product) {
      return { data: { message: "Product not found" }, statusCode: 400 };
    }
    // نتأكد إن الكمية المطلوبة متوفرة في المخزون قبل ما نكمل الطلب
    if (product.stock < item.quantity) {
      return { data: { message: `Not enough stock for ${product.title}` }, statusCode: 400 };
    }

    const orderItem: IOrderItem = {
      productTitle: product.title,
      productImage: product.image,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    };

    orderItems.push(orderItem);
  }

  // نسجل هنا المنتجات اللي نقصنا مخزونها، عشان نقدر نرجعها لو صار شي
  const reserved: ICartItem[] = [];

  for (const item of cart.items) {
    // ننقص المخزون بس إذا الكمية متوفرة ($gte = أكبر من أو يساوي)
    const updated = await productModel.findOneAndUpdate(
      { _id: item.product as any, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
    );

    // ما لقى كمية كافية: يعني أحد سبقه واشتراها
    if (!updated) {
      // نرجع مخزون المنتجات اللي نقصناها قبل، لأن الطلب ما تم
      for (const done of reserved) {
        await productModel.findByIdAndUpdate(done.product, {
          $inc: { stock: done.quantity },
        });
      }
      return { data: { message: "Sorry, an item just sold out" }, statusCode: 400 };
    }

    reserved.push(item);
  }
  const order = await orderModel.create({
    orderItems,
    total: cart.totalAmount,
    address,
    phone,
    city,
    userId,
  });

  //Update the cart status to be completed
  cart.status = "completed";
  await cart.save();

  void sendOrderEmail(order);

  return { data: order, statusCode: 200 };
};

// newPrice = السعر الجديد، أو null إذا المنتج انحذف
export const syncProductInCarts = async (
  productId: string,
  newPrice: number | null,
) => {
  // نجيب كل السلات المفتوحة اللي فيها هذا المنتج
  const carts = await cartModel.find({
    status: "active",
    "items.product": productId as any,
  });

  for (const cart of carts) {
    if (newPrice === null) {
      // المنتج انحذف: نشيله من السلة
      cart.items = cart.items.filter((p) => p.product.toString() !== productId);
    } else {
      // السعر تغير: نحط الجديد
      const item = cart.items.find((p) => p.product.toString() === productId);
      if (item) item.unitPrice = newPrice;
    }
    // نحسب المجموع من جديد
    cart.totalAmount = calculateCartTotalItems({ cartItems: cart.items });
    await cart.save();
  }
};
