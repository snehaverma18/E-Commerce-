import { Course } from "../models/Course.model.js"
import { Purchase } from "../models/Purchase.model.js"
import { v2 as cloudinary } from 'cloudinary'

export const createCourse=async(req,res)=>{
    const adminId=req.adminId
    const {title,description,price}=req.body
   try{
    if(!title || !description || !price){
        return res.status(400).json({message:"All fields are required"})
    }
    const {image}=req.files

    if(!req.files || Object.keys(req.files).length===0){
        return res.status(400).json({errors:"No file uploaded"})
    }
    const allowedFormat=["image/png","image/jpg","image/jpeg"]

    if(!allowedFormat.includes(image.mimetype)){
        return res.status(400).json({errors:"Invalid file format. Only PNG,JPG and JPEG are allowed"})
    }

    //Cloudinary code
    const cloud_response=await  cloudinary.uploader.upload(image.tempFilePath)
    if(!cloud_response || cloud_response.error){
        return res.status(400).json({errors:"Error uploading file to cloudinary"})
    }

    const courseData={
        title,
        description,
        price,
        image:{
            public_id:cloud_response.public_id,
            url:cloud_response.url
        },
        creatorId:adminId

    }
    const course=await Course.create(courseData)
    res.json({message:"Course created successfully",course})

   }catch(err){
    console.log(err)
    res.status(500).json({message:"Error creating course"})
   }



}

export const updateCourse=async(req,res)=>{
    const adminId=req.adminId
    const {courseId}=req.params
    const{title,description,price,image}=req.body

    try{
        const courseSearch=await Course.findById(courseId);
        if(!courseSearch){
            return res.status(404).json({error:"Course not found"})
        }
        const course=await Course.updateOne({
            _id:courseId,
            creatorId:adminId

        },{
            title,
            description,
            price,
            image:{
                public_id:image?.public_id,
                url:image?.url
            }
        })
        res.json({message:"Course updated successfully",course})

    }catch(err){
        console.log(err)
        res.status(400).json({message:"Error in course updating",err})
    }

}

export const deleteCourse=async(req,res)=>{
     const adminId=req.adminId
    const{courseId}=req.params
    
    try{
       const course=await Course.findOneAndDelete({
        _id:courseId,
        creatorId:adminId
       })

       if(!course){
        return res.status(400).json({error:"Course not found"})
       }
       res.status(200).json({message:"Course deleted successfully"})
        

    }catch(err){
       console.log(err)
       res.status(400).json({message:"Error deleting data",err}) 
    }

    
}

export const getCourses=async(req,res)=>{
    try{
        const courses=await Course.find()
        res.status(201).json({courses})

    }catch(err){
        console.log("Error getting courses:",err)
        return res.status(500).json({message:"Error getting courses",err})

    }

}

export const courseDetails=async(req,res)=>{
    const{courseId}=req.params
    try{
        const courseData=await Course.findById(courseId)
        if(!courseData){
            return res.status(400).json({message:"Course not found"})
        }
        res.status(200).json({courseData})

    }catch(err){
        console.log("Error getting the deatils",err)
        res.status(400).json({message:"Error getting the details",err})
    }

}

export const buyCourse=async(req,res)=>{
    console.log("buyCourse")
    const{courseId}=req.params
    const userId=req.userId;
    try{
        const course=await Course.findById(courseId);
        if(!course){
            return res.status(400).json({message:"Course not found"})
        }
        const existingPurchase=await Purchase.findOne({courseId,userId});
        if(existingPurchase){
            return res.status(400).json({message:"You have already purchased this course"})
        }
        const newPurchase=await Purchase.create({
            courseId,
            userId
        });
        res.status(200).json({message:"Course purchased successfully",newPurchase})


    }catch(err){
        console.log("Error in buying course",err)
        res.status(400).json({message:"Error in buying course",err})
    }

}

