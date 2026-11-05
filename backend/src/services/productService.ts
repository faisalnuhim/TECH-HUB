import { productModel } from "../models/productModel.js";


export const getAllproducts = async () => {
    return await productModel.find()
}

export const seedInitialproducts = async () => {
    try{
        const products = [
        { title: "Dell Laptop", image: "https://imgs.search.brave.com/ODeEc5Djlyh4fW5-LwIhKlNB6FfHevxa5SL-aA8IajM/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLmVi/YXlpbWcuY29tL2lt/YWdlcy9nL0ZXSUFB/ZVN3fktOcXl0QWcv/cy1sNDAwLndlYnA", price: 2500, stock: 10 },
    
                 
    ];


    const existingProducts = await getAllproducts();

    // do insert if not found any products
    if(existingProducts.length === 0){
        await productModel.insertMany(products)
    }

    }
    catch(err){
        console.error("cannot see database", err);
    }
    
}