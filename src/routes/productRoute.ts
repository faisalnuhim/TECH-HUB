import express, { request, response } from "express";
import { getAllproducts } from "../services/productService.js";


const router = express.Router()


router.get('/', async (request,response) => {
    const products = await getAllproducts();
    response.status(200).send(products)
})

export default router;