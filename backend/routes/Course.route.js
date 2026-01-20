import express from "express"
import { courseDetails, createCourse, deleteCourse, getCourses, updateCourse,buyCourse} from "../controllers/Course.controller.js";
import userMiddleware from "../middlewares/user.mid.js";
import adminMiddleware from "../middlewares/admin.mid.js";
const router=express.Router();

router.post("/create",adminMiddleware,createCourse)
router.put("/update/:courseId",adminMiddleware,updateCourse)
router.delete("/delete/:courseId",adminMiddleware,deleteCourse)
router.get("/courses",getCourses)
router.post("/buy/:courseId",userMiddleware,buyCourse)
router.get("/:courseId",courseDetails)


export default router