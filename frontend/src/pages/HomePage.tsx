import  Container  from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import ProductCard from "../components/ProductCard";
import { useEffect, useState } from "react";
import type { Product } from "../types/Product";
import { BASE_URL } from "../constants/baseUrl";
import Box from "@mui/material/Box";

const HomePage = () => {
    const [products, setProducts] = useState<Product[]>([])
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try{
                const response = await fetch (`${BASE_URL}/product`);
                const data = await response.json();
                setProducts(data);
            }
            catch(err ){
                console.error(err);
                setError(true)
            }
        };
        fetchData();
    },[])

    if(error){
        return <Box>Something went wrong, please try again!</Box>
    }

    return ( 
        <Container maxWidth={false} sx={{mt: 2}}>
            <Grid container spacing={2}>
                {products.map((p) => (
                <Grid size={{md:4}} >
                    <ProductCard {...p} />
                </Grid>
                ))}
            </Grid>
        </Container>
    )

}


export default HomePage;