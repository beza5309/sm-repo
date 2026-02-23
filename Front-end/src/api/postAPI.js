import API from './axios'

export const createPost = (formData) => API.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
})

export const getPosts = () => API.get('/posts')

export const generateAICaption = (prompt) => API.post('/posts/ai-caption', { prompt })

export const getUserPosts = (id) => API.get(`/posts/user/${id}`)

export const deletePost = (id) => API.delete(`/posts/${id}`)

export const addComment = (id, text) => API.post(`/posts/${id}/comments`, { text })

export const getComments = (id) => API.get(`/posts/${id}/comments`)
