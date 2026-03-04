const express = require('express');
const router = express.Router({ mergeParams: true });
const { getCommentsByArticle, createComment, updateComment, deleteComment } = require('../controllers/comment.controller');
const verifyToken = require('../middleware/auth');

router.get('/', getCommentsByArticle);
router.post('/', verifyToken, createComment);
router.put('/:commentId', verifyToken, updateComment);
router.delete('/:commentId', verifyToken, deleteComment);

module.exports = router;
