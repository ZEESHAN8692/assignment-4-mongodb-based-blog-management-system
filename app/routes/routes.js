import express from 'express';
import userController from '../controller/userController.js';
import { AuthCheck } from '../middleware/authCheck.js';
import cateogyController from '../controller/cateogyController.js';
import postController from '../controller/postController.js';
import commentController from '../controller/commentController.js';
const router = express.Router();

router.get('/', (req, res) => {
  res.send('Hello World!');
});


// Authentication Routes
router.post('/register', userController.register);
router.post('/verify', userController.verifyEmail);
router.post('/login', userController.login);
router.get('/profile',AuthCheck, userController.profile);
router.post('/editProfile',AuthCheck, userController.updateProfile);

// category Routes
router.post("create-category", AuthCheck, cateogyController.createCategory);
router.get("categories", AuthCheck, cateogyController.getCategories);
router.get("category/:id", AuthCheck, cateogyController.getCategoryById);
router.put("category/:id", AuthCheck, cateogyController.updateCategory);
router.delete("category/:id", AuthCheck, cateogyController.deleteCategory);

// Post Routes
router.post("create-post", AuthCheck, postController.createPost);
router.get("posts", AuthCheck, postController.getPosts);
router.get("post/:id", AuthCheck, postController.getPostById);
router.put("post/:id", AuthCheck, postController.updatePost);
router.delete("post/:id", AuthCheck, postController.deletePost);
router.get("posts/likes", AuthCheck, postController.getPostsByLikes);

// Comment Routes
router.post("create-comment", AuthCheck, commentController.createComment);
router.get("comments/:id", AuthCheck, commentController.getCommentsByPost);
router.put("comment/:id", AuthCheck, commentController.updateComment);
router.delete("comment/:id", AuthCheck, commentController.deleteComment);



export default router;