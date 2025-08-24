// src/pages/Register.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import "./css/Register.css";
import MessagePopup from "../../components/MessagePopup";

const Register = () => {
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    username: '',
    email: '',
    password: '',
    password2: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(null);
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
  
  const navigate = useNavigate();
  
  useEffect(() => {
    // Add animation on component mount
    const leftPanel = document.querySelector('.left-panel');
    const rightPanel = document.querySelector('.right-panel');
    
    if (leftPanel && rightPanel) {
      setTimeout(() => {
        leftPanel.classList.add('animate-in');
        rightPanel.classList.add('animate-in');
      }, 100);
    }
  }, []);
  
  const resetForm = () => {
    setFormData({
      firstname: '',
      lastname: '',
      username: '',
      email: '',
      password: '',
      password2: ''
    });
    setErrors({});
  };
  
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
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleFocus = (field) => {
    setIsFocused(field);
  };
  
  const handleBlur = () => {
    setIsFocused(null);
  };
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstname.trim()) {
      newErrors.firstname = 'First name is required';
    }
    
    if (!formData.lastname.trim()) {
      newErrors.lastname = 'Last name is required';
    }
    
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      // Password validation to match Django requirements
      const pattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&+=!]).{8,}$/;
      if (!pattern.test(formData.password)) {
        newErrors.password = 'Password must contain at least one uppercase letter, one lowercase letter, one digit, one special character, and be at least 8 characters long.';
      }
    }
    
    if (formData.password !== formData.password2) {
      newErrors.password2 = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/account/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstname: formData.firstname,
          lastname: formData.lastname,
          username: formData.username,
          email: formData.email,
          password: formData.password,
          password2: formData.password2
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Registration successful
        resetForm();
        showPopup(
          'success', 
          'Registration Successful!', 
          'Your account has been created successfully. You will be redirected to the login page in 5 seconds.', 
          true, 
          '/login' // Redirect to login page
        );
        
        // Set timeout for automatic redirect after 5 seconds
        const timeoutId = setTimeout(() => {
          navigate('/login');
        }, 5000);
        setRedirectTimeout(timeoutId);
      } else {
        // Handle API errors
        const apiErrors = {};
        
        // Handle errors from Django serializer
        if (data.firstname) apiErrors.firstname = data.firstname[0];
        if (data.lastname) apiErrors.lastname = data.lastname[0];
        if (data.username) apiErrors.username = data.username[0];
        if (data.email) apiErrors.email = data.email[0];
        if (data.password) apiErrors.password = data.password[0];
        if (data.password2) apiErrors.password2 = data.password2[0];
        if (data.non_field_errors) apiErrors.general = data.non_field_errors[0];
        
        setErrors(apiErrors);
        
        // Show error popup for general errors
        if (apiErrors.general) {
          showPopup('error', 'Registration Failed', apiErrors.general);
        }
      }
    } catch (error) {
      showPopup('error', 'Network Error', 'Network error. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  
  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };
  
  return (
    <div className="register-container">
      <div className="left-panel">
        <div className="branding">
          <div className="logo">
            <span className="logo-icon">✍️</span>
            <h1>BlogHub</h1>
          </div>
          <p>Share your stories with the world</p>
        </div>
        
        <div className="features">
          <div className="feature">
            <div className="feature-icon">📝</div>
            <div className="feature-text">
              <h3>Create Content</h3>
              <p>Publish your thoughts and ideas</p>
            </div>
          </div>
          
          <div className="feature">
            <div className="feature-icon">👥</div>
            <div className="feature-text">
              <h3>Join Community</h3>
              <p>Connect with fellow writers</p>
            </div>
          </div>
          
          <div className="feature">
            <div className="feature-icon">🌍</div>
            <div className="feature-text">
              <h3>Reach Audience</h3>
              <p>Share your voice globally</p>
            </div>
          </div>
        </div>
        
        <div className="testimonial">
          <div className="quote">"BlogHub transformed my writing journey. The community and tools are incredible!"</div>
          <div className="author">- Sarah Johnson, Blogger</div>
        </div>
      </div>
      
      <div className="right-panel">
        <div className="register-card">
          <div className="register-header">
            <h2>Create Account</h2>
            <p>Join our community of writers today</p>
          </div>
          
          {errors.general && <div className="error-message">{errors.general}</div>}
          
          <form onSubmit={handleSubmit} className="register-form">
            <div className="name-row">
              <div className={`form-group half-width ${isFocused === 'firstname' ? 'focused' : ''}`}>
                <label htmlFor="firstname">First Name</label>
                <input
                  type="text"
                  id="firstname"
                  name="firstname"
                  value={formData.firstname}
                  onChange={handleChange}
                  onFocus={() => handleFocus('firstname')}
                  onBlur={handleBlur}
                  className={errors.firstname ? 'error' : ''}
                  placeholder="Enter your first name"
                  required
                />
                {errors.firstname && <span className="error-text">{errors.firstname}</span>}
              </div>
              
              <div className={`form-group half-width ${isFocused === 'lastname' ? 'focused' : ''}`}>
                <label htmlFor="lastname">Last Name</label>
                <input
                  type="text"
                  id="lastname"
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleChange}
                  onFocus={() => handleFocus('lastname')}
                  onBlur={handleBlur}
                  className={errors.lastname ? 'error' : ''}
                  placeholder="Enter your last name"
                  required
                />
                {errors.lastname && <span className="error-text">{errors.lastname}</span>}
              </div>
            </div>
            
            <div className={`form-group ${isFocused === 'username' ? 'focused' : ''}`}>
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                onFocus={() => handleFocus('username')}
                onBlur={handleBlur}
                className={errors.username ? 'error' : ''}
                placeholder="Choose a username"
                required
              />
              {errors.username && <span className="error-text">{errors.username}</span>}
            </div>
            
            <div className={`form-group ${isFocused === 'email' ? 'focused' : ''}`}>
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onFocus={() => handleFocus('email')}
                onBlur={handleBlur}
                className={errors.email ? 'error' : ''}
                placeholder="Enter your email address"
                required
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>
            
            <div className={`form-group ${isFocused === 'password' ? 'focused' : ''}`}>
              <label htmlFor="password">Password</label>
              <div className="password-input-container">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => handleFocus('password')}
                  onBlur={handleBlur}
                  className={errors.password ? 'error' : ''}
                  placeholder="Create a password"
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle"
                  onClick={togglePasswordVisibility}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
              <div className="password-hint">
                Password must contain at least one uppercase letter, one lowercase letter, one digit, one special character, and be at least 8 characters long.
              </div>
            </div>
            
            <div className={`form-group ${isFocused === 'password2' ? 'focused' : ''}`}>
              <label htmlFor="password2">Confirm Password</label>
              <div className="password-input-container">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="password2"
                  name="password2"
                  value={formData.password2}
                  onChange={handleChange}
                  onFocus={() => handleFocus('password2')}
                  onBlur={handleBlur}
                  className={errors.password2 ? 'error' : ''}
                  placeholder="Confirm your password"
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle"
                  onClick={toggleConfirmPasswordVisibility}
                >
                  {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              {errors.password2 && <span className="error-text">{errors.password2}</span>}
            </div>
            
            <div className="form-actions">
              <button type="submit" disabled={isLoading} className="register-button">
                {isLoading ? (
                  <span className="button-content">
                    <span className="spinner"></span>
                    Creating Account...
                  </span>
                ) : 'Register'}
              </button>
            </div>
          </form>
          
          <div className="login-link">
            Already have an account? <a href="/login">Sign in</a>
          </div>
          
          <div className="footer-linkss">
            <a href="/term-of-service">Terms of Service</a> <a href="/privacy-policy">Privacy Policy</a>
          </div>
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
        redirectPath={popup.redirectPath}
        onManualClose={handleManualClose}
      />
    </div>
  );
};

export default Register;