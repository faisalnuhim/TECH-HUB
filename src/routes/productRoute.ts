import express, { request, response } from "express";
import { getAllproducts } from "../services/productService.js";


const router = express.Router()


router.get('/', async (request,response) => {
    try{
        const products = await getAllproducts();
        response.status(200).send(products)
    }
    catch(err){
        response.status(500).send("Something went Wrong!");
    }
})

export default router;