import express, { request, response } from "express";
import { addItemToCart, checkout, clearCart, deleteItemInCart, getActiveCartForUser, updateItemInCart } from "../services/cartService.js";
import validateJWT from "../middlewares/validateJWT.js";
import { Checker } from "typescript/unstable/sync";

const router = express.Router();

router.get('/' ,validateJWT , async (request,response) => { 
    try{
        const userId = request.user._id;
        const cart = await getActiveCartForUser({userId, populateProduct: true})
        response.status(200).send(cart);
    }
    catch(err){
        response.status(500).send("Something went Wrong!");
    }
})

// عمليه اضافه للكارت
router.post('/items', validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const {productId, quantity} = request.body;
        const res = await addItemToCart({userId, productId, quantity})
        response.status(res.statusCode).send(res.data);
    }
    catch(err){
        response.status(500).send("Something went Wrong!");
    }
})


// عمليه ابديت للكارت
router.put("/items", validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const {productId, quantity} = request.body; // مطلوب تدخله كميه والايدي
        const res = await updateItemInCart({userId, productId, quantity})
        response.status(res.statusCode).send(res.data);
    }
    catch(err){
        response.status(500).send("Something went Wrong!");
    }
})


// عمليه حذف منتج من الكارت
router.delete("/items/:productId", validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const {productId} = request.params;
        const res = await deleteItemInCart({userId, productId});
        response.status(res.statusCode).send(res.data);
    }
    catch(err){
        response.status(500).send("Something went Wrong!");
    }
})


// عمليه حذف للكارت كامل
router.delete("/", validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const res = await clearCart({userId});
        response.status(res.statusCode).send(res.data);
    }
    catch(err){
        response.status(500).send("Something went Wrong!");
    }
})


//
router.post("/checkout", validateJWT, async (request, response) => {
    try{
        const userId = request.user._id;
        const {address} = request.body;
        const res = await checkout({userId, address});
        response.status(res.statusCode).send(res.data);
    }
    catch(err){
        response.status(500).send("Something went Wrong!");
    }
})

export default router;