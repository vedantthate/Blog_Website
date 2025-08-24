import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import "./css/Home.css";

function stringToHash(str) {
  let hash = 0;
  if (str.length === 0) return hash;
  
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return Math.abs(hash);
}

function encodeId(id) {
  // Convert ID to string
  const idStr = id.toString();
  
  // Create a hash of the ID
  const hash = stringToHash(idStr);
  
  // Combine original ID with hash for verification
  const combined = `${idStr}:${hash.toString(16)}`;
  
  // Encode to Base64
  const base64 = btoa(combined);
  
  // Make URL-safe
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function decodeId(encodedId) {
  try {
    // Reverse URL-safe encoding
    let base64 = encodedId.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    
    // Decode from Base64
    const combined = atob(base64);
    
    // Split into ID and hash
    const [idStr, hashStr] = combined.split(':');
    
    // Verify hash
    const expectedHash = stringToHash(idStr).toString(16);
    if (hashStr !== expectedHash) {
      throw new Error('Invalid ID hash');
    }
    
    return parseInt(idStr, 10);
  } catch (e) {
    throw new Error('Invalid encoded ID');
  }
}


const Home = () => {
  // State for featured blogs from API
  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(false);
  const [featuredError, setFeaturedError] = useState(null);

  // Recent reviews data from API
  const [recentReviews, setRecentReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState(null);

  // Top authors data from API
  const [topAuthors, setTopAuthors] = useState([]);
  const [authorsLoading, setAuthorsLoading] = useState(false);
  const [authorsError, setAuthorsError] = useState(null);

  // State for categories from API
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState(null);

  // State for blog tabs section (API data)
  const [tabBlogs, setTabBlogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Other UI states
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [activeTab, setActiveTab] = useState("featured"); // featured, recent, popular

  // Stats for hero section
  const [stats, setStats] = useState({
    totalArticles: 0,
    totalCategories: 0,
    totalLikes: 0
  });

  // Fetch featured blogs from API
  const fetchFeaturedBlogs = useCallback(async () => {
    setFeaturedLoading(true);
    setFeaturedError(null);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/home/featured/");
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (data.status) {
        setFeaturedBlogs(data.data.slice(0, 3)); // Limit to 3 featured blogs
      } else {
        setFeaturedBlogs([]);
      }
    } catch (err) {
      console.error("Error fetching featured blogs:", err);
      setFeaturedError("Failed to fetch featured blogs. Please try again later.");
      setFeaturedBlogs([]);
    } finally {
      setFeaturedLoading(false);
    }
  }, []);

  // Fetch recent reviews from API
  const fetchRecentReviews = useCallback(async () => {
    setReviewsLoading(true);
    setReviewsError(null);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/home/reviews/");
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (data.status) {
        setRecentReviews(data.data.slice(0, 3)); // Limit to 3 recent reviews
      } else {
        setRecentReviews([]);
      }
    } catch (err) {
      console.error("Error fetching recent reviews:", err);
      setReviewsError("Failed to fetch recent reviews. Please try again later.");
      setRecentReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  // Fetch top authors from API
  const fetchTopAuthors = useCallback(async () => {
    setAuthorsLoading(true);
    setAuthorsError(null);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/account/top-user/");
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (Array.isArray(data.data) && data.data.length > 0) {
        setTopAuthors(data.data.slice(0, 3)); // Limit to 3 top authors
      } else {
        setTopAuthors([]);
      }
    } catch (err) {
      console.error("Error fetching top authors:", err);
      setAuthorsError("Failed to fetch top authors. Please try again later.");
      setTopAuthors([]);
    } finally {
      setAuthorsLoading(false);
    }
  }, []);

  // Fetch categories from API
  const fetchCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/home/categories/active/");
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (data.status) {
        // Add "All" option at the beginning
        setCategories([{ id: null, name: "All" }, ...data.data]);
        // Update total categories count for stats
        setStats(prev => ({ ...prev, totalCategories: data.data.length }));
      } else {
        setCategories([{ id: null, name: "All" }]); // Fallback to just "All" option
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      setCategoriesError("Failed to fetch categories. Please try again later.");
      setCategories([{ id: null, name: "All" }]); // Fallback
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  // Fetch stats for hero section
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/home/stats/");
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (data.status) {
        setStats({
          totalArticles: data.data.count_blogs,
          totalCategories: data.data.count_categories,
          totalLikes: data.data.total_likes
        });
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
      // Keep default stats if fetch fails
    }
  }, []);

  // Fetch all initial data on component mount
  useEffect(() => {
    fetchFeaturedBlogs();
    fetchRecentReviews();
    fetchTopAuthors();
    fetchCategories();
    fetchStats();
  }, [fetchFeaturedBlogs, fetchRecentReviews, fetchTopAuthors, fetchCategories, fetchStats]);

  // Debounce search input for blog tabs
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Fetch blogs for tabs section from API
  const fetchTabBlogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let url;
      if (selectedCategoryId) {
        // Use category-specific endpoint if a category is selected
        url = `http://127.0.0.1:8000/api/home/blogs/category/${selectedCategoryId}/?limit=6`;
      } else {
        // Use general endpoint if "All" is selected
        url = `http://127.0.0.1:8000/api/home/get-data/?limit=6`;
      }

      // Add tab filter (featured, recent, popular)
      url += `&tab=${activeTab}`;

      if (debouncedSearchTerm) {
        url += `&search=${encodeURIComponent(debouncedSearchTerm)}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (data.status) {
        // Ensure we only show 6 blogs maximum
        setTabBlogs(data.data.slice(0, 6));
      } else {
        setTabBlogs([]);
      }
    } catch (err) {
      console.error("Error fetching blogs:", err);
      setError("Failed to fetch blogs. Please try again later.");
      setTabBlogs([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchTerm, selectedCategoryId, activeTab]);

  // Fetch tab blogs when dependencies change
  useEffect(() => {
    fetchTabBlogs();
  }, [fetchTabBlogs]);

  const handleCategoryClick = (category) => {
    setSelectedCategory(category.name);
    setSelectedCategoryId(category.id);
  };

  // const handleSubscribe = (e) => {
  //   e.preventDefault();
  //   // Simple email validation
  //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  //   if (!emailRegex.test(email)) {
  //     setEmailError("Please enter a valid email address");
  //     return;
  //   }

  //   // Here you would typically send the email to your backend
  //   console.log("Subscribed with email:", email);

  //   // Show success message and reset form
  //   setSubscribed(true);
  //   setEmail("");
  //   setEmailError("");

  //   // Reset success message after 5 seconds
  //   setTimeout(() => {
  //     setSubscribed(false);
  //   }, 5000);
  // };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  
  // Utility functions
  const getAuthorName = (user) => {
    if (!user) return "Unknown Author";
    // If user is a string, return it directly
    if (typeof user === 'string') return user;
    // If user is an object with first_name and last_name
    if (user.first_name || user.last_name) {
      return `${user.first_name || ''} ${user.last_name || ''}`.trim() || "Unknown Author";
    }
    // If user is an object with username
    if (user.username) return user.username;
    // If user is an object but we don't recognize the structure
    return "Unknown Author";
  };

  const getCategoryName = (category) => {
    if (!category) return "Uncategorized";
    // If category is a string, return it directly
    if (typeof category === 'string') return category;
    // If category is an object with name property
    if (category.name) return category.name;
    // If category is an object but we don't recognize the structure
    return "Uncategorized";
  };

  const getTagsArray = (tags) => {
    if (!tags) return [];
    // If tags is already an array, return it
    if (Array.isArray(tags)) return tags;
    // If tags is a string, split by comma
    if (typeof tags === 'string') return tags.split(',').map(tag => tag.trim()).filter(tag => tag);
    // If tags is something else, return empty array
    return [];
  };

  const truncateText = (text, maxLength = 200) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/placeholder-image.jpg";
    if (imagePath.startsWith("http")) return imagePath;
    return `http://127.0.0.1:8000${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`;
  };

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const clearSearch = () => setSearchTerm("");

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-background" style={{
          backgroundImage: `url('https://plus.unsplash.com/premium_photo-1686041335799-a140e5b3b35d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzN8fGJsb2d8ZW58MHx8MHx8fDA%3D')`,
        }}
        >
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <div className="hero-text">
            <h1>Welcome to Our ZindagiBytes Community</h1>
            <p>Discover amazing stories, insights, and tutorials from our community of writers</p>
            <div className="contact-divider"></div>
            <br />
            <div className="hero-buttons">
              <Link to="/showallblogs" className="btn-primary">
                <span>Explore Blogs</span>
                <i className="fas fa-arrow-right"></i>
              </Link>
              <Link to="/create-blog" className="btn-secondary">
                <span>Create Blog</span>
                <i className="fas fa-pen"></i>
              </Link>
            </div>
          </div>
          <h4 style={{ color: "white" }}>Our Impact in Numbers</h4>
          <div className="hero-stats" style={{ display: "flex", gap: "20px", justifyContent: "center" }}>
            <div className="stat-item" style={{ backgroundColor: "white" }}>
              <div className="stat-number">{stats.totalArticles}</div>
              <div className="stat-label" style={{ color: "#3a0ca3", fontSize: "1rem" }}>Total Articles</div>
            </div>
            <div className="stat-item" style={{ backgroundColor: "white" }}>
              <div className="stat-number">{stats.totalCategories}</div>
              <div className="stat-label" style={{ color: "#3a0ca3", fontSize: "1rem" }}>Categories</div>
            </div>
            <div className="stat-item" style={{ backgroundColor: "white" }}>
              <div className="stat-number">{stats.totalLikes}</div>
              <div className="stat-label" style={{ color: "#3a0ca3", fontSize: "1rem" }}>Likes</div>
            </div>
          </div>
        </div>
        <div className="hero-scroll-indicator">
          <div className="scroll-dot"></div>
        </div>
      </div>

      {/* Community Section */}
      <div className="community-section">
        <div className="container">
          <div className="section-header">
            <h2>Join Our Community</h2>
            <div className="section-divider"></div>
            <p>Connect with fellow bloggers, share your knowledge, and grow together</p>
          </div>
          <div className="community-features">
            <div className="feature-card">
              <div className="feature-icon" style={{ marginRight: "150px" }}>
                <i className="fas fa-pen-fancy"></i>
              </div>
              <h3>Create Blogs</h3>
              <p>Share your knowledge and experiences with our community. Create engaging content that inspires others.</p>
              <Link to="/create-blog" className="feature-link">Start Writing</Link>
            </div>
            <div className="feature-card">
              <div className="feature-icon" style={{ marginRight: "150px" }}>
                <i className="fas fa-comments"></i>
              </div>
              <h3>Review & Discuss</h3>
              <p>Share your thoughts on blogs, provide constructive feedback, and engage in meaningful discussions.</p>
              <Link to="/blog" className="feature-link">Join Discussion</Link>
            </div>
            <div className="feature-card">
              <div className="feature-icon" style={{ marginRight: "150px" }}>
                <i className="fas fa-users"></i>
              </div>
              <h3>Connect</h3>
              <p>Follow your favorite authors, connect with like-minded individuals, and expand your network.</p>
              <Link to="/authors" className="feature-link">Find Authors</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Blogs Section */}
      <div className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Posts</h2>
            <div className="section-divider"></div>
            <p>Check out our most popular articles</p>
          </div>

          {/* Loading state for featured blogs */}
          {featuredLoading && (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading featured blogs...</p>
            </div>
          )}

          {/* Error state for featured blogs */}
          {featuredError && (
            <div className="error-message">
              <div className="error-icon">
                <i className="fas fa-exclamation-circle"></i>
              </div>
              <h3>Oops! Something went wrong</h3>
              <p>{featuredError}</p>
              <button
                onClick={fetchFeaturedBlogs}
                className="retry-button"
                aria-label="Retry fetching featured blogs"
              >
                <i className="fas fa-redo"></i>
                Retry
              </button>
            </div>
          )}

          {/* Featured blogs grid */}
          {!featuredLoading && !featuredError && featuredBlogs.length > 0 && (
            <div className="featured-grid">
              {featuredBlogs.map((blog) => (
                <div key={blog.uid} className="featured-card">
                  <div className="featured-image">
                    <img src={getImageUrl(blog.blog_image)} alt={blog.title} />
                    <div className="featured-category">{getCategoryName(blog.category)}</div>
                    <div className="featured-overlay">
                      <div className="featured-date">
                        <i className="far fa-calendar"></i>
                        {formatDate(blog.created_at)}
                      </div>
                      {blog.read_time && (
                        <div className="featured-read-time">
                          <i className="far fa-clock"></i>
                          {blog.read_time} min read
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="featured-content">
                    <div className="featured-tags">
                      {getTagsArray(blog.tags).length > 0 ? (
                        getTagsArray(blog.tags).map((tag, index) => (
                          <span key={index} className="tag">#{tag}</span>
                        ))
                      ) : (
                        <span className="no-tags">No tags</span>
                      )}
                    </div>
                    <h3>{blog.title}</h3>
                    {blog.description && (
                      <p>{truncateText(blog.description, 150)}</p>
                    )}
                    {blog.blog_text && (
                      <p>{truncateText(blog.blog_text, 150)}</p>
                    )}
                    <div className="featured-meta">
                      <div className="featured-author">
                        <i className="far fa-user"></i>
                        {getAuthorName(blog.user)}
                      </div>
                      <div className="featured-stats">
                        <span><i className="far fa-heart"></i> {blog.likes_count || 0}</span>
                        <span><i className="far fa-comment"></i> {blog.comments_count || 0}</span>
                      </div>
                    </div>
                    {blog.rating && renderStars(blog.rating)}
                    <Link to={`/blog/${blog.uid}`} className="read-more">
                      Read More
                      <i className="fas fa-arrow-right"></i>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* No featured blogs state */}
          {!featuredLoading && !featuredError && featuredBlogs.length === 0 && (
            <div className="no-results">
              <i className="fas fa-file-alt"></i>
              <h3>No featured articles found</h3>
              <p>Check back later for new featured content!</p>
            </div>
          )}
        </div>
      </div>

      {/* Blog Tabs Section */}
      <div className="blogs-tabs-section">
        <div className="container">
          <div className="section-header">
            <h2>Explore Our Content</h2>
            <div className="section-divider"></div>
            <p>Discover the latest and most popular content on our platform</p>
          </div>
          <div className="tabs-container">
            <div className="tabs">
              <button
                className={`tab-btn ${activeTab === 'featured' ? 'active' : ''}`}
                onClick={() => setActiveTab('featured')}
              >
                Featured
              </button>
              <button
                className={`tab-btn ${activeTab === 'recent' ? 'active' : ''}`}
                onClick={() => setActiveTab('recent')}
              >
                Recent
              </button>
              <button
                className={`tab-btn ${activeTab === 'popular' ? 'active' : ''}`}
                onClick={() => setActiveTab('popular')}
              >
                Popular
              </button>
            </div>
            <div className="search-filter-container">
              <div className="category-filter">
                {categoriesLoading ? (
                  <div className="loading-categories">Loading categories...</div>
                ) : categoriesError ? (
                  <div className="error-categories">Failed to load categories</div>
                ) : (
                  categories.map((category) => (
                    <button
                      key={category.id || "all"}
                      className={`category-btn ${selectedCategory === category.name ? 'active' : ''}`}
                      onClick={() => handleCategoryClick(category)}
                    >
                      {category.name}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading blogs...</p>
              <div className="loading-skeletons">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="skeleton-card">
                    <div className="skeleton-image"></div>
                    <div className="skeleton-content">
                      <div className="skeleton-title"></div>
                      <div className="skeleton-text"></div>
                      <div className="skeleton-text"></div>
                      <div className="skeleton-meta"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="error-message">
              <div className="error-icon">
                <i className="fas fa-exclamation-circle"></i>
              </div>
              <h3>Oops! Something went wrong</h3>
              <p>{error}</p>
              <button
                onClick={fetchTabBlogs}
                className="retry-button"
                aria-label="Retry fetching blogs"
              >
                <i className="fas fa-redo"></i>
                Retry
              </button>
            </div>
          )}

          {/* No results state */}
          {!loading && !error && tabBlogs.length === 0 && (
            <div className="no-results">
              <i className="fas fa-search"></i>
              <h3>No articles found</h3>
              <p>
                {selectedCategory !== "All"
                  ? `No articles found in the "${selectedCategory}" category. Try selecting a different category.`
                  : "Try adjusting your search term or check back later for new content!"}
              </p>
              <button
                className="reset-btn"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All");
                  setSelectedCategoryId(null);
                }}
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Blog Grid with API data */}
          {!loading && !error && tabBlogs.length > 0 && (
            <>
              <div className="blog-grid">
                {tabBlogs.slice(0, 6).map((blog) => (
                  <article key={blog.uid} className="blog-card">
                    <div className="blog-image">
                      <img
                        src={getImageUrl(blog.blog_image)}
                        alt={blog.title}
                        loading="lazy"
                      />
                      <div className="blog-category">{getCategoryName(blog.category)}</div>
                      <div className="blog-overlay">
                        <div className="blog-date" style={{ color: "#fff" }}>
                          <i className="far fa-calendar"></i>
                          {formatDate(blog.created_at)}
                        </div>
                        {blog.read_time && (
                          <div className="blog-read-time">
                            <i className="far fa-clock"></i>
                            {blog.read_time} min read
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="blog-content">
                      <div className="blog-tags">
                        {getTagsArray(blog.tags).length > 0 ? (
                          getTagsArray(blog.tags).map((tag, index) => (
                            <span key={index} className="tag">#{tag}</span>
                          ))
                        ) : (
                          <span className="no-tags">No tags</span>
                        )}
                      </div>
                      <h3>{blog.title}</h3>
                      {blog.description && (
                        <p>{truncateText(blog.description, 150)}</p>
                      )}
                      {blog.blog_text && (
                        <p>{truncateText(blog.blog_text, 150)}</p>
                      )}
                      <div className="blog-meta">
                        <div className="blog-author">
                          <i className="far fa-user"></i>
                          {getAuthorName(blog.user)}
                        </div>
                        <div className="blog-stats">
                          <span><i className="far fa-heart"></i> {blog.likes_count || 0}</span>
                          <span><i className="far fa-comment"></i> {blog.comments_count || 0}</span>
                        </div>
                      </div>
                      <Link
                        to={`/blog/${blog.uid}`}
                        className="read-more"
                        aria-label={`Read more about ${blog.title}`}
                      >
                        Read More
                        <i className="fas fa-arrow-right"></i>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              {/* View All Blogs Button */}
              <div className="view-all-container">
                <Link
                  to={selectedCategoryId ? `/category/${selectedCategoryId}` : "/showallblogs"}
                  className="view-all-button"
                >
                  <span className="button-text">View All Blogs</span>
                  <div className="icon-wrapper">
                    <i className="fas fa-arrow-right"></i>
                  </div>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent Reviews Section */}
      <div className="reviews-section">
        <div className="container">
          <div className="section-header">
            <h2>Recent Reviews</h2>
            <div className="section-divider"></div>
            <p>See what our community members are saying about our blogs</p>
          </div>

          {/* Loading state for reviews */}
          {reviewsLoading && (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading reviews...</p>
            </div>
          )}

          {/* Error state for reviews */}
          {reviewsError && (
            <div className="error-message">
              <div className="error-icon">
                <i className="fas fa-exclamation-circle"></i>
              </div>
              <h3>Oops! Something went wrong</h3>
              <p>{reviewsError}</p>
              <button
                onClick={fetchRecentReviews}
                className="retry-button"
                aria-label="Retry fetching reviews"
              >
                <i className="fas fa-redo"></i>
                Retry
              </button>
            </div>
          )}

          {/* Reviews grid */}
          {!reviewsLoading && !reviewsError && recentReviews.length > 0 && (
            <div className="reviews-grid">
              {recentReviews.map((review) => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <img
                      src={getImageUrl(review.user_avatar)}
                      alt={getAuthorName(review.user)}
                      className="reviewer-avatar"
                    />
                    <div className="reviewer-info">
                      <h4>{getAuthorName(review.user)}</h4>
                      <div className="review-date">{formatDate(review.created_at)}</div>
                    </div>
                    <div className="review-rating">
                      {[...Array(5)].map((_, i) => (
                        <i
                          key={i}
                          className={`fas fa-star ${i < review.rating ? 'filled' : 'empty'}`}
                        ></i>
                      ))}
                    </div>
                  </div>
                  <div className="review-content">
                    <p className="review-comment">"{review.comment}"</p>
                    <div className="reviewed-blog">
                      Reviewed: <Link to={`/blog/${review.blog_uid}`}>{review.blog_title}</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* No reviews state */}
          {!reviewsLoading && !reviewsError && recentReviews.length === 0 && (
            <div className="no-results">
              <i className="fas fa-comments"></i>
              <h3>No reviews found</h3>
              <p>Be the first to review a blog post!</p>
            </div>
          )}
        </div>
      </div>

      {/* Top Authors Section */}
      <div className="authors-section">
        <div className="container">
          <div className="section-header">
            <h2>Top Authors</h2>
            <div className="section-divider"></div>
            <p>Meet our most active and popular community members</p>
          </div>

          {/* Loading state for authors */}
          {authorsLoading && (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading authors...</p>
            </div>
          )}

          {/* Error state for authors */}
          {authorsError && (
            <div className="error-message">
              <div className="error-icon">
                <i className="fas fa-exclamation-circle"></i>
              </div>
              <h3>Oops! Something went wrong</h3>
              <p>{authorsError}</p>
              <button
                onClick={fetchTopAuthors}
                className="retry-button"
                aria-label="Retry fetching authors"
              >
                <i className="fas fa-redo"></i>
                Retry
              </button>
            </div>
          )}

          {/* Authors grid */}
          {!authorsLoading && !authorsError && topAuthors.length > 0 && (
            <div className="authors-grid">
              {topAuthors.map((author, index) => (
                <div key={author.id} className="author-card" style={{ animationDelay: `${index * 0.2}s` }}>
                  {/* Author Avatar - Blue circle with first letter */}
                  <div className="author-avatar-circle">
                    {author.first_name
                      ? author.first_name.charAt(0).toUpperCase()
                      : author.username
                        ? author.username.charAt(0).toUpperCase()
                        : 'U'}
                  </div>
                  {/* Name */}
                  <h3>{getAuthorName(author)}</h3>
                  {/* Stats */}
                  <div className="author-stats">
                    <div className="stat">
                      <i className="fas fa-file-alt"></i>
                      <span>{author.blogs_count || 0}</span>
                    </div>
                    <div className="stat">
                      <i className="fas fa-heart"></i>
                      <span>{author.total_likes || 0}</span>
                    </div>
                    <div className="stat">
                      <i className="fas fa-comment"></i>
                      <span>{author.total_comments || 0}</span>
                    </div>
                  </div>
                  {/* Latest Blog */}
                  {author.latest_blog && (
                    <div className="latest-blog" style={{ textAlign: "center" }}>
                      <strong>Latest:</strong> {author.latest_blog.title}
                      <div className="latest-blog-date">
                        {formatDate(author.latest_blog.created_at)}
                      </div>
                    </div>
                  )}
                  {/* Profile Link */}
                  <Link to={`/user/${encodeId(author.id)}`} className="view-profile">
                    View Profile
                  </Link>
                </div>
              ))}
            </div>
          )}
          {/* No authors state */}
          {!authorsLoading && !authorsError && topAuthors.length === 0 && (
            <div className="no-results">
              <i className="fas fa-users"></i>
              <h3>No authors found</h3>
              <p>Check back later for our top authors!</p>
            </div>
          )}
        </div>
      </div>
    </div >
  );
};

export default Home;