import Logout from "./logoutButton"
import PostCard from "./postCard"
import { fetchAllPosts } from "../api/auth"
import { useState, useEffect } from "react"

function Home(){
    const [posts,setPosts]=useState([])

    useEffect(()=>{
        fetchAllPosts()
            .then((response)=> setPosts(response.data.data))
            .catch((error)=>console.error("couldnt load posts:",error))
    },[])
    return (
    <main>
        <Logout />
        <h1>home page</h1>
        {posts.map((post)=>(
            <PostCard key={post._id} post={post}/>
        ))}
    </main>
    
    )
}

export default Home