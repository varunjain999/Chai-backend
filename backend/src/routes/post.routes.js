import { Router } from "express";
import { createPost } from "../controllers/post.controller";
const router = Router()


import { verifyJWT } from "../middlewares/auth.middleware";

router.route('/').post(verifyJWT,createPost)
router.route('/profile')
export default router