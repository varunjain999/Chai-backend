import {asyncHandler} from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js";
import {User} from "../models/user.model.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
import { subscription } from "../models/subscriptions.model.js";

const generateAccessAndRefreshToken = async(userId)=>{
    
       const user = await User.findOne(userId)
       const accessToken = user.generateAccessToken()
       const refreshToken = user.generateRefreshToken()

       user.refreshToken=refreshToken
       await user.save({validateBeforeSave : false})
        //if not validateBeforeSave, to wo sab maangega,like password required true kr rakha hai schema mei,to wo sab mangega save krne pr
    
       return {accessToken,refreshToken}

    
        //throw new ApiError(500,"something went wrong while genereating refresh and access token")
    
}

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

const loginUser = asyncHandler(async(req,res)=>{
    //input user details
    const {email,username,password}= req.body
    if(!(email || username)){
        throw new ApiError(400,"username or password is required")
    }

    //check if exists or not
    
        const user = await User.findOne({
            $or: [{username},{email}]
        })
            
        if(!user){
            throw new ApiError(404,"user does not exist")
        }
        
        
    
    //check details/password
        const isPasswordValid = await user.isPasswordCorrect(password)

        if(!isPasswordValid){
            throw new ApiError(401,"incorrect password")
        }
    
    //generate tokens
        const {accessToken,refreshToken} = await generateAccessAndRefreshToken(user._id)

        //now hamare pass user purana wala hai jisme token nhi hai,so either we can update user,or we call call findOne query firse if not expensive

        const loggedInUser =await User.findById(user._id).select(
            "-password -refreshToken"
        )

        
    //send cookies

    const options = {
        httpOnly: true,
        secure : true
    } //now can be modified by the backend only

    return res.status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",refreshToken,options)
        .json(
            new ApiResponse(
            200,
            {
                user: loggedInUser,
                accessToken,
                refreshToken
            },
            "User logged in Successfully"
    )
        )

    
})

const logoutUser = asyncHandler(async(req,res)=>{
        //now, logout krne ke liye user find kaise kre...firse username email etc to nhi dalwa sakte user.findOne krne ke liye
        //ek middleware chala diya iske pehele, to usme req.user mei mene poori id daldi thi jwt se extract krke(check auth.middleware)

        await User.findByIdAndUpdate(
            req.user._id,
            {
                $set: {refreshToken: undefined}
            },
            {
                new: true //updated value milegi return krne pr
            }
        )

        const options = {
            httpOnly: true,
            secure: true
        }

        return res.status(200).clearCookie("accessToken",options).clearCookie("refreshToken",options).json(new ApiResponse(200,{},"user logged out"))
})

const refreshAccessToken = asyncHandler(async(req,res)=>{
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if(!incomingRefreshToken){
        throw new ApiError (401,"unauthorized access")
    }

    try {
        const decodedRefreshToken = jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)
    
        const user = await User.findById(decodedRefreshToken?._id)
    
        if(!user){
            throw new ApiError (401,"invalid refresh token")
        }
    
        if(incomingRefreshToken !== user?.refreshToken){
            throw new ApiError (401,"refresh token expired/invalid")
        }
    
        const {accessToken,refreshToken} = await generateAccessAndRefreshToken(user._id)
    
        const options = {
            httpOnly: true,
            secure: true
        }
    
        return res.status(200)
            .cookie("accessToken",accessToken,options)
            .cookie("refreshToken",refreshToken,options)
            .json({
                success: true,
                data: {
                    accessToken,
                    refreshToken
                },
                message:"token renewed"
            })
    } catch (error) {
        throw new ApiError(401,error?.message || "error while refreshing access token")
    }


})

const changeCurrentPassword  = asyncHandler(async(req,res)=>{
    const {oldPassword, newPassword} = req.body;


    const user = await User.findById(req.user?._id)

    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if(!isPasswordCorrect){
        throw new ApiError(400,"old password is incorrect")
    }


    user.password= newPassword
    await user.save({validateBeforeSave: false})

    return res.status(200)
        .json(new ApiResponse(200,{},"Password Changed Successfully"))

})

const getCurrentUser = asyncHandler(async(req,res)=>{
    return res.status(200)
              .json(new ApiResponse(200,req.user,"current User fetched successfully")
)})

const updateAccountDetails = asyncHandler(async(req,res)=>{
    const {fullName,email} = req.body

    if(!fullName || !email ) {
        throw new ApiError(400,"All fields are required")
    }


    const user = await User.findByIdAndUpdate(req.user?._id,
        {
            $set: {
                fullName,
                email
             }
        },
        {new: true}
    ).select("-password")

    return res.status(200)
            .json(new ApiResponse(200,user,"account details updated"))


})

const updateUserAvatar = asyncHandler(async(req,res)=>{
        const avatarLocalPath = req.file?.path

        if(!avatarLocalPath) throw new ApiError(400 , "Avatar file missing")

        const avatar = await uploadOnCloudinary(avatarLocalPath)

        if(!avatar.url) throw new ApiError(400,"error while uploading avatar")

        const user = await User.findByIdAndUpdate(
            req.user?._id,{
                $set: {
                    avatar: avatar.url
                }
            },{new: true}
        ).select("-password")
        

        //delete old avatar


        return res.status(200)
            .json(new ApiResponse(200,user,"avatar updated successfully"))
})

const updateUserCoverImage = asyncHandler(async(req,res)=>{
        const coverImageLocalPath = req.file?.path

        if(!coverImageLocalPath) throw new ApiError(400 , "cover image file missing")

        const coverImage = await uploadOnCloudinary(coverImageLocalPath)

        if(!coverImage.url) throw new ApiError(400,"error while uploading cover Image")

        const user = await User.findByIdAndUpdate(
            req.user?._id,{
                $set: {
                    coverImage: coverImage.url
                }
            },{new: true}
        ).select("-password")

        return res.status(200)
            .json(new ApiResponse(200,user,"coverImage updated successfully"))
})

const getUserChannelProfile = asyncHandler(async(req,res)=>{
    const {username} = req.params

    if(!username?.trim()){
        throw new ApiError(400,"username missing")
    }

    //const user = await User.find({username})
    const channel = await User.aggregate([
        {
            $match:{
                username: username.toLowerCase()
            }
        },
        {
            $lookup:{
                from:"subscriptions",
                localField:"_id",
                foreignField:"channel",
                as:"subscribers"
            }
        },
        {
            $lookup:{
                from:"subscriptions",
                localField:"_id",
                foreignField:"subscriber",
                as:"subscribedTo"
            }
        },
        {
            $addFields:{
                subscribersCount:{
                    $size: "$subscribers"
                },
                channelsSubscribedToCount:{
                    $size:"$subscribedTo"
                },
                isSubscribed:{
                    $condition:{
                        if:{$in: [req.user?._id,"$subscribers.subscriber"]},
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: {
                fullName : 1,
                username: 1,
                subscribersCount:1,
                channelsSubscribedToCount:1,
                isSubscribed:1,
                avatar:1,
                coverImage:1,
                email:1
            }
        }
    ])

    if(!channel?.length){
        throw ApiError(404,"channel does not exists")
    }

    return res.status(200)
              .json(
                new ApiResponse(200,channel[0],"user channel fetched successfully")
              )
})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
    getUserChannelProfile
}