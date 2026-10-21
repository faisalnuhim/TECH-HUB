import express, { request, response } from "express";
import { getActiveCartForUser } from "../services/cartService.js";
import validateJWT from "../middlewares/validateJWT.js";

const router = express.Router();

router.get('/' ,validateJWT , async (request,response) => { 
    const userId = request.user._id;
    const cart = await getActiveCartForUser({userId})
    response.status(200).send(cart);
})

export default router;