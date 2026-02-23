import API from './axios'

export const registerUser = (data) => API.post('/users/register', data)
export const loginUser = (data) => API.post('/users/login', data)
export const getUser = (id) => API.get(`/users/${id}`)
export const getUsers = () => API.get('/users')
export const editUser = (id, data) => API.patch(`/users/${id}`, data)
export const followUnfollowUser = (id) => API.patch(`/users/${id}/follow-unfollow`)
export const changeAvatar = (formData) => API.post('/users/avatar', formData)
