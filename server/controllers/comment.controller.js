const { pool } = require('../config/db');

exports.getCommentsByArticle = async (req, res) => {
    const [comments] = await pool.query(`
        SELECT comments.*, users.username, users.avatar
        FROM comments
        JOIN users ON comments.user_id = users.id
        WHERE comments.article_id = ?
        ORDER BY comments.created_at DESC
    `, [req.params.articleId]);
    res.json(comments);
};

exports.createComment = async (req, res) => {
    const { content } = req.body;
    const [result] = await pool.query(
        'INSERT INTO comments (content, article_id, user_id) VALUES (?, ?, ?)',
        [content, req.params.articleId, req.userId]
    );
    const [comment] = await pool.query(`
        SELECT comments.*, users.username, users.avatar FROM comments
        JOIN users ON comments.user_id = users.id WHERE comments.id = ?
    `, [result.insertId]);
    res.status(201).json(comment[0]);
};

exports.updateComment = async (req, res) => {
    const [user] = await pool.query('SELECT is_admin FROM users WHERE id = ?', [req.userId]);
    if (!user.length || !user[0].is_admin) return res.status(403).json({ message: 'Unauthorized' });
    
    await pool.query('UPDATE comments SET content = ? WHERE id = ?', [req.body.content, req.params.commentId]);
    const [updated] = await pool.query(`
        SELECT comments.*, users.username, users.avatar FROM comments
        JOIN users ON comments.user_id = users.id WHERE comments.id = ?
    `, [req.params.commentId]);
    res.json(updated[0]);
};

exports.deleteComment = async (req, res) => {
    const [user] = await pool.query('SELECT is_admin FROM users WHERE id = ?', [req.userId]);
    if (!user.length || !user[0].is_admin) return res.status(403).json({ message: 'Unauthorized' });
    
    await pool.query('DELETE FROM comments WHERE id = ?', [req.params.commentId]);
    res.json({ message: 'Deleted' });
};
