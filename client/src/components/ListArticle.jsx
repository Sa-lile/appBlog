// ce qu'on a enregistre, on le recupere et on l'affiche
import { useState, useEffect } from 'react';
import API from '../api/axios';
import { Link } from 'react-router-dom';

const ListArticle = () => {
    const [articles, setArticles] = useState([]);

    useEffect(() => {
        const fetchArticles = async () => {
            try {
                const { data } = await API.get('/articles');
                setArticles(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchArticles();
    }, []);

    return (
        <div style={{ maxWidth: '800px', margin: '40px auto' }}>
            <h2 style={{ marginBottom: '30px' }}>Tous les articles</h2>
            {articles.map((article) => (
                <div key={article.id} className="glass" style={{ padding: '20px', marginBottom: '20px' }}>
                    <Link to={`/article/${article.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={{ marginBottom: '10px' }}>{article.title}</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Publié par {article.username} le {new Date(article.created_at).toLocaleDateString()}</p>
                    </Link>
                </div>
            ))}
        </div>
    );
};

export default ListArticle;