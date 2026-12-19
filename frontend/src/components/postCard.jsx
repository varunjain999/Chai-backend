



function PostCard({post}){
    
    return(
        <article>
            <header>
                <img src={post.author.avatar} alt=""/>
                <span>{post.author.username}</span>
            </header>
            <p>{post.content}</p>
            <time dateTime={post.createdAt}>
                {new Date(post.createdAt).toLocaleString()}
            </time>
        </article>
    )
}

export default PostCard