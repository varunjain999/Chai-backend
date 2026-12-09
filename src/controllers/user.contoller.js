import {asyncHandler} from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js";
import {User} from "../models/user.model.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";


const registerUser = asyncHandler(async(req,res)=>{
    //1)take input from frontend
    const {fullname,email,username,password} = req.body;

    //1.1)multer file handling in user routes
    
    
    //2)validation

    /* if(fullname===""){
         throw new ApiError(400,"fullname is required")
     }
    or a better way */

    if([fullname,email,username,password].some((it)=>it?.trim()==="")){
        throw new ApiError(400,"inputs not correct/ or empty")
    }

    //3) if user exists or not?
    const existedUser = await User.findOne({
        $or:[{ username },{ email }]
    })

    if(existedUser){
        throw new ApiError(400,"username or email already exists")
    }

    //4)images , avatar checking
    /* since we used multer wala middleware("upload") ,we got more access to req.----
    */
    console.log("REQ.FILES: ====== ",req.files)
    const avatarLocalPath = req.files?.avatar[0]?.path
    //const coverImageLocalPath = req.files?.coverImage[0]?.path

    let coverImageLocalPath
    if(req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length>0){
        coverImageLocalPath=req.files.coverImage[0].path
    }

    if(!avatarLocalPath){
        throw new ApiError(400,"avatar image required")

    }

    //5)upload to cloudinary
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage= await uploadOnCloudinary(coverImageLocalPath);

    if(!avatar){
        throw new ApiError(400,"avatar file not uploaded to cloudinary...")
    }

    //6) create user in mongoDB
    const user = await User.create({
        fullname,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()

    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if(!createdUser){
        throw new ApiError(500,"something went wrong while registering a user")
    }

    return res.status(201).json(
        new ApiResponse(200,createdUser,"User Registered Successfully")
    )
})

export {
    registerUser,
}