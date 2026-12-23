import express from "express";
import { addItemToCart, checkout, clearCart, deleteItemInCart, getActiveCartForUser, updateItemInCart } from "../services/cartService.js";
import validateJWT from "../middlewares/validateJWT.js";

const router = express.Router();

router.get('/' ,validateJWT , async (request,response) => { 
    try{
        const userId = request.user._id;
        const cart = await getActiveCartForUser({userId, populateProduct: true})
        response.status(200).send(cart);
    }
    catch(err){
        response.status(500).json({ message: "Something went wrong" });
    }
})

// عمليه اضافه للكارت
router.post('/items', validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const {productId, quantity} = request.body;
        const res = await addItemToCart({userId, productId, quantity})
        response.status(res.statusCode).json(res.data);
    }
    catch(err){
        response.status(500).json({ message: "Something went wrong" });
    }
})


// عمليه ابديت للكارت
router.put("/items", validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const {productId, quantity} = request.body; // مطلوب تدخله كميه والايدي
        const res = await updateItemInCart({userId, productId, quantity})
        response.status(res.statusCode).json(res.data);
    }
    catch(err){
        response.status(500).json({ message: "Something went wrong" });
    }
})


// عمليه حذف منتج من الكارت
router.delete("/items/:productId", validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const {productId} = request.params;
        const res = await deleteItemInCart({userId, productId});
        response.status(res.statusCode).json(res.data);
    }
    catch(err){
        response.status(500).json({ message: "Something went wrong" });
    }
})


// عمليه حذف للكارت كامل
router.delete("/", validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const res = await clearCart({userId});
        response.status(res.statusCode).json(res.data);
    }
    catch(err){
        response.status(500).json({ message: "Something went wrong" });
    }
})


//
router.post("/checkout", validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const {address, phone, city} = request.body ?? {};
        const res = await checkout({userId, address, phone, city});
        response.status(res.statusCode).json(res.data);
    }
    catch(err){
        response.status(500).json({ message: "Something went wrong" });
    }
})

export default router;