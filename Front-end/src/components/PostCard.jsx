import { Link } from 'react-router-dom'
import { deletePost } from '../api/postAPI'
import CommentSection from './CommentSection'
import toast from 'react-hot-toast'
import './PostCard.css'

const PostCard = ({ post, onDelete }) => {
    const formattedDate = new Date(post.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    })

    const handleDelete = async () => {
        if (window.confirm("Are you sure you want to delete this post?")) {
            try {
                await deletePost(post._id)
                toast.success("Post deleted")
                if (onDelete) onDelete()
            } catch (err) {
                toast.error("Failed to delete post")
            }
        }
    }

    return (
        <div className="post-card">
            <div className="post-header">
                <div className="post-user-info">
                    <Link to={`/profile/${post.creator?._id}`}>
                        <img
                            src={post.creator?.profilePhoto}
                            alt={post.creator?.fullName}
                            className="post-user-avatar"
                        />
                    </Link>
                    <Link to={`/profile/${post.creator?._id}`} className="post-user-name">
                        {post.creator?.fullName}
                    </Link>
                </div>
                <button className="btn-delete" onClick={handleDelete} title="Delete Post">🗑️</button>
            </div>

            <div className="post-image-container">
                <img src={post.image} alt="Post content" className="post-image" />
            </div>

            <div className="post-content">
                <p className="post-caption">{post.caption}</p>
            </div>

            <CommentSection postId={post._id} />

            <div className="post-footer">
                <span className="post-date">{formattedDate}</span>
            </div>
        </div>
    )
}

export default PostCard
