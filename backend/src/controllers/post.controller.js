import { ApiError } from "../utils/ApiError";
import { Post } from "../models/post.model.js";

const createPost=async (req,res,next)=>{
    
    try {
        const {content} = req.body
        if(typeof content!==String && !content.trim()){
            throw new ApiError(400,"post content required")
        }
    
        const post = await Post.create({
            author: req.user._id,
            content: content.trim()
        })
    
        return res
                .status(201)
                .json({
                    success: true,
                    data: post,
                    message: "Post Created"
                })
    } catch (error) {
        return next(error)
    }
 }

 const fetchCurrentUserPosts =async (req,res,next)=>{

    try {
        const posts = await Post.findOne({author:req.user._id})
        
        return res
            .status(200)
            .json({
                success: true,
                data: posts,
                message: "posts retrieved successfully!"
            })
    } catch (error) {
        return next(error)
    }
 }


const fetchAllPosts = async (req,res,next)=>{
    try {
        const posts = await Post.find()
            .sort({createdAt : -1})
            .populate("author","username avatar")
    
            return res
                    .status(200)
                    .json({
                        success: true,
                        data: posts,
                        message:"data retrieved successfully!"
                    })
    } catch (error) {
        return next(error)
    }
}

 export {
    createPost,
    fetchCurrentUserPosts
 }