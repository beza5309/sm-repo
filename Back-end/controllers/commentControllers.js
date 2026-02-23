const CommentModel = require('../models/commentModel')
const PostModel = require('../models/postModel')
const HttpError = require('../models/errorModel')

//======================== ADD COMMENT
// POST: api/posts/:id/comments
// PROTECTED
const addComment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!text) {
            return next(new HttpError("Comment text is required", 422))
        }

        const newComment = await CommentModel.create({
            text,
            user: req.user.id,
            post: id
        })

        // Add comment to post's comments array
        await PostModel.findByIdAndUpdate(id, { $push: { comments: newComment._id } })

        const populatedComment = await CommentModel.findById(newComment._id).populate('user', 'fullName profilePhoto')

        res.status(201).json(populatedComment)
    } catch (error) {
        return next(new HttpError(error.message, 500))
    }
}

//======================== GET POST COMMENTS
// GET: api/posts/:id/comments
// UNPROTECTED
const getPostComments = async (req, res, next) => {
    try {
        const { id } = req.params;
        const comments = await CommentModel.find({ post: id }).populate('user', 'fullName profilePhoto').sort({ createdAt: -1 })
        res.status(200).json(comments)
    } catch (error) {
        return next(new HttpError(error.message, 500))
    }
}

module.exports = { addComment, getPostComments }
