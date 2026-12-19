import { Router } from "express";
import { createPost, fetchAllPosts } from "../controllers/post.controller.js";
const router = Router()


import { verifyJWT } from "../middlewares/auth.middleware.js";

router.route('/')
        .post(verifyJWT,createPost)
        .get(fetchAllPosts)

export default router