// src/pages/ShowAllBlogs.jsx
import React, { useEffect, useState, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import "./css/ShowAllBlogs.css";

const ShowAllBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  
  // Category states
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  // Ref for dropdown
  const dropdownRef = useRef(null);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  
  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPage(1);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);
  
  // Fetch categories from API
  const fetchCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/home/categories/");
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (data.status) {
        // Add "All" option at the beginning
        setCategories([{ id: null, name: "All", icon: "fa-globe" }, ...data.data.map(cat => ({
          ...cat,
          icon: "fa-folder"
        }))]);
      } else {
        setCategories([{ id: null, name: "All", icon: "fa-globe" }]); // Fallback to just "All" option
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      setCategoriesError("Failed to fetch categories. Please try again later.");
      // Fallback to static categories
      setCategories([{ id: null, name: "All", icon: "fa-globe" }]);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);
  
  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);
  
  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let url;
      if (selectedCategoryId) {
        // Use category-specific endpoint if a category is selected
        url = `http://127.0.0.1:8000/api/home/blogs/category/${selectedCategoryId}/?page=${page}`;
      } else {
        // Use general endpoint if "All" is selected
        url = `http://127.0.0.1:8000/api/home/get-data/?page=${page}`;
      }
      
      if (debouncedSearchTerm) {
        url += `&search=${encodeURIComponent(debouncedSearchTerm)}`;
      }
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (data.status) {
        setBlogs(data.data);
        setHasMore(data.data.length === 15);
      } else {
        setBlogs([]);
        setHasMore(false);
      }
    } catch (err) {
      console.error("Error fetching blogs:", err);
      setError("Failed to fetch blogs. Please try again later.");
      setBlogs([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearchTerm, selectedCategoryId]);
  
  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);
  
  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const clearSearch = () => setSearchTerm("");
  
  const nextPage = () => {
    if (hasMore) setPage((prev) => prev + 1);
  };
  
  const prevPage = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };
  
  const handleCategoryClick = (category) => {
    setSelectedCategory(category.name);
    setSelectedCategoryId(category.id);
    setPage(1); // Reset to first page when changing category
    setIsDropdownOpen(false); // Close dropdown after selection
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  
  // Function to safely get author name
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
  
  // Function to safely get category name
  const getCategoryName = (category) => {
    if (!category) return "Uncategorized";
    
    // If category is a string, return it directly
    if (typeof category === 'string') return category;
    
    // If category is an object with name property
    if (category.name) return category.name;
    
    // If category is an object but we don't recognize the structure
    return "Uncategorized";
  };
  
  // Function to get tags as an array
  const getTagsArray = (tagsString) => {
    if (!tagsString) return [];
    return tagsString.split(',').map(tag => tag.trim()).filter(tag => tag);
  };
  
  // Function to truncate text
  const truncateText = (text, maxLength = 200) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };
  
  // Function to handle image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/placeholder-image.jpg";
    if (imagePath.startsWith("http")) return imagePath;
    return `http://127.0.0.1:8000${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`;
  };
  
  return (
    <div className="blog-container">

      {/* Hero Section */}
      <div className="show-all-blogs-hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Explore Our Blog Collection</h1>
          <p className="hero-subtitle">Discover insights, tutorials, and stories from our community</p>
          <div className="contact-divider"></div>
          <br/>
          <div className={`search-container ${isSearchFocused ? 'focused' : ''}`}>
            <div className="search-icon">
              <i className="fas fa-search"></i>
            </div>
            <input
              type="text"
              placeholder="Search blogs..."
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              className="search-input"
              aria-label="Search blogs"
            />
            {searchTerm && (
              <button 
                onClick={clearSearch} 
                className="clear-button"
                aria-label="Clear search"
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="main-content-wrapper">
        {/* Left Sidebar - Category Section */}
        <div className="left-sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Categories</h3>
            
            {categoriesLoading ? (
              <div className="loading-categories">
                <div className="category-skeletons">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className="category-skeleton shimmer">
                      <div className="skeleton-icon"></div>
                      <div className="skeleton-title"></div>
                    </div>
                  ))}
                </div>
              </div>
            ) : categoriesError ? (
              <div className="error-categories">
                <div className="error-icon">
                  <i className="fas fa-exclamation-circle"></i>
                </div>
                <p>{categoriesError}</p>
              </div>
            ) : (
              <div className="category-list">
                {categories.map((category) => (
                  <div 
                    key={category.id || "all"} 
                    className={`category-item ${selectedCategory === category.name ? 'active' : ''}`}
                    onClick={() => handleCategoryClick(category)}
                  >
                    <div className="category-icon">
                      <i className={`fas ${category.icon}`}></i>
                    </div>
                    <div className="category-info">
                      <span className="category-name">{category.name}</span>
                      {category.id && (
                        <span className="category-count">{category.blog_count || 0}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Main Content Area */}
        <div className="main-content">
          {/* Dropdown Category Selector (Alternative to sidebar) */}
          <div className="category-dropdown-container" ref={dropdownRef}>
            <div 
              className="category-dropdown-header"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="selected-category">
                <i className={`fas ${categories.find(c => c.name === selectedCategory)?.icon || 'fa-globe'}`}></i>
                <span>{selectedCategory}</span>
              </div>
              <i className={`fas fa-chevron-${isDropdownOpen ? 'up' : 'down'}`}></i>
            </div>
            
            {isDropdownOpen && (
              <div className="category-dropdown-menu">
                {categories.map((category) => (
                  <div 
                    key={category.id || "all"} 
                    className={`dropdown-category-item ${selectedCategory === category.name ? 'active' : ''}`}
                    onClick={() => handleCategoryClick(category)}
                  >
                    <i className={`fas ${category.icon}`}></i>
                    <span>{category.name}</span>
                    {category.id && (
                      <span className="category-count">{category.blog_count || 0}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Selected Category Header */}
          {selectedCategory !== "All" && (
            <div className="selected-category-header">
              <h2 className="selected-category-title">
                <i className="fas fa-folder-open"></i>
                {selectedCategory} Blogs
              </h2>
              <button 
                className="clear-category-btn"
                onClick={() => handleCategoryClick({ id: null, name: "All", icon: "fa-globe" })}
              >
                View All Categories
                <i className="fas fa-times"></i>
              </button>
            </div>
          )}
          
          {/* Blog Grid Section */}
          <div className="blog-grid-section">
            {loading && (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading blogs...</p>
                <div className="loading-skeletons">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="skeleton-card shimmer">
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
            
            {error && (
              <div className="error-message shake">
                <div className="error-icon">
                  <i className="fas fa-exclamation-circle"></i>
                </div>
                <h3>Oops! Something went wrong</h3>
                <p>{error}</p>
                <button 
                  onClick={fetchBlogs} 
                  className="retry-button"
                  aria-label="Retry fetching blogs"
                >
                  <i className="fas fa-redo"></i>
                  Retry
                </button>
              </div>
            )}
            
            {!loading && !error && blogs.length === 0 && (
              <div className="no-blogs fade-in">
                <div className="no-blogs-illustration">
                  <i className="fas fa-book-open"></i>
                </div>
                <h2>No blogs found</h2>
                <p>
                  {selectedCategory !== "All"
                    ? `No blogs found in the "${selectedCategory}" category. Try selecting a different category.`
                    : "Try a different search term or check back later for new content!"
                  }
                </p>
                <button 
                  onClick={() => {
                    setSearchTerm("");
                    handleCategoryClick({ id: null, name: "All", icon: "fa-globe" });
                  }} 
                  className="reset-search-btn"
                  aria-label="Reset filters"
                >
                  Reset Filters
                </button>
              </div>
            )}
            
            {!loading && !error && blogs.length > 0 && (
              <>
                <div className="featured-grid">
                  {blogs.map((blog, index) => (
                    <article key={blog.uid} className="featured-card hover-lift" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="featured-image">
                        <img
                          src={getImageUrl(blog.blog_image)}
                          alt={blog.title}
                          loading="lazy"
                        />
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
                          <p>{blog.description}</p>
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
                
                <nav className="pagination" aria-label="Blog pagination">
                  <button
                    onClick={prevPage}
                    disabled={page === 1}
                    className={`pagination-button ${page === 1 ? "disabled" : ""}`}
                    aria-label="Previous page"
                  >
                    <i className="fas fa-chevron-left"></i>
                    Previous
                  </button>
                  <span className="page-info">Page {page}</span>
                  <button
                    onClick={nextPage}
                    disabled={!hasMore}
                    className={`pagination-button ${!hasMore ? "disabled" : ""}`}
                    aria-label="Next page"
                  >
                    Next
                    <i className="fas fa-chevron-right"></i>
                  </button>
                </nav>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShowAllBlogs;