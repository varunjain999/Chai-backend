import { useState } from "react"
import { loginUser } from "../api/auth.js"
import {useNavigate} from "react-router-dom"
import {useAuth} from "../context/authContext.jsx"

function LoginForm(){
        const {fetchUser} = useAuth()
        const navigate= useNavigate()
        const [message,setMessage]= useState("")
        const [loading, setLoading]= useState(false)  
        
    async function loginHandle(e){
            
            e.preventDefault()
            setMessage("")
            const formdata = new FormData(e.target)
            const credentials = {
                username: formdata.get("username"),
                email: formdata.get("email"),
                password: formdata.get("password")
            };
            
            setLoading(true)

            try{
                const response = await loginUser(credentials)
                console.log("Logged in:" , response.data)
                const user = await fetchUser()
                
                if(user){
                  e.target.reset()
                  navigate("/home", {replace:true})
  
                }
                
               
            }catch(err){
                console.log(err)
                setMessage(err.response?.data?.message)
            }finally{
                setLoading(false)
            }
    }


return(
    <main>
        <form onSubmit={loginHandle}>
            <input name="username" type="text" placeholder="enter your username"/>
            <input name="email" type="email" placeholder="enter your email" />
            <input name="password" type="password" placeholder="enter your password" />
            <button type="submit" disabled={loading}>{loading ? "logging in..." : "Login"}</button>
        </form>

        {message && <p>{message}</p>}
    </main>
)
    

}


export default LoginForm