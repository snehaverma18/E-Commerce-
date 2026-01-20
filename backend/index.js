import dotenv from "dotenv"
import express from "express"
import mongoose from "mongoose"
import router from "./routes/Course.route.js"
import userRoute from "./routes/User.route.js"
import adminRoute from "./routes/Admin.route.js"
import { v2 as cloudinary } from 'cloudinary'
import fileUpload from "express-fileupload"
import cookieParser from "cookie-parser"

dotenv.config()
const app=express()

//Middleware
app.use(express.json())
app.use(cookieParser())
app.use(fileUpload({
    useTempFiles : true,
    tempFileDir : '/tmp/'
}));

const port=process.env.PORT||3000
const db_uri=process.env.MONGO_URI



try{
    await mongoose.connect(db_uri)
    console.log("Connected to MongoDb")

}catch(err){
    console.log(err)
    
}
app.use("/api/course",router)
app.use("/api/user",userRoute)
app.use("/api/admin",adminRoute)
cloudinary.config({ 
  cloud_name: process.env.cloud_name,
  api_key: process.env.api_key, 
  api_secret:process.env.api_secret
});

app.listen(port,()=>{
    console.log("Server is running on port 3000")
})