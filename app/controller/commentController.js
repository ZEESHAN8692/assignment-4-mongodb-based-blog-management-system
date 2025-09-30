import mongoose from "mongoose";
import commentModel from "../model/commentModel.js";
import postModel from "../model/postModel.js";

class CommentController {
  // Create Comment
  async createComment(req, res) {
    try {
      const { postId, content } = req.body;
      const userId = req.id; 

      if (!postId || !content) {
        return res.status(400).json({ message: "Post ID and content are required" });
      }

      // Check if post exists
      const post = await postModel.findById(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const comment = await commentModel.create({
        post: postId,
        user: userId,
        content,
      });

      res.status(201).json({ message: "Comment created successfully", comment });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // Get all comments for a post (aggregation)
  async getCommentsByPost(req, res) {
    try {
      const { postId } = req.params;

      const comments = await commentModel.aggregate([
        { $match: { post: new mongoose.Types.ObjectId(postId) } },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "userDetails",
          },
        },
        { $unwind: "$userDetails" },
        {
          $project: {
            content: 1,
            createdAt: 1,
            "userDetails._id": 1,
            "userDetails.fullName": 1,
            "userDetails.email": 1,
          },
        },
        { $sort: { createdAt: -1 } },
      ]);

      res.status(200).json({ message: "Comments fetched successfully", comments });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // Update comment (only comment owner)
  async updateComment(req, res) {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const userId = req.userId;

      const comment = await commentModel.findById(id);
      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }

      if (comment.user.toString() !== userId) {
        return res.status(403).json({ message: "You can only edit your own comment" });
      }

      comment.content = content || comment.content;
      const updated = await comment.save();

      res.status(200).json({ message: "Comment updated successfully", updated });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // Delete comment (only comment owner)
  async deleteComment(req, res) {
    try {
      const { id } = req.params;
      const userId = req.id;

      const comment = await commentModel.findById(id);
      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }

      if (comment.user.toString() !== userId) {
        return res.status(403).json({ message: "You can only delete your own comment" });
      }

      await comment.deleteOne();
      res.status(200).json({ message: "Comment deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

export default new CommentController();
