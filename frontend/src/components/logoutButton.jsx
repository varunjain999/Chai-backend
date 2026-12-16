import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { logoutUser } from "../api/auth"
function Logout(){
    const navigate = useNavigate()
    const[loading,setLoading]= useState(false)
    const[message,setMessage]= useState("")

    async function handleLogout(e){
        e.preventDefault()
        setLoading(true)
        try{
            const response = await logoutUser()
            console.log(response?.data)
            
            setMessage("user logged out succesfully!")
            navigate('/login')
        }catch(err){
            console.log(err.response?.data?.message)
            setMessage(err.response?.data?.message || "error during logout")
        }
        
    }

    return (
        <main>
        <form onSubmit={handleLogout}>
        <button type="submit" disabled={loading}>{loading ? "logging out.." : "logout"}</button>
        
    </form>
        {message && <p>{message}</p>}
    </main>
    )

    
}

export default  Logout