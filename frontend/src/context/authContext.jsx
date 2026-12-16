import { createContext , useContext , useEffect, useState } from "react";
import { getCurrentUser } from "../api/auth";

const AuthContext= createContext()

export const AuthProvider=({children})=>{
    const [user,setUser] = useState(null)
    const [loading,setLoading]= useState(true)

    const fetchUser = async ()=>{
        try {
            
            const response = await getCurrentUser()
    
            setUser(response.data.data)
            return response.data.data

        } catch (error) {
            return null

        }finally{
            setLoading(false)
        }
        
    }

    useEffect(()=>{
        fetchUser()
    },[])

    return (
        <AuthContext.Provider value={{
            user,setUser,loading,fetchUser
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)