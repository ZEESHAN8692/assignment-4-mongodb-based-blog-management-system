import mongoose from "mongoose";
import postModel from "../model/postModel.js";
import categoryModel from "../model/categoryModel.js";

class PostController {
  // Create Post
  async createPost(req, res) {
    try {
      const { title, content, category, tags } = req.body;
      const userId = req.id; 

      if (!title || !content || !category) {
        return res.status(400).json({ message: "Title, Content, and Category are required" });
      }

    
      const cat = await categoryModel.findById(category);
      if (!cat) {
        return res.status(404).json({ message: "Category not found" });
      }

      const post = await postModel.create({
        title,
        content,
        category,
        tags,
        author: userId,
      });

      res.status(201).json({ message: "Post created successfully", post });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  //  Get All Posts (with category & author details using aggregation)
  async getPosts(req, res) {
    try {
      const posts = await postModel.aggregate([
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "categoryDetails",
          },
        },
        { $unwind: "$categoryDetails" },
        {
          $lookup: {
            from: "users",
            localField: "author",
            foreignField: "_id",
            as: "authorDetails",
          },
        },
        { $unwind: "$authorDetails" },
        {
          $project: {
            title: 1,
            content: 1,
            tags: 1,
            likes: 1,
            createdAt: 1,
            "categoryDetails._id": 1,
            "categoryDetails.name": 1,
            "authorDetails._id": 1,
            "authorDetails.fullName": 1,
            "authorDetails.email": 1,
          },
        },
      ]);

      res.status(200).json({ message: "Posts fetched successfully", posts });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  //  Get Single Post by ID
  async getPostById(req, res) {
    try {
      const { id } = req.params;

      const post = await postModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(id) } },
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "categoryDetails",
          },
        },
        { $unwind: "$categoryDetails" },
        {
          $lookup: {
            from: "users",
            localField: "author",
            foreignField: "_id",
            as: "authorDetails",
          },
        },
        { $unwind: "$authorDetails" },
      ]);

      if (!post || post.length === 0) {
        return res.status(404).json({ message: "Post not found" });
      }

      res.status(200).json({ message: "Post found", post: post[0] });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // Update Post (only author can update)
  async updatePost(req, res) {
    try {
      const { id } = req.params;
      const { title, content, category, tags } = req.body;
      const userId = req.id;

      const post = await postModel.findById(id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      if (post.author.toString() !== userId) {
        return res.status(403).json({ message: "You are not the author of this post" });
      }

      if (category) {
        const cat = await categoryModel.findById(category);
        if (!cat) {
          return res.status(404).json({ message: "Category not found" });
        }
      }

      post.title = title || post.title;
      post.content = content || post.content;
      post.category = category || post.category;
      post.tags = tags || post.tags;

      const updated = await post.save();

      res.status(200).json({ message: "Post updated successfully", updated });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  //  Delete Post (only author can delete)
  async deletePost(req, res) {
    try {
      const { id } = req.params;
      const userId = req.id;

      const post = await postModel.findById(id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      if (post.author.toString() !== userId) {
        return res.status(403).json({ message: "You are not the author of this post" });
      }

      await post.deleteOne();

      res.status(200).json({ message: "Post deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // Get Posts Sorted by Likes
  async getPostsByLikes(req, res) {
    try {
      const posts = await postModel.aggregate([
        { $sort: { likes: -1 } },
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "categoryDetails",
          },
        },
        { $unwind: "$categoryDetails" },
        {
          $lookup: {
            from: "users",
            localField: "author",
            foreignField: "_id",
            as: "authorDetails",
          },
        },
        { $unwind: "$authorDetails" },
      ]);

      res.status(200).json({ message: "Posts sorted by likes", posts });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

export default new PostController();
