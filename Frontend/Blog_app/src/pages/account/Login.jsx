import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./css/Login.css";
import MessagePopup from "../../components/MessagePopup";

const Login = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  
  // State for MessagePopup with redirectPath
  const [popup, setPopup] = useState({
    show: false,
    type: '',
    title: '',
    message: '',
    autoClose: false,
    redirectPath: undefined
  });
  
  // State for redirect timeout
  const [redirectTimeout, setRedirectTimeout] = useState(null);
  
  // Animation state
  const [isMounted, setIsMounted] = useState(false);
  
  // Ref for bubbles container
  const bubblesContainerRef = useRef(null);
  
  // Initialize animations on component mount
  useEffect(() => {
    setIsMounted(true);
    
    // Add animation classes to elements
    const timer = setTimeout(() => {
      const formContainer = document.querySelector('.login-form-container');
      const imageContainer = document.querySelector('.login-image-container');
      
      if (formContainer) formContainer.classList.add('animate-in');
      if (imageContainer) imageContainer.classList.add('animate-in');
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Create floating bubbles
  useEffect(() => {
    if (!bubblesContainerRef.current) return;
    
    const container = bubblesContainerRef.current;
    const bubbleCount = 15;
    
    // Clear existing bubbles
    container.innerHTML = '';
    
    // Create bubbles
    for (let i = 0; i < bubbleCount; i++) {
      const bubble = document.createElement('div');
      bubble.classList.add('bubble');
      
      // Random size between 10px and 60px
      const size = Math.random() * 50 + 10;
      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      
      // Random position
      bubble.style.left = `${Math.random() * 100}%`;
      bubble.style.top = `${Math.random() * 100}%`;
      
      // Random opacity
      bubble.style.opacity = Math.random() * 0.4 + 0.1; // Between 0.1 and 0.5
      
      // Random animation duration between 15s and 30s
      const duration = Math.random() * 15 + 15;
      bubble.style.animationDuration = `${duration}s`;
      
      // Random animation delay
      const delay = Math.random() * 5;
      bubble.style.animationDelay = `${delay}s`;
      
      // Random movement direction
      const directionX = Math.random() > 0.5 ? 1 : -1;
      const directionY = Math.random() > 0.5 ? 1 : -1;
      
      // Set custom properties for movement
      bubble.style.setProperty('--direction-x', directionX);
      bubble.style.setProperty('--direction-y', directionY);
      
      // Random movement distance
      const distanceX = Math.random() * 100 + 50;
      const distanceY = Math.random() * 100 + 50;
      bubble.style.setProperty('--distance-x', `${distanceX}px`);
      bubble.style.setProperty('--distance-y', `${distanceY}px`);
      
      container.appendChild(bubble);
    }
  }, []);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  
  // Toggle password visibility function
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  
  // Show popup function with redirectPath
  const showPopup = (type, title, message, autoClose = false, redirectPath = undefined) => {
    setPopup({
      show: true,
      type,
      title,
      message,
      autoClose,
      redirectPath
    });
  };
  
  // Hide popup function
  const hidePopup = () => {
    setPopup(prev => ({ ...prev, show: false }));
  };
  
  // Handle manual close (when user clicks the X button)
  const handleManualClose = () => {
    // Clear any pending redirect timeout
    if (redirectTimeout) {
      clearTimeout(redirectTimeout);
      setRedirectTimeout(null);
    }
    
    // If there's a redirect path, navigate immediately
    if (popup.redirectPath) {
      navigate(popup.redirectPath);
    }
    
    // Hide the popup
    hidePopup();
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    
    try {
      const response = await fetch("http://127.0.0.1:8000/api/account/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      console.log("Login response:", data); // Debug log
      
      if (response.ok) {
        // Login successful
        setSuccess("Login successful! Redirecting...");
        
        // Store tokens in localStorage
        if (data.data && data.data.token) {
          localStorage.setItem("accessToken", data.data.token.access);
          localStorage.setItem("refreshToken", data.data.token.refresh);
          
          // Store user info if available
          const userData = data.data.user || data.data;
          if (userData) {
            localStorage.setItem("user", JSON.stringify(userData));
            console.log("User data stored:", userData); // Debug log
          }
        }
        
        // Show success popup with redirect path
        showPopup('success', 'Login Successful', 
          'You have been successfully logged in. You will be redirected to the homepage in 5 seconds.', 
          true, 
          '/' // Redirect to home page
        );
        
        // Set timeout for automatic redirect after 5 seconds
        const timeoutId = setTimeout(() => {
          navigate('/');
        }, 5000);
        setRedirectTimeout(timeoutId);
      } else {
        // Login failed
        let errorMessage = "Login failed. Please check your credentials and try again.";
        
        if (data.message) {
          errorMessage = data.message;
        } else if (data.data && Object.keys(data.data).length > 0) {
          // Handle validation errors
          errorMessage = Object.values(data.data).flat().join(" ");
        }
        
        setError(errorMessage);
        
        // Show error popup without redirect
        showPopup('error', 'Login Failed', errorMessage);
      }
    } catch (err) {
      console.error("Login error:", err);
      const errorMessage = "An error occurred during login. Please try again later.";
      setError(errorMessage);
      
      // Show error popup without redirect
      showPopup('error', 'Connection Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className={`login-page ${isMounted ? 'mounted' : ''}`}>
      <div className="login-container">
        <div className="login-form-container">
          <div className="login-header">
            <h1>Welcome Back</h1>
            <p>Sign in to your account to continue</p>
          </div>
          
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <div className="input-container">
                <i className="fas fa-user"></i>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter your username"
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-container">
                <i className="fas fa-lock"></i>
                <input
                  type={showPassword ? "text" : "password"} 
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle"
                  onClick={togglePasswordVisibility}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </div>
            
            <div className="form-options">
              <div className="remember-me">
                <input type="checkbox" id="remember" />
                <label htmlFor="remember">Remember me</label>
              </div>
              <Link to="/forgot-password" className="forgot-password">
                Forgot Password?
              </Link>
            </div>
            
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
          
          <div className="login-divider">
            <span>OR</span>
          </div>
          
          <div className="social-login">
            <button className="social-button google">
              <i className="fab fa-google"></i>
              Sign in with Google
            </button>
            <button className="social-button github">
              <i className="fab fa-github"></i>
              Sign in with GitHub
            </button>
          </div>
          
          <div className="signup-link">
            <p>Don't have an account? <Link to="/register">Sign Up</Link></p>
          </div>
        </div>
        
        <div className="login-image-container">
          <div className="login-image-overlay"></div>
          <div className="login-image-content">
            <h2>Join Our Blog Community</h2>
            <p>Share your thoughts, connect with others, and discover amazing content.</p>
            <div className="login-features">
              <div className="feature">
                <i className="fas fa-pen-fancy"></i>
                <span>Create and share blogs</span>
              </div>
              <div className="feature">
                <i className="fas fa-comments"></i>
                <span>Engage with the community</span>
              </div>
              <div className="feature">
                <i className="fas fa-users"></i>
                <span>Connect with authors</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Animated background elements */}
      <div className="animated-bg">
        {/* Floating bubbles container */}
        <div className="bubbles-container" ref={bubblesContainerRef}></div>
        
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
      </div>
      
      {/* Message Popup Component with redirectPath and onManualClose */}
      <MessagePopup 
        show={popup.show}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={hidePopup}
        autoClose={popup.autoClose}
        redirectPath={popup.redirectPath}
        onManualClose={handleManualClose}
      />
    </div>
  );
};

export default Login;