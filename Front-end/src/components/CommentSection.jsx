import { useState, useEffect } from 'react'
import { addComment, getComments } from '../api/postAPI'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import './CommentSection.css'

const CommentSection = ({ postId }) => {
    const { currentUser } = useAuth()
    const [comments, setComments] = useState([])
    const [text, setText] = useState('')
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        getComments(postId)
            .then(res => setComments(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false))
    }, [postId])

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!text.trim()) return
        if (!currentUser) return toast.error("Please login to comment")

        setSubmitting(true)
        try {
            const res = await addComment(postId, text)
            setComments([res.data, ...comments])
            setText('')
            toast.success("Comment added!")
        } catch (err) {
            toast.error("Failed to add comment")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="comment-section">
            <div className="comment-list">
                {loading ? (
                    <p className="loading-text">Loading comments...</p>
                ) : comments.length > 0 ? (
                    comments.map(comment => (
                        <div key={comment._id} className="comment-item">
                            <img src={comment.user?.profilePhoto} alt={comment.user?.fullName} className="comment-avatar" />
                            <div className="comment-content">
                                <span className="comment-user">{comment.user?.fullName}</span>
                                <p className="comment-text">{comment.text}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="no-comments">No comments yet. Be the first to comment!</p>
                )}
            </div>

            <form onSubmit={handleSubmit} className="comment-form">
                <input
                    type="text"
                    placeholder="Add a comment..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    disabled={submitting}
                />
                <button type="submit" disabled={submitting || !text.trim()}>
                    {submitting ? "..." : "Post"}
                </button>
            </form>
        </div>
    )
}

export default CommentSection
