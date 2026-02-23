import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getUser, editUser, followUnfollowUser, changeAvatar } from '../api/userAPI'
import { getUserPosts } from '../api/postAPI'
import { useAuth } from '../context/AuthContext'
import Loader from '../components/Loader'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'
import './ProfilePage.css'

const ProfilePage = () => {
    const { id } = useParams()
    const { currentUser, refreshUser } = useAuth()
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [posts, setPosts] = useState([])
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [form, setForm] = useState({ fullName: '', bio: '' })
    const [saving, setSaving] = useState(false)
    const [following, setFollowing] = useState(false)

    const isOwner = currentUser?._id === id

    const fetchData = useCallback(() => {
        setLoading(true)
        Promise.all([getUser(id), getUserPosts(id)])
            .then(([userRes, postsRes]) => {
                setUser(userRes.data)
                setPosts(postsRes.data)
                setForm({ fullName: userRes.data.fullName, bio: userRes.data.bio })
                setFollowing(userRes.data.followers?.includes(currentUser?._id))
            })
            .catch(() => toast.error('User not found'))
            .finally(() => setLoading(false))
    }, [id, currentUser?._id])

    useEffect(() => {
        fetchData()
    }, [fetchData])
    // ... (omitted parts stay the same)
    const handleEdit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await editUser(id, form)
            await refreshUser()
            toast.success('Profile updated!')
            setEditing(false)
            const res = await getUser(id)
            setUser(res.data)
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to update')
        } finally {
            setSaving(false)
        }
    }

    const handleFollow = async () => {
        try {
            await followUnfollowUser(id)
            setFollowing((prev) => !prev)
            setUser((prev) => ({
                ...prev,
                followers: following
                    ? prev.followers.filter((f) => f !== currentUser._id)
                    : [...(prev.followers || []), currentUser._id],
            }))
            toast.success(following ? 'Unfollowed' : 'Following!')
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Action failed')
        }
    }

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0]
        if (!file) return
        const formData = new FormData()
        formData.append('avatar', file)
        try {
            await changeAvatar(formData)
            await refreshUser()
            const res = await getUser(id)
            setUser(res.data)
            toast.success('Avatar updated!')
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Upload failed')
        }
    }

    if (loading) return <Loader />
    if (!user) return <p className="empty-msg">User not found.</p>

    return (
        <div className="profile-page">
            {/* Cover */}
            <div className="profile-cover" />

            {/* Card */}
            <div className="profile-card">
                <div className="profile-avatar-wrap">
                    <img src={user.profilePhoto} alt={user.fullName} className="profile-avatar" />
                    {isOwner && (
                        <label className="avatar-edit-btn" title="Change photo">
                            📷
                            <input type="file" accept="image/*" onChange={handleAvatarChange} hidden />
                        </label>
                    )}
                </div>

                <div className="profile-info">
                    {editing ? (
                        <form onSubmit={handleEdit} className="edit-form">
                            <div className="form-group">
                                <label>Full Name</label>
                                <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Bio</label>
                                <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
                            </div>
                            <div className="edit-actions">
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                                <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                            </div>
                        </form>
                    ) : (
                        <>
                            <h1 className="profile-name">{user.fullName}</h1>
                            <p className="profile-bio">{user.bio}</p>
                            <div className="profile-stats">
                                <div className="stat"><span className="stat-num">{posts.length}</span><span>Posts</span></div>
                                <div className="stat"><span className="stat-num">{user.followers?.length || 0}</span><span>Followers</span></div>
                                <div className="stat"><span className="stat-num">{user.following?.length || 0}</span><span>Following</span></div>
                            </div>
                            <div className="profile-actions">
                                {isOwner ? (
                                    <div className="owner-actions">
                                        <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>
                                        <Link to="/create-post" className="btn btn-ghost">New Post</Link>
                                    </div>
                                ) : (
                                    currentUser && (
                                        <button
                                            className={`btn ${following ? 'btn-ghost' : 'btn-primary'}`}
                                            onClick={handleFollow}
                                        >
                                            {following ? 'Unfollow' : 'Follow'}
                                        </button>
                                    )
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Posts */}
            <div className="profile-posts">
                <h2>Posts</h2>
                {posts.length > 0 ? (
                    <div className="posts-container">
                        {posts.map(post => <PostCard key={post._id} post={post} onDelete={fetchData} />)}
                    </div>
                ) : (
                    <div className="posts-empty">
                        <span>📭</span>
                        <p>No posts yet</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ProfilePage
