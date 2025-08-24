import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./css/CreateBlog.css";
import MessagePopup from "../../components/MessagePopup";

const CreateBlog = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    blog_text: "",
    category: "", // This should store the category ID
    tags: "",
    read_time: "",
  });
  const [blogImage, setBlogImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFocused, setIsFocused] = useState(null);
  const [isMounted, setIsMounted] = useState(false);
  const [popup, setPopup] = useState({
    show: false,
    type: '',
    title: '',
    message: '',
    autoClose: false
  });
  
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const formRef = useRef(null);
  
  // Initialize animations on component mount
  useEffect(() => {
    setIsMounted(true);
    
    // Add animation classes to elements
    const timer = setTimeout(() => {
      const header = document.querySelector('.create-blog-header');
      const formContainer = document.querySelector('.create-blog-form-container');
      
      if (header) header.classList.add('animate-in');
      if (formContainer) formContainer.classList.add('animate-in');
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch("http://127.0.0.1:8000/api/home/categories/", {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        });
        const data = await response.json();
        if (data.status) {
          setCategories(data.data);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
        showPopup('error', 'Error', 'Failed to load categories. Please try again.');
      }
    };
    
    fetchCategories();
  }, []);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBlogImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };
  
  const handleFocus = (field) => {
    setIsFocused(field);
  };
  
  const handleBlur = () => {
    setIsFocused(null);
  };
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }
    
    if (!formData.blog_text.trim()) {
      newErrors.blog_text = "Blog content is required";
    }
    
    if (!formData.category) {
      newErrors.category = "Category is required";
    }
    
    if (!blogImage) {
      newErrors.blog_image = "Blog image is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setLoading(true);
    
    try {
      // Create form data for file upload
      const blogFormData = new FormData();
      blogFormData.append("title", formData.title);
      blogFormData.append("description", formData.description);
      blogFormData.append("blog_text", formData.blog_text);
      blogFormData.append("category", formData.category); // This should be the category ID
      blogFormData.append("tags", formData.tags);
      blogFormData.append("read_time", formData.read_time);
      blogFormData.append("blog_image", blogImage);
      
      const token = localStorage.getItem('accessToken');
      const response = await fetch("http://127.0.0.1:8000/api/home/blogs/", {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: blogFormData,
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Blog created successfully
        showPopup('success', 'Blog Created Successfully!', 
          'Your blog has been published successfully. Redirecting to your blog...', true);
        
        // Redirect to the blog detail page after a delay
        setTimeout(() => {
          navigate(`/blog/${data.data.uid}`);
        }, 5000);
      } else {
        // Handle errors
        const apiErrors = {};
        
        if (data.title) apiErrors.title = data.title[0];
        if (data.description) apiErrors.description = data.description[0];
        if (data.blog_text) apiErrors.blog_text = data.blog_text[0];
        if (data.category) apiErrors.category = data.category[0];
        if (data.tags) apiErrors.tags = data.tags[0];
        if (data.blog_image) apiErrors.blog_image = data.blog_image[0];
        if (data.read_time) apiErrors.read_time = data.read_time[0];
        if (data.non_field_errors) apiErrors.general = data.non_field_errors[0];
        
        setErrors(apiErrors);
        
        if (apiErrors.general) {
          showPopup('error', 'Creation Failed', apiErrors.general);
        } else {
          showPopup('error', 'Creation Failed', 'Please fix the errors and try again.');
        }
      }
    } catch (err) {
      console.error("Error creating blog:", err);
      showPopup('error', 'Network Error', 'Failed to create blog. Please check your connection and try again.');
    } finally {
      setLoading(false);
      setIsSubmitting(false);
    }
  };
  
  const showPopup = (type, title, message, autoClose = false) => {
    setPopup({
      show: true,
      type,
      title,
      message,
      autoClose
    });
  };
  
  const hidePopup = () => {
    setPopup(prev => ({ ...prev, show: false }));
  };
  
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };
  
  const removeImage = () => {
    setBlogImage(null);
    setImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  
  // Function to calculate estimated read time
  const calculateReadTime = () => {
    if (!formData.blog_text) return "";
    
    // Average reading speed: 200 words per minute
    const wordsPerMinute = 200;
    const wordCount = formData.blog_text.trim().split(/\s+/).length;
    const readTimeMinutes = Math.ceil(wordCount / wordsPerMinute);
    
    return `${readTimeMinutes} min read`;
  };
  
  // Auto-calculate read time when blog text changes
  useEffect(() => {
    if (formData.blog_text) {
      setFormData(prev => ({
        ...prev,
        read_time: calculateReadTime()
      }));
    }
  }, [formData.blog_text]);
  
  return (
    <div className={`create-blog-page ${isMounted ? 'mounted' : ''}`}>
      {/* Background decoration */}
      <div className="bg-decoration">
        <div className="bg-shape shape-1"></div>
        <div className="bg-shape shape-2"></div>
        <div className="bg-shape shape-3"></div>
      </div>
      
      <div className="create-blog-container">
        <div className={`create-blog-header ${isMounted ? 'animate-in' : ''}`}>
          <div className="header-content" style={{ display:"flex" ,flexDirection: "column" }}>
            <h1>Create New Blog</h1>
            <p>Share your thoughts with the community</p>
            <div className="header-decoration">
              <div className="decoration-line"></div>
              <div className="decoration-dot"></div>
              <div className="decoration-line"></div>
            </div>
          </div>
        </div>
        
        <div className={`create-blog-form-container ${isMounted ? 'animate-in' : ''}`} ref={formRef}>
          <div className="form-header">
            <h2>Blog Details</h2>
            <p>Fill in the information below to create your blog post</p>
          </div>
          
          <form onSubmit={handleSubmit} className="create-blog-form">
            <div className={`form-group ${isFocused === 'title' ? 'focused' : ''}`}>
              <label htmlFor="title">
                Title <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  onFocus={() => handleFocus('title')}
                  onBlur={handleBlur}
                  className={`fixed-height-input ${errors.title ? 'error' : ''}`}
                  placeholder="Enter your blog title"
                  maxLength={500}
                  required
                />
                <div className="input-icon">
                  <i className="fas fa-heading"></i>
                </div>
              </div>
              {errors.title && <span className="error-text">{errors.title}</span>}
              <div className="char-count">
                {formData.title.length}/500
              </div>
            </div>
            
            <div className={`form-group ${isFocused === 'description' ? 'focused' : ''}`}>
              <label htmlFor="description">
                Description
              </label>
              <div className="input-wrapper">
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  onFocus={() => handleFocus('description')}
                  onBlur={handleBlur}
                  className={errors.description ? 'error' : ''}
                  placeholder="Enter a brief description of your blog"
                  maxLength={1000}
                  rows={3}
                />
                <div className="input-icon textarea-icon">
                  <i className="fas fa-align-left"></i>
                </div>
              </div>
              {errors.description && <span className="error-text">{errors.description}</span>}
              <div className="char-count">
                {formData.description.length}/1000
              </div>
            </div>
            
            <div className={`form-group ${isFocused === 'blog_text' ? 'focused' : ''}`}>
              <label htmlFor="blog_text">
                Blog Content <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <textarea
                  id="blog_text"
                  name="blog_text"
                  value={formData.blog_text}
                  onChange={handleChange}
                  onFocus={() => handleFocus('blog_text')}
                  onBlur={handleBlur}
                  className={errors.blog_text ? 'error' : ''}
                  placeholder="Write your blog content here..."
                  rows={12}
                  required
                />
                <div className="input-icon textarea-icon">
                  <i className="fas fa-pen-fancy"></i>
                </div>
              </div>
              {errors.blog_text && <span className="error-text">{errors.blog_text}</span>}
            </div>
            
            <div className="form-row">
              <div className={`form-group half-width ${isFocused === 'category' ? 'focused' : ''}`}>
                <label htmlFor="category">
                  Category <span className="required">*</span>
                </label>
                <div className="input-wrapper">
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    onFocus={() => handleFocus('category')}
                    onBlur={handleBlur}
                    className={`fixed-height-input ${errors.category ? 'error' : ''}`}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <div className="input-icon">
                    <i className="fas fa-folder"></i>
                  </div>
                </div>
                {errors.category && <span className="error-text">{errors.category}</span>}
              </div>
              
              <div className={`form-group half-width ${isFocused === 'read_time' ? 'focused' : ''}`}>
                <label htmlFor="read_time">
                  Read Time
                </label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    id="read_time"
                    name="read_time"
                    value={formData.read_time}
                    onChange={handleChange}
                    onFocus={() => handleFocus('read_time')}
                    onBlur={handleBlur}
                    className={`fixed-height-input ${errors.read_time ? 'error' : ''}`}
                    placeholder="e.g., 5 min read"
                    maxLength={50}
                  />
                  <div className="input-icon">
                    <i className="fas fa-clock"></i>
                  </div>
                </div>
                {errors.read_time && <span className="error-text">{errors.read_time}</span>}
              </div>
            </div>
            
            <div className={`form-group ${isFocused === 'tags' ? 'focused' : ''}`}>
              <label htmlFor="tags">
                Tags
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  onFocus={() => handleFocus('tags')}
                  onBlur={handleBlur}
                  className={`fixed-height-input ${errors.tags ? 'error' : ''}`}
                  placeholder="Enter tags separated by commas"
                  maxLength={255}
                />
                <div className="input-icon">
                  <i className="fas fa-tags"></i>
                </div>
              </div>
              {errors.tags && <span className="error-text">{errors.tags}</span>}
              <div className="form-help">
                <i className="fas fa-info-circle"></i>
                Separate multiple tags with commas (e.g., technology, programming, web)
              </div>
            </div>
            
            <div className="form-group">
              <label>
                Blog Image <span className="required">*</span>
              </label>
              <div className={`image-upload-container ${errors.blog_image ? 'error' : ''}`}>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                  style={{ display: "none" }}
                  required
                />
                
                {imagePreview ? (
                  <div className="image-preview">
                    <img src={imagePreview} alt="Blog preview" />
                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={removeImage}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ) : (
                  <div className="image-upload-placeholder" onClick={triggerFileInput}>
                    <div className="upload-icon">
                      <i className="fas fa-cloud-upload-alt"></i>
                    </div>
                    <div className="upload-text">
                      <p>Click to upload blog image</p>
                      <span>JPG, PNG, GIF up to 5MB</span>
                    </div>
                  </div>
                )}
              </div>
              {errors.blog_image && <span className="error-text">{errors.blog_image}</span>}
            </div>
            
            {errors.general && <div className="error-message">{errors.general}</div>}
            
            <div className="form-actions">
              <button
                type="submit"
                disabled={isSubmitting}
                className="submit-button"
              >
                {isSubmitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Creating Blog...
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane"></i>
                    Publish Blog
                  </>
                )}
              </button>
              
              <button
                type="button"
                className="cancel-button"
                onClick={() => navigate("/")}
              >
                <i className="fas fa-times"></i>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {/* Message Popup */}
      <MessagePopup 
        show={popup.show}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={hidePopup}
        autoClose={popup.autoClose}
      />
    </div>
  );
};

export default CreateBlog;