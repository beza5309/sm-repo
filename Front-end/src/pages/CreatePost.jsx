import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPost, generateAICaption } from '../api/postAPI'
import toast from 'react-hot-toast'
import './CreatePost.css'

const CreatePost = () => {
    const navigate = useNavigate()
    const [image, setImage] = useState(null)
    const [preview, setPreview] = useState(null)
    const [caption, setCaption] = useState('')
    const [prompt, setPrompt] = useState('')
    const [loading, setLoading] = useState(false)
    const [aiLoading, setAiLoading] = useState(false)

    const handleImageChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setImage(file)
            setPreview(URL.createObjectURL(file))
        }
    }

    const handleGenerateAI = async () => {
        if (!prompt) return toast.error("Please enter a prompt for the AI")
        setAiLoading(true)
        try {
            const res = await generateAICaption(prompt)
            setCaption(res.data.caption)
            toast.success("AI Caption generated!")
        } catch (err) {
            toast.error(err?.response?.data?.message || "AI failed to generate caption")
        } finally {
            setAiLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!image) return toast.error("Please select an image")
        if (!caption) return toast.error("Please add a caption")

        setLoading(true)
        const formData = new FormData()
        formData.append('image', image)
        formData.append('caption', caption)

        try {
            await createPost(formData)
            toast.success("Post created successfully!")
            navigate('/')
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to create post")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="create-post-page">
            <h1>Create New Post</h1>

            <form onSubmit={handleSubmit} className="post-form">
                <div className="image-upload-section" onClick={() => document.getElementById('image-input').click()}>
                    {preview ? (
                        <img src={preview} alt="Preview" className="image-preview" />
                    ) : (
                        <div className="upload-placeholder">
                            <span className="upload-icon">📸</span>
                            <p>Click to upload image</p>
                        </div>
                    )}
                    <input
                        id="image-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        hidden
                    />
                </div>

                <div className="ai-section">
                    <div className="ai-header">
                        <span>✨</span> AI Caption Assistant
                    </div>
                    <div className="ai-input-group">
                        <input
                            type="text"
                            placeholder="What's this post about? (e.g. hiking trip)"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                        <button
                            type="button"
                            className="btn-ai"
                            onClick={handleGenerateAI}
                            disabled={aiLoading}
                        >
                            {aiLoading ? "Generating..." : "Magic ✨"}
                        </button>
                    </div>
                </div>

                <div className="form-group">
                    <label>Caption</label>
                    <textarea
                        placeholder="Write your caption here..."
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                    />
                </div>

                <div className="post-actions">
                    <button type="submit" className="btn btn-primary btn-large" disabled={loading}>
                        {loading ? "Posting..." : "Share Post"}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default CreatePost
