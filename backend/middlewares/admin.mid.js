import jwt from "jsonwebtoken"
import config from "../config.js"

function adminMiddleware(req,res,next){
    console.log("adminMiddleware called")
    // Try to get token from cookie first, then from Authorization header
    let token = req.cookies?.jwt;
    
    if(!token){
        const authHeader=req.headers.authorization;
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({message:"No token provided"})
        }
        token=authHeader.split(" ")[1];
    }
    
    try{
        if(!token){
            return res.status(401).json({message:"Unauthorized"})
        }
        const decoded=jwt.verify(token,config.JWT_ADMIN_PASSWORD)
        req.adminId=decoded.id;
        next();
    }catch(err){
        console.log("Error in adminMiddleware",err)
        res.status(401).json({message:"Unauthorized"})
    }
}
export default adminMiddleware;