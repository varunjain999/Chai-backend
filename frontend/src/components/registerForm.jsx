import { useState } from "react";
import { registerUser } from "../api/auth";
import axios from "axios";


function Register(){
    const [message,setMessage]=useState("")
    const [loading,setLoading] = useState(false);
        const handleSubmit= async(e)=>{
                e.preventDefault()
                setMessage("")
                setLoading(true)
                try{
                    const formData = new FormData(e.target)
                    
                    const response = await axios.post("http://localhost:8000/api/v1/users/register",formData,{
                        withCredentials: true,
                    })
                    //const response = await registerUser(formData)
                    console.log("registered User",response)
                    setMessage("Account created successfully!")

                    e.target.reset()
                }catch(err){
                    console.log("registration error",err)
                    setMessage(err.response?.data?.message ||   "Registration failed. Please try again.") 
                }finally{
                    setLoading(false)
                }
        }



return (
    <main>
        <h1>Account Registration</h1>

        <form
        onSubmit={handleSubmit}>

            <input name="fullname" type="text" placeholder="enter full name" required/>
            <input name="email" type="email" placeholder="Enter your email"required />
            <input name="username" type="text" placeholder="Choose a username" required/>
            <input name="password" type="password" placeholder="Enter your password"required />
            <input name="avatar" type="file" accept="image/*" required />
            <input name="coverImage" type="file" accept="image/*"/>
            <button type="submit" disabled={loading}>{loading ? "Registering..." : "Register"}</button>
        </form>

        {message && <p role="status">{message}</p>}

    </main>
    
)
}

export default Register