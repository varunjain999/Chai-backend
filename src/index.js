import dotenv from 'dotenv'
import connectDB from "./db/index.js"
import app from "./app.js"


dotenv.config({
    path: './env'
})

connectDB()
    .then(()=>{
        app.on("error",(error)=>{
            console.log("ERROR : ", error)
            throw error
        })
        app.listen(process.env.PORT || 8000,()=>{
            console.log(`server is running at ${process.env.PORT}`)
        })
    })
    .catch((err)=>{
        console.log("Mongo db connection Failed",err)
    })


/*
;( async() => {
    try{
        await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
    
        app.listen(process.env.PORT, ()=> {
            console.log(`App listening on port ${process.env.PORT}`)
        })
    
    }catch(err){
        console.error("ERROR: ",error)
        throw err
    }
})()

*/