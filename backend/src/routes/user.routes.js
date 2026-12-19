import { Router } from "express"
import {logoutUser,loginUser, registerUser, refreshAccessToken, getCurrentUser} from "../controllers/user.controller.js"
const router = Router()


import {upload} from "../middlewares/multer.middleware.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"
import { fetchCurrentUserPosts } from "../controllers/post.controller.js"

router.route("/register").post(
    upload.fields([
        {
            name:"avatar",
            maxCount:1
        },
        {
            name:"coverImage",
            maxCount: 1
        }
    ]),
    registerUser
)

router.route("/login").post(loginUser)

router.route("/logout").post(verifyJWT,logoutUser)
router.route("/refresh-token").post(refreshAccessToken)

router.route('/current-user').get(verifyJWT,getCurrentUser)
router.route('/me/posts').get(verifyJWT,fetchCurrentUserPosts)

export default router