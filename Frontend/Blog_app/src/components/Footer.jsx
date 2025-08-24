import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './css/Footer.css';
import MessagePopup from "./MessagePopup";

function Footer() {
  // Get current year for copyright
  const currentYear = new Date().getFullYear();
  
  // State for newsletter subscription
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [apiError, setApiError] = useState("");
  
  // State for MessagePopup
  const [popup, setPopup] = useState({
    show: false,
    type: '',
    title: '',
    message: '',
    autoClose: false,
    redirectPath: undefined
  });
  
  // Navigation links data
  const quickLinks = [
    { title: 'Home', path: '/' },
    { title: 'Blog', path: '/blog' },
    { title: 'About', path: '/about' },
    { title: 'Contact', path: '/contact' },
  ];
  
  const categories = [
    { title: 'Web Development', path: '/blog?category=Web Development' },
    { title: 'JavaScript', path: '/blog?category=JavaScript' },
    { title: 'CSS', path: '/blog?category=CSS' },
    { title: 'Design', path: '/blog?category=Design' },
  ];
  
  const legalLinks = [
    { title: 'Privacy Policy', path: '/privacy-policy' },
    { title: 'Terms of Service', path: '/terms-of-service' },
    { title: 'Cookie Policy', path: '/cookie-policy' },
  ];
  
  const socialLinks = [
    { name: 'Facebook', icon: 'fab fa-facebook-f', url: 'https://facebook.com' },
    { name: 'Twitter', icon: 'fab fa-twitter', url: 'https://twitter.com' },
    { name: 'Instagram', icon: 'fab fa-instagram', url: 'https://instagram.com' },
    { name: 'LinkedIn', icon: 'fab fa-linkedin-in', url: 'https://linkedin.com' },
    { name: 'YouTube', icon: 'fab fa-youtube', url: 'https://youtube.com' },
  ];
  
  // Check if user is logged in on component mount
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = localStorage.getItem("accessToken");
      const userData = localStorage.getItem("user");
      
      if (token && userData) {
        try {
          const user = JSON.parse(userData);
          setIsLoggedIn(true);
          // Trim and normalize the email
          setUserEmail(user.email ? user.email.trim().toLowerCase() : "");
        } catch (e) {
          console.error("Error parsing user data:", e);
          setIsLoggedIn(false);
          setUserEmail("");
        }
      } else {
        setIsLoggedIn(false);
        setUserEmail("");
      }
    };
    
    checkAuthStatus();
    
    // Add event listener for storage changes to update auth status across tabs
    window.addEventListener('storage', checkAuthStatus);
    
    return () => {
      window.removeEventListener('storage', checkAuthStatus);
    };
  }, []);
  
  // Show popup function
  const showPopup = (type, title, message, autoClose = false) => {
    setPopup({
      show: true,
      type,
      title,
      message,
      autoClose,
      redirectPath: undefined
    });
  };
  
  // Hide popup function
  const hidePopup = () => {
    setPopup(prev => ({ ...prev, show: false }));
  };
  
  // Handle newsletter subscription
  const handleSubscribe = async (e) => {
    e.preventDefault();
    
    // Reset error states
    setEmailError("");
    setApiError("");
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showPopup('error', 'Invalid Email', 'Please enter a valid email address');
      return;
    }
    
    // Check if user is logged in
    if (!isLoggedIn) {
      showPopup('error', 'Login Required', 'Please log in to subscribe to our newsletter');
      return;
    }
    
    // Normalize the entered email
    const normalizedEmail = email.trim().toLowerCase();
    
    // Check if the user has an email in their account
    if (!userEmail) {
      showPopup('error', 'Missing Email', 'Your account does not have an email address. Please update your profile.');
      return;
    }
    
    // Debug logs (remove in production)
    console.log("User email from localStorage:", userEmail);
    console.log("Entered email (normalized):", normalizedEmail);
    
    // Check if the entered email matches the logged-in user's email
    if (normalizedEmail !== userEmail) {
      showPopup('error', 'Email Mismatch', 'Provided email does not match your account email. Please enter your account email.');
      return;
    }
    
    // Proceed with API subscription
    setIsSubscribing(true);
    
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        showPopup('error', 'Authentication Error', 'Authentication token not found. Please log in again.');
        setIsSubscribing(false);
        return;
      }
      
      console.log("Sending request to API...");
      const response = await fetch("http://127.0.0.1:8000/api/account/newsletter/subscribe/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ email: userEmail  })
      });
      
      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Response data:", data);
      
      if (response.ok) {
        // Show success message and reset form
        setSubscribed(true);
        setEmail("");
        
        // Show success popup
        showPopup('success', 'Subscription Successful', 'Thank you for subscribing! Check your email to confirm your subscription.');
        
        // Hide success message after 5 seconds
        setTimeout(() => {
          setSubscribed(false);
          hidePopup();
        }, 5000);
      } else {
        // Handle API error
        if (data.message) {
          showPopup('error', 'Subscription Failed', data.message);
        } else if (data.errors) {
          // Handle validation errors
          const errorMessages = Object.values(data.errors).flat().join(' ');
          showPopup('error', 'Validation Error', errorMessages);
        } else {
          showPopup('error', 'Subscription Failed', 'Subscription failed. Please try again.');
        }
      }
    } catch (err) {
      console.error("Error subscribing to newsletter:", err);
      showPopup('error', 'Network Error', 'Network error. Please check your connection and try again.');
    } finally {
      setIsSubscribing(false);
    }
  };
  
  return (
    <footer className="footer">
      {/* Newsletter Subscription Section */}
      <div className="newsletter-section">
        <div className="container">
          <div className="newsletter-content">
            <div className="newsletter-icon">
              <i className="fas fa-envelope-open-text"></i>
            </div>
            <h2>Subscribe to Our Newsletter</h2>
            <p>Get the latest posts delivered right to your inbox. No spam, unsubscribe anytime.</p>
            
            {/* Show success message or subscription form */}
            {subscribed ? (
              <div className="success-message">
                <i className="fas fa-check-circle"></i>
                <p style={{ color:"white" }}>Thank you for subscribing! Check your email to confirm your subscription.</p>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <div className="form-group">
                  <input
                    type="email"
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={emailError ? "error" : ""}
                    disabled={isSubscribing}
                  />
                </div>
                <button 
                  type="submit" 
                  className="subscribe-btn"
                  disabled={isSubscribing}
                >
                  {isSubscribing ? (
                    <>
                      <span>Subscribing...</span>
                      <i className="fas fa-spinner fa-spin"></i>
                    </>
                  ) : (
                    <>
                      <span>Subscribe</span>
                      <i className="fas fa-paper-plane"></i>
                    </>
                  )}
                </button>
              </form>
            )}
            
            {/* Newsletter benefits */}
            <div className="newsletter-benefits">
              <div className="benefit-item">
                <i className="fas fa-check"></i>
                <span>Weekly digest of our latest content</span>
              </div>
              <div className="benefit-item">
                <i className="fas fa-check"></i>
                <span>Exclusive articles and resources</span>
              </div>
              <div className="benefit-item">
                <i className="fas fa-check"></i>
                <span>No spam, unsubscribe anytime</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Footer Content with Background Image */}
      <div className="footer-main">
        <div className="footer-background"></div> {/* Background Image Container */}
        <div className="container">
          <div className="footer-grid">
            {/* About Section */}
            <div className="footer-column">
              <div className="footer-logo">
                <span className="brand-icon">✍</span>
                <span className="brand-text">My Blog</span>
              </div>
              <p className="footer-about">
                A platform for sharing knowledge, insights, and stories about web development, programming, and technology. Join our community of learners and experts.
              </p>
              <div className="social-links">
                {socialLinks.map((social, index) => (
                  <a 
                    key={index} 
                    href={social.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="social-link"
                    aria-label={social.name}
                  >
                    <i className={social.icon}></i>
                  </a>
                ))}
              </div>
            </div>
            
            {/* Quick Links Section */}
            <div className="footer-column">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <Link to={link.path}>{link.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Categories Section */}
            <div className="footer-column">
              <h4 className="footer-heading">Categories</h4>
              <ul className="footer-links">
                {categories.map((category, index) => (
                  <li key={index}>
                    <Link to={category.path}>{category.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Contact Section */}
            <div className="footer-column">
              <h4 className="footer-heading">Contact Us</h4>
              <ul className="contact-info">
                <li>
                  <i className="fas fa-map-marker-alt"></i>
                  <span>123 Blog Street, Web City, Internet 10001</span>
                </li>
                <li>
                  <i className="fas fa-phone-alt"></i>
                  <span>+1 (555) 123-4567</span>
                </li>
                <li>
                  <i className="fas fa-envelope"></i>
                  <span>contact@myblog.com</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer Bottom */}
      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-content">
            <div className="copyright">
              <p>&copy; {currentYear} My Blog. All rights reserved.</p>
            </div>
            <div className="footer-bottom-links">
              {legalLinks.map((link, index) => (
                <Link key={index} to={link.path}>{link.title}</Link>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Message Popup Component */}
      <MessagePopup 
        show={popup.show}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={hidePopup}
        autoClose={popup.autoClose}
      />
    </footer>
  );
}

export default Footer;