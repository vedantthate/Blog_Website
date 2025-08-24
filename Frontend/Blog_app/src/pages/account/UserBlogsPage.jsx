import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import './css/UserBlogsPage.css'; 
import MessagePopup from '../../components/MessagePopup';

const UserBlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  
  // Filtering and sorting states
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [blogsPerPage] = useState(6);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all' or specific category
  
  const [popup, setPopup] = useState({
    show: false,
    type: '',
    title: '',
    message: '',
    autoClose: false,
    redirectPath: undefined
  });
  
  const navigate = useNavigate();
  const fetchUserBlogsRef = useRef();
  
  // Initialize component - fetch blogs only once on mount
  useEffect(() => {
    setIsMounted(true);
    fetchUserBlogs('');
  }, []); // Empty dependency array ensures this runs only once on mount
  
  // Reset to first page when search term or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);
  
  // Debounced search effect - only run when searchTerm changes after initial mount
  useEffect(() => {
    if (isMounted) {
      const timer = setTimeout(() => {
        fetchUserBlogs(searchTerm);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [searchTerm, isMounted]); // Added isMounted to prevent initial double fetch
  
  const fetchUserBlogs = useCallback(async (search = '') => {
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        navigate('/login');
        return;
      }
      
      const params = new URLSearchParams();
      if (search) {
        params.append('search', search);
      }
      
      // Updated endpoint to match backend structure
      const response = await axios.get(`http://127.0.0.1:8000/api/home/blogs/?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.status === 200) {
        // Updated to handle response structure correctly
        setBlogs(response.data.data || []);
      } else {
        setError('Failed to fetch blogs');
        showPopup('error', 'Error', 'Failed to fetch your blogs');
      }
    } catch (err) {
      console.error('Error fetching blogs:', err);
      setError('An error occurred while fetching your blogs');
      showPopup('error', 'Error', 'An error occurred while fetching your blogs');
    } finally {
      setLoading(false);
    }
  }, [navigate]);
  
  // Update ref when fetchUserBlogs changes
  useEffect(() => {
    fetchUserBlogsRef.current = fetchUserBlogs;
  }, [fetchUserBlogs]);
  
  const showPopup = useCallback((type, title, message, autoClose = false, redirectPath = undefined) => {
    setPopup({
      show: true,
      type,
      title,
      message,
      autoClose,
      redirectPath
    });
  }, []);
  
  const hidePopup = useCallback(() => {
    setPopup(prev => ({ ...prev, show: false }));
  }, []);
  
  const formatDate = useCallback((dateString) => {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  }, []);
  
  const handleCreateBlog = useCallback(() => {
    navigate('/create-blog');
  }, [navigate]);
  
  const handleViewBlog = useCallback((blogUid) => {
    navigate(`/blog/${blogUid}`);
  }, [navigate]);
  
  const handleEditBlog = useCallback((blogUid) => {
    navigate(`/edit-blog/${blogUid}`);
  }, [navigate]);
  
  const handleDeleteBlog = useCallback(async (blogUid) => {
    if (window.confirm('Are you sure you want to delete this blog? This action cannot be undone.')) {
      try {
        const token = localStorage.getItem('accessToken');
        
        // Updated endpoint to match backend structure
        const response = await axios.delete(`http://127.0.0.1:8000/api/home/${blogUid}/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        });
        
        if (response.status === 200) {
          showPopup('success', 'Success', 'Blog deleted successfully');
          fetchUserBlogsRef.current(searchTerm); // Refresh with current search term
        } else {
          showPopup('error', 'Error', 'Failed to delete blog');
        }
      } catch (err) {
        console.error('Error deleting blog:', err);
        showPopup('error', 'Error', 'An error occurred while deleting the blog');
      }
    }
  }, [searchTerm, showPopup]);
  
  // Extract unique categories from blogs
  const categories = useMemo(() => {
    const categorySet = new Set();
    blogs.forEach(blog => {
      if (blog.category?.name) {
        categorySet.add(blog.category.name);
      }
    });
    return Array.from(categorySet).sort();
  }, [blogs]);
  
  // Filter and sort blogs
  const filteredAndSortedBlogs = useMemo(() => {
    let result = [...blogs];
    
    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter(blog => blog.category?.name === selectedCategory);
    }
    
    // Sort blogs
    switch (sortOption) {
      case 'newest':
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      case 'oldest':
        result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        break;
      case 'most_liked':
        result.sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
        break;
      case 'most_commented':
        result.sort((a, b) => (b.comments_count || 0) - (a.comments_count || 0));
        break;
      default:
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    
    return result;
  }, [blogs, sortOption, selectedCategory]);
  
  // Pagination
  const indexOfLastBlog = currentPage * blogsPerPage;
  const indexOfFirstBlog = indexOfLastBlog - blogsPerPage;
  const currentBlogs = filteredAndSortedBlogs.slice(indexOfFirstBlog, indexOfLastBlog);
  const totalPages = Math.ceil(filteredAndSortedBlogs.length / blogsPerPage);
  
  const paginate = useCallback((pageNumber) => setCurrentPage(pageNumber), []);
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };
  
  const BlogCard = ({ blog }) => (
    <motion.div 
      className="blog-card"
      variants={itemVariants}
      whileHover={{ y: -10 }}
      layout
    >
      {blog.blog_image && (
        <div className="blog-image">
          <img 
            src={`http://127.0.0.1:8000${blog.blog_image}`} 
            alt={blog.title} 
          />
        </div>
      )}
      <div className="blog-content">
        <div className="blog-category">
          {blog.category?.name || 'Uncategorized'}
        </div>
        <h3 className="blog-title">{blog.title}</h3>
        <p className="blog-description">{blog.description}</p>
        <div className="blog-meta">
          <span className="blog-date">
            <i className="far fa-calendar"></i>
            {formatDate(blog.created_at)}
          </span>
          <span className="blog-read-time">
            <i className="far fa-clock"></i>
            {blog.read_time} min read
          </span>
        </div>
        <div className="blog-stats">
          <span className="blog-likes">
            <i className="far fa-heart"></i>
            {blog.likes_count || 0}
          </span>
          <span className="blog-comments">
            <i className="far fa-comment"></i>
            {blog.comments_count || 0}
          </span>
        </div>
        <div className="blog-actions">
          <motion.button 
            className="btn-view"
            onClick={() => handleViewBlog(blog.uid)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-eye"></i>
            View
          </motion.button>
          <motion.button 
            className="btn-edit"
            onClick={() => handleEditBlog(blog.uid)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-edit"></i>
            Edit
          </motion.button>
          <motion.button 
            className="btn-delete"
            onClick={() => handleDeleteBlog(blog.uid)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-trash"></i>
            Delete
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
  
  const BlogListItem = ({ blog }) => (
    <motion.div 
      className="blog-list-item"
      variants={itemVariants}
      whileHover={{ y: -5 }}
      layout
    >
      {blog.blog_image && (
        <div className="blog-image">
          <img 
            src={`http://127.0.0.1:8000${blog.blog_image}`} 
            alt={blog.title} 
          />
        </div>
      )}
      <div className="blog-content">
        <div className="blog-header">
          <div>
            <div className="blog-category">
              {blog.category?.name || 'Uncategorized'}
            </div>
            <h3 className="blog-title">{blog.title}</h3>
            <p className="blog-description">{blog.description}</p>
          </div>
          <div className="blog-stats">
            <span className="blog-likes">
              <i className="far fa-heart"></i>
              {blog.likes_count || 0}
            </span>
            <span className="blog-comments">
              <i className="far fa-comment"></i>
              {blog.comments_count || 0}
            </span>
          </div>
        </div>
        <div className="blog-meta">
          <span className="blog-date">
            <i className="far fa-calendar"></i>
            {formatDate(blog.created_at)}
          </span>
          <span className="blog-read-time">
            <i className="far fa-clock"></i>
            {blog.read_time} min read
          </span>
        </div>
        <div className="blog-actions">
          <motion.button 
            className="btn-view"
            onClick={() => handleViewBlog(blog.uid)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-eye"></i>
            View
          </motion.button>
          <motion.button 
            className="btn-edit"
            onClick={() => handleEditBlog(blog.uid)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-edit"></i>
            Edit
          </motion.button>
          <motion.button 
            className="btn-delete"
            onClick={() => handleDeleteBlog(blog.uid)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-trash"></i>
            Delete
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
  
  if (loading) {
    return (
      <motion.div 
        className={`user-blogs-page loading ${isMounted ? 'mounted' : ''}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="loading-container">
          <motion.div 
            className="loading-spinner"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p>Loading your blogs...</p>
        </div>
      </motion.div>
    );
  }
  
  if (error) {
    return (
      <motion.div 
        className={`user-blogs-page error ${isMounted ? 'mounted' : ''}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="error-container">
          <motion.div 
            className="error-icon"
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 10, -10, 0]
            }}
            transition={{ duration: 0.5 }}
          >
            <i className="fas fa-exclamation-circle"></i>
          </motion.div>
          <h3>Error</h3>
          <p>{error}</p>
          <motion.button 
            onClick={() => fetchUserBlogsRef.current(searchTerm)} 
            className="btn-retry"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-redo"></i>
            Retry
          </motion.button>
        </div>
      </motion.div>
    );
  }
  
  return (
    <motion.div 
      className={`user-blogs-page ${isMounted ? 'mounted' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="blogs-header">
        <div className="header-content">
          <motion.div 
            className="header-left"
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h1>My Blogs</h1>
            <p>Manage and view all your blog posts</p>
          </motion.div>
          <motion.button 
            className="btn-create-blog" 
            onClick={handleCreateBlog}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <i className="fas fa-plus"></i>
            Create New Blog
          </motion.button>
        </div>
      </div>
      
      <div className="blogs-container">
        <motion.div 
          className="blogs-stats-bar"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="view-controls">
            <div className="view-mode-toggle">
              <motion.button 
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <i className="fas fa-th"></i>
              </motion.button>
              <motion.button 
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <i className="fas fa-list"></i>
              </motion.button>
            </div>
            
            <div className="search-box">
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <i className="fas fa-search"></i>
            </div>
            
            <div className="sort-dropdown">
              <select 
                value={sortOption} 
                onChange={(e) => setSortOption(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="most_liked">Most Liked</option>
                <option value="most_commented">Most Commented</option>
              </select>
            </div>
            
            <div className="category-dropdown">
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>
        
        {/* Category Pills Section */}
        <motion.div 
          className="category-pills"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div 
            className={`category-pill ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All Categories
          </div>
          {categories.map(category => (
            <div 
              key={category}
              className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </div>
          ))}
        </motion.div>
        
        <motion.div 
          className="blogs-content"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {filteredAndSortedBlogs.length === 0 ? (
            <motion.div 
              className="empty-state"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div 
                className="empty-icon"
                animate={{ 
                  y: [0, -10, 0],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <i className="fas fa-file-alt"></i>
              </motion.div>
              <h3>
                {searchTerm || selectedCategory !== 'all' 
                  ? 'No matching blogs found' 
                  : 'No blogs yet'
                }
              </h3>
              <p>
                {searchTerm || selectedCategory !== 'all' 
                  ? 'Try adjusting your search or filters' 
                  : 'You haven\'t created any blogs. Start sharing your thoughts!'
                }
              </p>
              {!searchTerm && selectedCategory === 'all' && (
                <motion.button 
                  className="btn-create-blog" 
                  onClick={handleCreateBlog}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <i className="fas fa-plus"></i>
                  Create Your First Blog
                </motion.button>
              )}
            </motion.div>
          ) : (
            <>
              <div className="blogs-info">
                <p>
                  Showing {currentBlogs.length} of {filteredAndSortedBlogs.length} blogs
                  {searchTerm && ` matching "${searchTerm}"`}
                  {selectedCategory !== 'all' && ` in category "${selectedCategory}"`}
                </p>
              </div>
              
              {viewMode === 'grid' ? (
                <motion.div 
                  className="blogs-grid"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  layout
                >
                  <AnimatePresence>
                    {currentBlogs.map(blog => (
                      <BlogCard key={blog.uid} blog={blog} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.div 
                  className="blogs-list"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  layout
                >
                  <AnimatePresence>
                    {currentBlogs.map(blog => (
                      <BlogListItem key={blog.uid} blog={blog} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
              
              {totalPages > 1 && (
                <motion.div 
                  className="pagination"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.button 
                    onClick={() => paginate(currentPage - 1)} 
                    disabled={currentPage === 1}
                    className="pagination-btn"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <i className="fas fa-chevron-left"></i>
                  </motion.button>
                  
                  <div className="page-numbers">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => 
                        page === 1 || 
                        page === totalPages || 
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      )
                      .map((page, index, array) => (
                        <React.Fragment key={page}>
                          {index > 0 && page - array[index - 1] > 1 && (
                            <span className="page-dots">...</span>
                          )}
                          <motion.button
                            onClick={() => paginate(page)}
                            className={`page-number ${currentPage === page ? 'active' : ''}`}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            {page}
                          </motion.button>
                        </React.Fragment>
                      ))
                    }
                  </div>
                  
                  <motion.button 
                    onClick={() => paginate(currentPage + 1)} 
                    disabled={currentPage === totalPages}
                    className="pagination-btn"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <i className="fas fa-chevron-right"></i>
                  </motion.button>
                </motion.div>
              )}
            </>
          )}
        </motion.div>
      </div>
      
      <MessagePopup 
        show={popup.show}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={hidePopup}
        autoClose={popup.autoClose}
        redirectPath={popup.redirectPath}
      />
    </motion.div>
  );
};

export default UserBlogsPage;