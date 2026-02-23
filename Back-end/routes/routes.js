const router = require("express").Router()


const { registerUser, loginUser, getUser, getUsers, editUser, followUnfollowUser,
    changeUserAvatarUser } = require('../controllers/userControllers')
const { createPost, getPosts, generateAICaption, getUserPosts, deletePost } = require('../controllers/postControllers')
const { addComment, getPostComments } = require('../controllers/commentControllers')
const authMiddleware = require("../middleware/authMiddleware")

//USER ROUTES
router.post('/users/register', registerUser)
router.post('/users/login', loginUser)
router.get('/users/:id', getUser)
router.get('/users', getUsers)
router.patch('/users/:id', authMiddleware, editUser)
router.patch('/users/:id/follow-unfollow', authMiddleware, followUnfollowUser)
router.post('/users/avatar', authMiddleware, changeUserAvatarUser)

//POST ROUTES
router.post('/posts', authMiddleware, createPost)
router.get('/posts', getPosts)
router.post('/posts/ai-caption', authMiddleware, generateAICaption)
router.get('/posts/user/:id', getUserPosts)
router.delete('/posts/:id', authMiddleware, deletePost)

//COMMENT ROUTES
router.post('/posts/:id/comments', authMiddleware, addComment)
router.get('/posts/:id/comments', getPostComments)

module.exports = router;

