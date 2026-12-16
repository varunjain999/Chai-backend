import {useState,useEffect} from "react"
import { Outlet, useNavigate , Navigate} from "react-router-dom"
import { useAuth } from "../context/authContext"

function ProtectedRoutes(){
    const {user, loading } = useAuth()

    if(loading){
        return <h1>checking authentication...</h1>
    }
    if(!user ){
        return <Navigate to ='/login' replace/>
    }

    return <Outlet/>
}

export default ProtectedRoutes