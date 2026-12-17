import mongoose from "mongoose";

const postSchema =  new mongoose.Schema({
    author :{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    } ,
    content:{
        type: String,
        required: true,
        trim:true
    },
    video:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"Video",
        required: false
    }


},{timestamps:true})

export const Post = mongoose.model("Post",postSchema)
