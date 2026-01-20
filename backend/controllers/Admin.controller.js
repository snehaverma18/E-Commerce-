import { Admin } from "../models/Admin.model.js"
import bcrypt from "bcryptjs"
import {z} from "zod"
import jwt from "jsonwebtoken"
import config  from "../config.js"
export const signUp=async(req,res)=>{
    console.log("Signup route hit")
    
    
    if(!req.body){
        return res.status(400).json({message:"Request body is missing"})
    }
    
    const{firstName,lastName,email,password}=req.body
    
    
    // Validate first before hashing
    const adminSchema=z.object({
        firstName:z.string().min(2,{message:"firstName must be atleast 2 char long" }),
        lastName:z.string().min(2,{message:"lastName must be atleast 2 char long"}),
        email:z.string().email(),
        password:z.string().min(6,{message:"password must be atleast 6 char long"}),


     })

     const validateData=adminSchema.safeParse(req.body);
     if(!validateData.success){
        return res.status(400).json({errors:validateData.error.issues.map(err=>err.message)});
        }

     // Hash password after validation passes
     const salt = await bcrypt.genSalt(10);
     const hashedPassword=await bcrypt.hash(password,salt)

    try{
           const existingAdmin=await Admin.findOne({
        email:email
    })
    if(existingAdmin){
        return res.status(400).json({message:"Admin already exists"})
    }
    const admin=await Admin.create({
        firstName:firstName,
        lastName:lastName,
        email:email,
        password:hashedPassword

    })
    res.status(200).json({message:"Signup succeed",admin})

    }catch(err){
        console.log(err)
        res.status(400).json({message:"Error creating admin",err})
    }
}

export const login=async(req,res)=>{
    if(!req.body){
        return res.status(400).json({message:"Request body is missing"})
    }
    const{email,password}=req.body;
    if(!email || !password){
        return res.status(400).json({message:"Email and password are required"})
    }
    try{
        const admin=await Admin.findOne({email:email})
        if(!admin){
            console.log("admin not found in database");
            return res.status(403).json({message:"Invalid credentials"})
        }
        
        
        
        
        const isPasswordCorrect=await bcrypt.compare(password,admin.password)
        console.log("Password comparison result:", isPasswordCorrect);

        if(!isPasswordCorrect){
            console.log("Password mismatch!");
            return res.status(403).json({message:"Invalid credentials"})
        }
        
        console.log("Login successful!");

        //jwt
        const token = jwt.sign({
            id:admin._id
         }, config.JWT_ADMIN_PASSWORD,{expiresIn:"1d"});

        
         const cookieOptions={
            expires:new Date(Date.now()+24*60*60*1000),
            httpOnly:true,
            secure:process.env.NODE_ENV==="production",
            sameSite:"strict"
         }
         res.cookie("jwt",token,{
            httpOnly:true,
            secure:process.env.NODE_ENV==="production",
            sameSite:"strict",
            maxAge:24*60*60*1000 //24 hours
         }.cookieOptions);

        res.status(200).json({message:"Login successful",admin,token})


    }catch(err){
        console.log("Error in login",err)
        res.status(400).json({message:"Error in login",err})
    }

}

export const  logout=async(req,res)=>{
    console.log("Logout route hit")
    try{
        res.clearCookie("jwt",{
            httpOnly:true,
            secure:process.env.NODE_ENV==="production",
            sameSite:"strict"
        })
       res.status(200).json({message:"Logout successful"})
    }catch(err){
        console.log("Error in logout",err)
        res.status(400).json({message:"Error in logout",err})
    }

}