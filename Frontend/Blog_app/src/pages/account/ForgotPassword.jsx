import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './css/ForgotPassword.css';
import MessagePopup from '../../components/MessagePopup';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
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
  
  const handleChange = (e) => {
    setEmail(e.target.value);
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
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setError('Please enter your email address');
      return;
    }
    
    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/account/forgot-password/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setSubmitted(true);
        showPopup('success', 'Email Sent', 
          'Password reset instructions have been sent to your email address. You will be redirected to the login page in 5 seconds.', 
          true, 
          '/login'); // Redirect to login page
        
        // Set timeout for automatic redirect after 5 seconds
        const timeoutId = setTimeout(() => {
          navigate('/login');
        }, 5000);
        setRedirectTimeout(timeoutId);
      } else {
        const errorMessage = data.message || 'Failed to send password reset email';
        setError(errorMessage);
        showPopup('error', 'Error', errorMessage);
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      const errorMessage = 'An error occurred. Please try again later.';
      setError(errorMessage);
      showPopup('error', 'Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="forgot-password-page">
      <div className="forgot-password-container">
        <div className="forgot-password-form-container">
          <div className="forgot-password-header">
            <h1>Forgot Password</h1>
            <p>Enter your email address and we'll send you instructions to reset your password</p>
          </div>
          
          {submitted ? (
            <div className="success-message">
              <div className="success-icon">
                <i className="fas fa-check-circle"></i>
              </div>
              <h2>Email Sent!</h2>
              <p>We've sent password reset instructions to your email address.</p>
              <p>Please check your inbox and follow the instructions to reset your password.</p>
              <div className="back-to-login">
                <Link to="/login" className="back-link">
                  <i className="fas fa-arrow-left"></i>
                  Back to Login
                </Link>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  {error}
                </div>
              )}
              
              <form className="forgot-password-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <div className="input-container">
                    <i className="fas fa-envelope"></i>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={handleChange}
                      placeholder="Enter your email address"
                      required
                    />
                  </div>
                </div>
                
                <button type="submit" className="submit-button" disabled={loading}>
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Sending...
                    </>
                  ) : (
                    "Send Reset Instructions"
                  )}
                </button>
              </form>
              
              <div className="back-to-login">
                <Link to="/login" className="back-link">
                  <i className="fas fa-arrow-left"></i>
                  Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
        
        <div className="forgot-password-image-container">
          <div className="forgot-password-image-overlay"></div>
          <div className="forgot-password-image-content">
            <h2>Reset Your Password</h2>
            <p>Don't worry! It happens to the best of us. Just enter your email and we'll help you reset your password.</p>
            <div className="password-tips">
              <div className="tip">
                <i className="fas fa-lightbulb"></i>
                <div className="tip-content">
                  <h3>Password Tips</h3>
                  <ul>
                    <li>Use a combination of letters, numbers, and symbols</li>
                    <li>Make it at least 8 characters long</li>
                    <li>Avoid using personal information</li>
                    <li>Use different passwords for different accounts</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Animated background elements */}
      <div className="animated-bg">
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

export default ForgotPassword;