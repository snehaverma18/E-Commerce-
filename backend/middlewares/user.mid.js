import jwt from "jsonwebtoken"
import config from "../config.js"

function userMiddleware(req,res,next){
    console.log("userMiddleware called")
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
        const decoded=jwt.verify(token,config.JWT_USER_PASSWORD)
        req.userId=decoded.id;
        next();
    }catch(err){
        console.log("Error in userMiddleware",err)
        res.status(401).json({message:"Unauthorized"})
    }
}
export default userMiddleware;