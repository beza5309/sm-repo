const PostModel = require('../models/postModel')
const UserModel = require('../models/userModel')
const HttpError = require('../models/errorModel')
const path = require('path')
const uuid = require('uuid').v4
const cloudinary = require('../utils/cloudinary')
const { GoogleGenerativeAI } = require("@google/generative-ai")

//======================== CREATE POST
// POST: api/posts
// PROTECTED
const createPost = async (req, res, next) => {
    try {
        const { caption } = req.body;
        if (!req.files || !req.files.image) {
            return next(new HttpError("Please choose an image", 422))
        }

        const { image } = req.files;
        // Check file size
        if (image.size > 2000000) {
            return next(new HttpError("Image should be less than 2MB", 422))
        }

        let fileName = image.name;
        let splittedFilename = fileName.split(".")
        let newFilename = splittedFilename[0] + uuid() + "." + splittedFilename[splittedFilename.length - 1]

        image.mv(path.join(__dirname, "..", "uploads", newFilename), async (err) => {
            if (err) {
                return next(new HttpError(err))
            }

            try {
                // Upload to Cloudinary
                const result = await cloudinary.uploader.upload(path.join(__dirname, "..", "uploads", newFilename), {
                    resource_type: "image"
                });

                if (!result || !result.secure_url) {
                    return next(new HttpError("Couldn't upload image to cloudinary", 422))
                }

                const newPost = await PostModel.create({
                    caption,
                    image: result.secure_url,
                    creator: req.user.id
                })

                // Add post to user's posts array
                await UserModel.findByIdAndUpdate(req.user.id, { $push: { posts: newPost._id } })

                res.status(201).json(newPost)
            } catch (error) {
                console.error("UPLOAD ERROR:", error);
                return next(new HttpError(error.message || "Failed to finalize post", 500))
            }
        })

    } catch (error) {
        return next(new HttpError(error.message, 500))
    }
}

//======================== GET ALL POSTS
// GET: api/posts
// UNPROTECTED
const getPosts = async (req, res, next) => {
    try {
        const posts = await PostModel.find().populate('creator', 'fullName profilePhoto').sort({ createdAt: -1 })
        res.status(200).json(posts)
    } catch (error) {
        return next(new HttpError(error.message, 500))
    }
}
//======================== GENERATE AI CAPTION
// POST: api/posts/ai-caption
// PROTECTED
const generateAICaption = async (req, res, next) => {
    try {
        const { prompt } = req.body;
        if (!prompt) {
            return next(new HttpError("Please provide a prompt for the AI", 422))
        }

        if (!process.env.GEMINI_API_KEY) {
            return next(new HttpError("AI feature not configured. Please add GEMINI_API_KEY to .env", 500))
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Using gemini-2.5-flash which was confirmed as working in your region
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const result = await model.generateContent(`Create a short, engaging social media caption for a post about: ${prompt}. Only provide the caption text.`);
        const response = await result.response;
        const text = response.text();

        res.status(200).json({ caption: text.trim() });

    } catch (error) {
        // This will print the error in your terminal so we can see what's happening
        console.error("AI GENERATION ERROR:", error);
        return next(new HttpError("AI generation failed: " + error.message, 500))
    }
}




//======================== DELETE POST
// DELETE: api/posts/:id
// PROTECTED
const deletePost = async (req, res, next) => {
    try {
        const { id } = req.params;
        const post = await PostModel.findById(id);
        if (!post) {
            return next(new HttpError("Post not found", 404))
        }

        await PostModel.findByIdAndDelete(id);

        // Remove post from user's posts array
        await UserModel.findByIdAndUpdate(post.creator, { $pull: { posts: id } })

        res.status(200).json({ message: "Post deleted successfully" })
    } catch (error) {
        return next(new HttpError(error.message, 500))
    }
}
//======================== GET USER POSTS
// GET: api/posts/user/:id
// UNPROTECTED
const getUserPosts = async (req, res, next) => {
    try {
        const { id } = req.params;
        const posts = await PostModel.find({ creator: id }).populate('creator', 'fullName profilePhoto').sort({ createdAt: -1 })
        res.status(200).json(posts)
    } catch (error) {
        return next(new HttpError(error.message, 500))
    }
}

module.exports = { createPost, getPosts, generateAICaption, getUserPosts, deletePost }
