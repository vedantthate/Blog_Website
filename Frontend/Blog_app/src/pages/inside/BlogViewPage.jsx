import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import './css/BlogViewPage.css';

const BlogViewPage = () => {
  const { blogUid } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [shareNotification, setShareNotification] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      if (decoded.exp < currentTime) {
        localStorage.removeItem('accessToken');
        navigate('/login');
        return;
      }
    } catch (e) {
      localStorage.removeItem('accessToken');
      navigate('/login');
      return;
    }

    const fetchBlog = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/home/view/blog/${blogUid}/`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.data && response.data.data) {
          const blogData = response.data.data;
          setBlog(blogData);
          setLiked(blogData.is_liked || false);
          setLikesCount(blogData.likes_count || 0);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch blog');
        if (err.response?.status === 401) {
          localStorage.removeItem('accessToken');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    const fetchComments = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/home/blog/${blogUid}/comments/`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.data && response.data.data) {
          setComments(response.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch comments', err);
      }
    };

    fetchBlog();
    fetchComments();
  }, [blogUid, navigate]);

  const handleLike = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const response = await axios.post(
        `http://127.0.0.1:8000/api/home/blog/${blogUid}/like/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data) {
        setLiked(response.data.liked);
        setLikesCount(response.data.likes_count);
      }
    } catch (err) {
      console.error('Failed to like blog', err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    setCommentLoading(true);

    try {
      const response = await axios.post(
        `http://127.0.0.1:8000/api/home/blog/${blogUid}/comments/`,
        { comment_text: newComment },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data && response.data.data) {
        setComments([response.data.data, ...comments]);
        setNewComment('');

        // Update comment count
        if (blog) {
          setBlog({
            ...blog,
            comments_count: blog.comments_count + 1
          });
        }
      }
    } catch (err) {
      console.error('Failed to post comment', err);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    const title = blog?.title || 'Check out this blog';

    // Check if Web Share API is available
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: blog?.description || 'I found this interesting blog post',
          url: url,
        });
        return;
      } catch (err) {
        console.error('Error sharing:', err);
      }
    }

    // Fallback: Copy to clipboard
    try {
      await navigator.clipboard.writeText(url);
      setShareNotification(true);
      setTimeout(() => setShareNotification(false), 3000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  if (loading) {
    return (
      <div className="blog-view-page-wrapper">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading blog...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="blog-view-page-wrapper">
        <div className="error-container">
          <div className="error-card">
            <div className="error-icon">⚠️</div>
            <h2 className="error-title">Error</h2>
            <p className="error-message">{error}</p>
            <button
              onClick={() => navigate('/blogs')}
              className="error-button"
            >
              Back to Blogs
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="blog-view-page-wrapper">
        <div className="not-found-container">
          <div className="not-found-card">
            <div className="not-found-icon">📭</div>
            <h2 className="not-found-title">Blog Not Found</h2>
            <p className="not-found-message">The blog you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate('/blogs')}
              className="not-found-button"
            >
              Back to Blogs
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-view-page-wrapper">
      {shareNotification && (
        <div className="share-notification">
          <div className="notification-content">
            <svg className="notification-icon" viewBox="0 0 24 24">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
            <span>Link copied to clipboard!</span>
          </div>
        </div>
      )}

      <div className="blog-container">
        <div className="blog-header">
          <div className="blog-category">
            {blog.category?.name && (
              <span className="category-tag">{blog.category.name}</span>
            )}
          </div>

          <h1 className="blog-title">{blog.title}</h1>
          <div className="blog-divider"></div>

          <div className="blog-meta">
            <div className="author-info">
              <div>
                <div className="author-name">{blog.user.first_name} {blog.user.last_name}</div>
                <div className="publish-date">
                  {new Date(blog.created_at).toLocaleDateString()} • {blog.read_time} min read
                </div>
              </div>
            </div>
          </div>

          <div className="blog-tags">
            {blog.tags && blog.tags.split(',').map((tag, index) => (
              <span key={index} className="tag">
                #{tag.trim()}
              </span>
            ))}
          </div>
        </div>

        {blog.blog_image && (
          <div className="blog-image-container">
            <img
              src={`http://127.0.0.1:8000${blog.blog_image}`}
              alt={blog.title}
              className="blog-image"
            />
          </div>
        )}

        <div className="blog-content">
          <div className="blog-description">{blog.description}</div>
          <div className="blog-text">{blog.blog_text}</div>
        </div>

        <div className="blog-actions">
          <div className="action-buttons">
            <button
              className={`like-button ${liked ? 'active' : ''}`}
              onClick={handleLike}
            >
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span>{likesCount}</span>
            </button>

            <div className="comment-count">
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
              </svg>
              <span>{blog.comments_count} Comments</span>
            </div>
          </div>

          <div className="share-actions">
            <button className="share-button" onClick={handleShare}>
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" />
              </svg>
              Share
            </button>

            <button
              onClick={() => navigate('/blogs')}
              className="back-button"
            >
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
              </svg>
              Back
            </button>
          </div>
        </div>

        <div className="comments-section">
          <div className="section-header">
            <h2 className="section-title">Comments ({blog.comments_count})</h2>
          </div>

          <div className="comment-form-container">
            <form onSubmit={handleCommentSubmit} className="comment-form">
              <div className="form-header">
                <div className="user-avatar">
                  <img
                    src={`http://127.0.0.1:8000/static/current_user_profile.png`}
                    alt="Your avatar"
                  />
                </div>
                <div className="form-title">Join the discussion</div>
              </div>

              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write your comment here..."
                className="comment-input"
                rows={4}
              />

              <div className="form-actions">
                <button
                  type="submit"
                  className="comment-submit-button"
                  disabled={commentLoading || !newComment.trim()}
                >
                  {commentLoading ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          </div>

          <div className="comments-list">
            {comments.length > 0 ? (
              comments.map(comment => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-avatar">
                    <img
                      src={`http://127.0.0.1:8000${comment.user.profile_image || '/static/default_profile.png'}`}
                      alt={comment.user.first_name}
                    />
                  </div>

                  <div className="comment-content">
                    <div className="comment-header">
                      <div className="comment-author">{comment.user.first_name} {comment.user.last_name}</div>
                      <div className="comment-date">{new Date(comment.created_at).toLocaleDateString()}</div>
                    </div>

                    <div className="comment-text">{comment.comment_text}</div>

                    <div className="comment-actions">
                      <button className="comment-action">
                        <svg className="action-icon" viewBox="0 0 24 24">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                        Like
                      </button>

                      <button className="comment-action">
                        <svg className="action-icon" viewBox="0 0 24 24">
                          <path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z" />
                        </svg>
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-comments">
                <div className="no-comments-icon">
                  <svg viewBox="0 0 24 24">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                  </svg>
                </div>
                <h3>No comments yet</h3>
                <p>Be the first to share your thoughts on this article</p>
              </div>
            )}
          </div>
        </div>

        <div className="blog-footer">
          <div className="footer-item">
            <div className="footer-label">Published</div>
            <div className="footer-value">{new Date(blog.created_at).toLocaleDateString()}</div>
          </div>
          <div className="footer-item">
            <div className="footer-label">Last Updated</div>
            <div className="footer-value">{new Date(blog.updated_at).toLocaleDateString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogViewPage;