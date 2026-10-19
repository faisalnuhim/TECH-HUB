// اي شي له علاقه باليوزر بننشأها هنا 
//like register and login

import { findNextToken } from "typescript/unstable/ast";
import { userModel } from "../models/userModel.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken'; 


interface RegisterParams{
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}
export const register = async ({firstName, lastName, email, password}: RegisterParams) => {

    // check if user is aleardy exist in database, use await when call data from backend like email.
    const findUser = await userModel.findOne({email})
    
    if(findUser){
        return{data: "user is already exsits!", statusCode: 400}
    }

    const hashPassword = await bcrypt.hash(password, 10)
    const newUser = new userModel({email, password: hashPassword, firstName, lastName})
    await newUser.save()

    return {data: generateJWT({firstName, lastName, email}), statusCode: 200};
}

interface loginParams{
    email: string;
    password: string;
}
export const login = async ({email, password}: loginParams) => {
    const findUser = await userModel.findOne({email})

     if(!findUser){
        return{data: "Incorrect email or password!", statusCode: 400}
    }

    const passoerdMatch =await bcrypt.compare(password, findUser.password);
    if(passoerdMatch){
        return {data: generateJWT({email, firstName: findUser.firstName, lastName: findUser.lastName}), statusCode: 200};
    }

    return{data: "Incorrect email or password!", statusCode: 400}
}

const generateJWT = (data: any) => {
    return jwt.sign(data, 'REDACTED', {expiresIn: '24h'})
}
