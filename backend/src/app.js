import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express()

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))

app.use(express.json({limit : "16kb"}))
app.use(express.urlencoded({extended: true, limit:"16kb"}))
app.use(express.static("public"))
app.use(cookieParser())

//routes import
import userRouter from "./routes/user.routes.js"
import errorHandler from "./middlewares/errorHandler.middlleware.js"
import postRouter from "./routes/post.routes.js"
//routes decleration
app.use("/api/v1/users", userRouter)
app.use("/api/v1/post",postRouter)


app.use(errorHandler) // m handling error using ApiError ,
export default app