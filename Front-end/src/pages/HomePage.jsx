import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import { useEffect, useState, useCallback } from 'react'
import { getPosts } from '../api/postAPI'
import PostCard from '../components/PostCard'
import CreatePostSidebar from '../components/CreatePostSidebar'
import './HomePage.css'

const HomePage = () => {
    const { currentUser } = useAuth()
    const [posts, setPosts] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchPosts = useCallback(() => {
        setLoading(true)
        getPosts()
            .then(res => setPosts(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => {
        fetchPosts()
    }, [fetchPosts])

    return (
        <div className="home-container">
            <div className="home-page">
                <div className="home-hero">
                    <div className="home-hero-text">
                        <h1>Welcome back,<br /><span className="home-name">{currentUser?.fullName}</span> 👋</h1>
                        <p>Connect with people, share moments, build your community.</p>
                        <div className="home-hero-actions">
                            <Link to="/users" className="btn btn-primary">Explore People</Link>
                        </div>
                    </div>
                    <div className="home-hero-stats">
                        <div className="hero-stat">
                            <span className="hero-stat-num">{currentUser?.followers?.length || 0}</span>
                            <span className="hero-stat-label">Followers</span>
                        </div>
                        <div className="hero-stat">
                            <span className="hero-stat-num">{currentUser?.following?.length || 0}</span>
                            <span className="hero-stat-label">Following</span>
                        </div>
                        <div className="hero-stat">
                            <span className="hero-stat-num">{currentUser?.posts?.length || 0}</span>
                            <span className="hero-stat-label">Posts</span>
                        </div>
                    </div>
                </div>

                <div className="home-feed">
                    {loading ? (
                        <p>Loading posts...</p>
                    ) : posts.length > 0 ? (
                        posts.map(post => <PostCard key={post._id} post={post} onDelete={fetchPosts} />)
                    ) : (
                        <div className="feed-placeholder">
                            <span>📝</span>
                            <h2>Feed Coming Soon</h2>
                            <p>Posts will appear here once you and others start sharing.</p>
                        </div>
                    )}
                </div>
            </div>

            <aside className="home-sidebar">
                <CreatePostSidebar onPostCreated={fetchPosts} />
            </aside>
        </div>
    )
}

export default HomePage
