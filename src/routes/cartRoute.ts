import express, { request, response } from "express";
import { addItemToCart, getActiveCartForUser } from "../services/cartService.js";
import validateJWT from "../middlewares/validateJWT.js";

const router = express.Router();

router.get('/' ,validateJWT , async (request,response) => { 
    const userId = request.user._id;
    const cart = await getActiveCartForUser({userId})
    response.status(200).send(cart);
})

router.post('/items', validateJWT, async (request, response) => {
    const userId = request.user._id;
    const {productId, quantity} = request.body;
    const res = await addItemToCart({userId, productId, quantity})
    response.status(res.statusCode).send(res.data);
})

export default router;