import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { useLocation } from 'react-router-dom';
import './css/Navbar.css';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from "react-router-dom";

function AppNavbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showWarning, setShowWarning] = useState(false);
  const navbarRef = useRef(null);
  const activityCheckInterval = useRef(null);
  const lastActivityTime = useRef(Date.now());
  
  // Check if user is logged in
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = localStorage.getItem("accessToken");
      const userData = localStorage.getItem("user");
      
      if (token && userData) {
        setIsLoggedIn(true);
        setUser(JSON.parse(userData));
      } else {
        setIsLoggedIn(false);
        setUser(null);
      }
    };
    
    checkAuthStatus();
    window.addEventListener('storage', checkAuthStatus);
    
    return () => {
      window.removeEventListener('storage', checkAuthStatus);
    };
  }, [location]);
  
  // Inactivity tracking
  useEffect(() => {
    if (!isLoggedIn) return;

    const updateLastActivity = () => {
      lastActivityTime.current = Date.now();
      localStorage.setItem('lastActivity', lastActivityTime.current.toString());
      setShowWarning(false);
    };

    const activityEvents = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll', 'click'];
    activityEvents.forEach(event => {
      window.addEventListener(event, updateLastActivity);
    });

    // Initialize last activity time
    updateLastActivity();

    // Check inactivity every minute
    activityCheckInterval.current = setInterval(() => {
      const lastActivity = parseInt(localStorage.getItem('lastActivity') || '0');
      const inactiveTime = Date.now() - lastActivity;
      
      if (inactiveTime >= 25 * 60 * 1000 && !showWarning) { // 25 minutes
        setShowWarning(true);
      }
      
      if (inactiveTime >= 30 * 60 * 1000) { // 30 minutes
        handleLogout();
      }
    }, 60000); // Check every minute

    return () => {
      clearInterval(activityCheckInterval.current);
      activityEvents.forEach(event => {
        window.removeEventListener(event, updateLastActivity);
      });
    };
  }, [isLoggedIn, showWarning]);
  
  // Add scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Close navbar when link is clicked
  const handleLinkClick = () => {
    setExpanded(false);
  };
  
  // Enhanced logout function
  const handleLogout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("lastActivity");
    setIsLoggedIn(false);
    setUser(null);
    setExpanded(false);
    setShowWarning(false);
    window.location.href = "/login";
  }, []);
  
  // Handle mouse enter for nav items
  const handleMouseEnter = (item) => {
    setHoveredItem(item);
  };
  
  // Handle mouse leave for nav items
  const handleMouseLeave = () => {
    setHoveredItem(null);
  };
  
  // Debug function to check auth status
  const debugAuthStatus = () => {
    console.log('isLoggedIn:', isLoggedIn);
    console.log('user:', user);
    console.log('token:', localStorage.getItem("accessToken"));
    console.log('Last activity:', localStorage.getItem('lastActivity'));
  };
  
  return (
    <>
      {/* Inactivity Warning Modal */}
      {showWarning && (
        <div className="inactivity-warning">
          <div className="warning-content">
            <div className="warning-icon">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <h3>Session Timeout Warning</h3>
            <p>You'll be logged out in 5 minutes due to inactivity</p>
            <div className="warning-actions">
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  lastActivityTime.current = Date.now();
                  localStorage.setItem('lastActivity', lastActivityTime.current.toString());
                  setShowWarning(false);
                }}
              >
                Stay Logged In
              </button>
              <button 
                className="btn btn-outline-secondary" 
                onClick={handleLogout}
              >
                Logout Now
              </button>
            </div>
          </div>
        </div>
      )}
      
      <Navbar 
        ref={navbarRef}
        expand="lg" 
        className={`custom-navbar ${scrolled ? 'scrolled' : ''} ${expanded ? 'expanded' : ''}`} 
        sticky="top"
        expanded={expanded}
        onToggle={(isExpanded) => setExpanded(isExpanded)}
      >
        <Container>
          {/* Enhanced Brand Logo */}
          <Navbar.Brand href="/" className="brand-logo">
            <div className="brand-icon-container">
              <span className="brand-icon">✍</span>
              <span className="brand-icon-glow"></span>
            </div>
            <span className="brand-text">ZindagiBytes</span>
          </Navbar.Brand>
          
          {/* Enhanced Mobile Toggle */}
          <Navbar.Toggle 
            aria-controls="basic-navbar-nav" 
            className="custom-toggle"
          >
            <span className="toggle-icon">
              <span className="toggle-line"></span>
              <span className="toggle-line"></span>
              <span className="toggle-line"></span>
            </span>
          </Navbar.Toggle>
          
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto align-items-center">
              {/* Enhanced Animated Nav Links */}
              <Nav.Link 
                href="/" 
                className={`nav-link ${location.pathname === "/" ? "active" : ""} ${hoveredItem === 'home' ? 'hovered' : ''}`}
                onClick={handleLinkClick}
                onMouseEnter={() => handleMouseEnter('home')}
                onMouseLeave={handleMouseLeave}
              >
                <span className="link-text">
                  <span className="link-letter">H</span>
                  <span className="link-letter">o</span>
                  <span className="link-letter">m</span>
                  <span className="link-letter">e</span>
                </span>
                <span className="link-underline"></span>
              </Nav.Link>
              
              <Nav.Link 
                href="/showallblogs" 
                className={`nav-link ${location.pathname === "/showallblogs" ? "active" : ""} ${hoveredItem === 'showallblogs' ? 'hovered' : ''}`}
                onClick={handleLinkClick}
                onMouseEnter={() => handleMouseEnter('showallblogs')}
                onMouseLeave={handleMouseLeave}
              >
                <span className="link-text">
                  <span className="link-letter">B</span>
                  <span className="link-letter">l</span>
                  <span className="link-letter">o</span>
                  <span className="link-letter">g</span>
                </span>
                <span className="link-underline"></span>
              </Nav.Link>
              
              <Nav.Link 
                href="/about" 
                className={`nav-link ${location.pathname === "/about" ? "active" : ""} ${hoveredItem === 'about' ? 'hovered' : ''}`}
                onClick={handleLinkClick}
                onMouseEnter={() => handleMouseEnter('about')}
                onMouseLeave={handleMouseLeave}
              >
                <span className="link-text">
                  <span className="link-letter">A</span>
                  <span className="link-letter">b</span>
                  <span className="link-letter">o</span>
                  <span className="link-letter">u</span>
                  <span className="link-letter">t</span>
                </span>
                <span className="link-underline"></span>
              </Nav.Link>
              
              <Nav.Link 
                href="/contact" 
                className={`nav-link ${location.pathname === "/contact" ? "active" : ""} ${hoveredItem === 'contact' ? 'hovered' : ''}`}
                onClick={handleLinkClick}
                onMouseEnter={() => handleMouseEnter('contact')}
                onMouseLeave={handleMouseLeave}
              >
                <span className="link-text">
                  <span className="link-letter">C</span>
                  <span className="link-letter">o</span>
                  <span className="link-letter">n</span>
                  <span className="link-letter">t</span>
                  <span className="link-letter">a</span>
                  <span className="link-letter">c</span>
                  <span className="link-letter">t</span>
                </span>
                <span className="link-underline"></span>
              </Nav.Link>
              
              {/* Enhanced Animated Dropdown */}
              <NavDropdown 
                title={<span className="dropdown-title">More</span>} 
                id="basic-nav-dropdown" 
                align="end"
                className={`custom-dropdown ${hoveredItem === 'more' ? 'hovered' : ''}`}
                onMouseEnter={() => handleMouseEnter('more')}
                onMouseLeave={handleMouseLeave}
              >
                <NavDropdown.Item 
                  as={Link} 
                  to="/term-of-service"
                  className="dropdown-item"
                  onClick={handleLinkClick}
                >
                  <span>Terms of Services</span>
                </NavDropdown.Item>
                
                <NavDropdown.Item 
                  as={Link} 
                  to="/privacy-policy" 
                  className="dropdown-item"
                  onClick={handleLinkClick}
                >
                  <span>Privacy Policy</span>
                </NavDropdown.Item>
              </NavDropdown>
              
              {/* Authentication Section */}
              {!isLoggedIn ? (
                <div className="auth-section">
                  <Nav.Link 
                    as={Link}
                    to="/login"
                    className={`nav-link ${location.pathname === "/login" ? "active" : ""} ${hoveredItem === 'login' ? 'hovered' : ''}`}
                    onClick={handleLinkClick}
                    onMouseEnter={() => handleMouseEnter('login')}
                    onMouseLeave={handleMouseLeave}
                  >
                    <span className="link-text">
                      <span className="link-letter">L</span>
                      <span className="link-letter">o</span>
                      <span className="link-letter">g</span>
                      <span className="link-letter">i</span>
                      <span className="link-letter">n</span>
                    </span>
                    <span className="link-underline"></span>
                  </Nav.Link>
                  
                  <Nav.Link 
                    as={Link}
                    to="/register"
                    className={`nav-link ${location.pathname === "/register" ? "active" : ""} ${hoveredItem === 'register' ? 'hovered' : ''}`}
                    onClick={handleLinkClick}
                    onMouseEnter={() => handleMouseEnter('register')}
                    onMouseLeave={handleMouseLeave}
                  >
                    <span className="link-text">
                      <span className="link-letter">R</span>
                      <span className="link-letter">e</span>
                      <span className="link-letter">g</span>
                      <span className="link-letter">i</span>
                      <span className="link-letter">s</span>
                      <span className="link-letter">t</span>
                      <span className="link-letter">e</span>
                      <span className="link-letter">r</span>
                    </span>
                    <span className="link-underline"></span>
                  </Nav.Link>
                </div>
              ) : (
                /* Show Profile dropdown if logged in */
                <NavDropdown 
                  title={
                    <div className="profile-dropdown-header">
                      <span className="profile-name">
                      <i className="fas fa-user-circle"></i>{" "}
                        {user?.username || 'User'}
                      </span>
                    </div>
                  } 
                  id="profile-dropdown" 
                  align="end"
                  className={`profile-dropdown ${hoveredItem === 'user-dropdown' ? 'hovered' : ''}`}
                  onMouseEnter={() => handleMouseEnter('user-dropdown')}
                  onMouseLeave={handleMouseLeave}
                >
                  <NavDropdown.Item 
                    as={Link} 
                    to="/profile" 
                    className="dropdown-item"
                    onClick={handleLinkClick}
                  >
                    <i className="fas fa-user-circle"></i>
                    <span>My Profile</span>
                  </NavDropdown.Item>
                  
                  <NavDropdown.Item 
                    as={Link} 
                    to="/create-blog" 
                    className="dropdown-item"
                    onClick={handleLinkClick}
                  >
                    <i className="fas fa-pen"></i>
                    <span>Write a Blog</span>
                  </NavDropdown.Item>
                  
                  <NavDropdown.Item 
                    as={Link} 
                    to="/profile/my-blogs" 
                    className="dropdown-item"
                    onClick={handleLinkClick}
                  >
                    <i className="fas fa-blog"></i>
                    <span>My Blogs</span>
                  </NavDropdown.Item>
                  
                  <NavDropdown.Divider />
                  
                  <NavDropdown.Item 
                    onClick={handleLogout}
                    className="dropdown-item logout-item"
                  >
                    <i className="fas fa-sign-out-alt"></i>
                    <span>Logout</span>
                  </NavDropdown.Item>
                </NavDropdown>
              )}
              
              {/* Debug button - remove in production */}
              <button onClick={debugAuthStatus} className="debug-btn">
                Debug Auth
              </button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  );
}

export default AppNavbar;