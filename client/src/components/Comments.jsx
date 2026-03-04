import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Edit, Trash2 } from 'lucide-react';

const Comments = ({ articleId }) => {
    const { user } = useAuth();
    const [comments, setComments] = useState([]);
    const [content, setContent] = useState('');
    const [editing, setEditing] = useState(null);
    const [editText, setEditText] = useState('');

    useEffect(() => {
        API.get(`/articles/${articleId}/comments`).then(({ data }) => setComments(data));
    }, [articleId]);

    const add = async (e) => {
        e.preventDefault();
        if (!user || !content.trim()) return;
        const { data } = await API.post(`/articles/${articleId}/comments`, { content });
        setComments([data, ...comments]);
        setContent('');
    };

    const edit = async (id) => {
        const { data } = await API.put(`/articles/${articleId}/comments/${id}`, { content: editText });
        setComments(comments.map(c => c.id === id ? data : c));
        setEditing(null);
    };

    const del = async (id) => {
        if (window.confirm('Supprimer ?')) {
            await API.delete(`/articles/${articleId}/comments/${id}`);
            setComments(comments.filter(c => c.id !== id));
        }
    };

    return (
        <div style={{ marginTop: '40px' }}>
            <h3>Commentaires ({comments.length})</h3>
            {user && (
                <form onSubmit={add} style={{ marginBottom: '20px' }}>
                    <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Ajouter un commentaire..." rows="2" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '8px' }} />
                    <button type="submit" style={{ padding: '6px 12px', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Commenter</button>
                </form>
            )}
            {comments.map(c => (
                <div key={c.id} style={{ padding: '10px', background: '#f9f9f9', borderRadius: '4px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            {c.avatar && <img src={`http://localhost:5000${c.avatar}`} alt="" style={{ width: '30px', height: '30px', borderRadius: '50%' }} />}
                            <small><strong>{c.username}</strong> • {new Date(c.created_at).toLocaleDateString()}</small>
                        </div>
                        {user?.is_admin && (
                            <div style={{ display: 'flex', gap: '5px' }}>
                                <button onClick={() => {setEditing(c.id); setEditText(c.content);}} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#007bff' }}><Edit size={14} /></button>
                                <button onClick={() => del(c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc3545' }}><Trash2 size={14} /></button>
                            </div>
                        )}
                    </div>
                    {editing === c.id ? (
                        <div>
                            <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows="2" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', marginBottom: '8px' }} />
                            <div style={{ display: 'flex', gap: '5px' }}>
                                <button onClick={() => edit(c.id)} style={{ padding: '4px 8px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>OK</button>
                                <button onClick={() => setEditing(null)} style={{ padding: '4px 8px', background: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>X</button>
                            </div>
                        </div>
                    ) : (
                        <p style={{ margin: 0 }}>{c.content}</p>
                    )}
                </div>
            ))}
        </div>
    );
};

export default Comments;