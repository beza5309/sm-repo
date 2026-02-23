import { useState } from 'react'
import { createPost, generateAICaption } from '../api/postAPI'
import toast from 'react-hot-toast'
import './CreatePostSidebar.css'

const CreatePostSidebar = ({ onPostCreated }) => {
    const [image, setImage] = useState(null)
    const [preview, setPreview] = useState(null)
    const [caption, setCaption] = useState('')
    const [prompt, setPrompt] = useState('')
    const [loading, setLoading] = useState(false)
    const [aiLoading, setAiLoading] = useState(false)
    const [isMinimized, setIsMinimized] = useState(false)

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
            setImage(null)
            setPreview(null)
            setCaption('')
            setPrompt('')
            if (onPostCreated) onPostCreated()
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to create post")
        } finally {
            setLoading(false)
        }
    }

    if (isMinimized) {
        return (
            <div className="create-post-sidebar minimized" onClick={() => setIsMinimized(false)}>
                <div className="minimized-content">
                    <span className="plus-icon">+</span>
                    <span className="minimized-label">Create</span>
                </div>
            </div>
        )
    }

    return (
        <div className="create-post-sidebar">
            <div className="sidebar-header">
                <h3>Create Post</h3>
                <button className="btn-minimize" onClick={() => setIsMinimized(true)}>−</button>
            </div>

            <form onSubmit={handleSubmit} className="sidebar-post-form">
                <div className="sidebar-image-upload" onClick={() => document.getElementById('sidebar-image-input').click()}>
                    {preview ? (
                        <img src={preview} alt="Preview" className="sidebar-preview" />
                    ) : (
                        <div className="sidebar-upload-placeholder">
                            <span className="icon">📸</span>
                            <p>Upload Image</p>
                        </div>
                    )}
                    <input
                        id="sidebar-image-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        hidden
                    />
                </div>

                <div className="sidebar-ai-section">
                    <div className="ai-input-wrapper">
                        <input
                            type="text"
                            placeholder="AI Prompt..."
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                        <button
                            type="button"
                            className="btn-ai-sm"
                            onClick={handleGenerateAI}
                            disabled={aiLoading}
                        >
                            {aiLoading ? "..." : "✨"}
                        </button>
                    </div>
                </div>

                <textarea
                    placeholder="Write a caption..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="sidebar-caption-area"
                />

                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                    {loading ? "Posting..." : "Share"}
                </button>
            </form>
        </div>
    )
}

export default CreatePostSidebar
