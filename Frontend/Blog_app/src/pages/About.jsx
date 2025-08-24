// src/pages/About.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './css/About.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

const About = () => {
  const [isVisible, setIsVisible] = useState({
    mission: false,
    features: false,
    team: false,
    stats: false,
    cta: false
  });

  const [stats, setStats] = useState({
    writers: 0,
    articles: 0,
    readers: 0,
    countries: 0
  });

  const missionRef = useRef(null);
  const featuresRef = useRef(null);
  const teamRef = useRef(null);
  const statsRef = useRef(null);
  const ctaRef = useRef(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    // Add animation classes after component mounts
    const timer = setTimeout(() => {
      const elements = document.querySelectorAll('.animate-on-mount');
      elements.forEach((el, index) => {
        setTimeout(() => {
          el.classList.add('animated');
        }, index * 100);
      });
    }, 100);

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          setIsVisible(prev => ({ ...prev, [sectionId]: true }));

          // Trigger stats animation when stats section is visible
          if (sectionId === 'stats') {
            animateStats();
          }

          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    if (missionRef.current) observer.observe(missionRef.current);
    if (featuresRef.current) observer.observe(featuresRef.current);
    if (teamRef.current) observer.observe(teamRef.current);
    if (statsRef.current) observer.observe(statsRef.current);
    if (ctaRef.current) observer.observe(ctaRef.current);

    return () => {
      clearTimeout(timer);
      if (missionRef.current) observer.unobserve(missionRef.current);
      if (featuresRef.current) observer.unobserve(featuresRef.current);
      if (teamRef.current) observer.unobserve(teamRef.current);
      if (statsRef.current) observer.unobserve(statsRef.current);
      if (ctaRef.current) observer.unobserve(ctaRef.current);
    };
  }, []);

  const animateStats = () => {
    const targets = {
      writers: 10000,
      articles: 50000,
      readers: 2000000,
      countries: 150
    };

    const duration = 2000; // Animation duration in ms
    const steps = 60; // Number of steps in animation
    const interval = duration / steps;

    let step = 0;

    const counter = setInterval(() => {
      step++;
      const progress = step / steps;

      setStats({
        writers: Math.floor(targets.writers * progress),
        articles: Math.floor(targets.articles * progress),
        readers: Math.floor(targets.readers * progress),
        countries: Math.floor(targets.countries * progress)
      });

      if (step >= steps) {
        clearInterval(counter);
        setStats(targets);
      }
    }, interval);
  };

  return (
    <div className={`about-page ${isMounted ? 'mounted' : ''}`}>
      {/* Header Section */}
      <div className="about-header animate-on-mount">
        <Container>
          <Row>
            <Col className="text-center">
              <h1 className="about-title">About Our Blogging Platform</h1>
              <p className="about-subtitle">Empowering writers to share their stories with the world</p>
              <div className="about-divider"></div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Main Content */}
      <Container className="about-content">
        <Row>
          <Col lg={12} className="mx-auto">
            {/* Mission Section */}
            <Row className="mb-5">
              <Col>
                <Card id="mission" ref={missionRef} className={`about-card mission-card animate-on-mount ${isVisible.mission ? 'animated' : ''}`}>
                  <Card.Body>
                    <h2 className="card-title">Our Mission</h2>
                    <p className="card-text">
                      We created My Blog to provide a simple, powerful platform for writers of all levels to share their thoughts,
                      experiences, and expertise with a global audience. Our mission is to remove technical barriers and let
                      creativity flow freely.
                    </p>
                    <p className="card-text">
                      Whether you're a professional writer, hobbyist blogger, or business sharing insights, our platform offers
                      the tools you need to create, publish, and grow your audience.
                    </p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Features Section */}
            <Row className="mb-5">
              <Col>
                <Card id="features" ref={featuresRef} className={`about-card features-card animate-on-mount ${isVisible.features ? 'animated' : ''}`}>
                  <Card.Body>
                    <h2 className="card-title">What We Offer</h2>
                    <Row className="features-grid">
                      <Col md={6} lg={3} className="mb-4">
                        <div className="feature-item">
                          <div className="feature-icon" style={{ marginRight: "90px" }}>
                            <i className="fas fa-pen-fancy"></i>
                          </div>
                          <h3>Easy Publishing</h3>
                          <p>Our intuitive editor makes writing and formatting your posts effortless.</p>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="feature-item">
                          <div className="feature-icon" style={{ marginRight: "90px" }}>
                            <i className="fas fa-users"></i>
                          </div>
                          <h3>Community Engagement</h3>
                          <p>Connect with readers and fellow writers through comments and shares.</p>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="feature-item">
                          <div className="feature-icon" style={{ marginRight: "90px" }}>
                            <i className="fas fa-chart-line" ></i>
                          </div>
                          <h3>Performance Analytics</h3>
                          <p>Track your blog's performance with detailed analytics.</p>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="feature-item">
                          <div className="feature-icon" style={{ marginRight: "90px" }}>
                            <i className="fas fa-shield-alt"></i>
                          </div>
                          <h3>Secure & Reliable</h3>
                          <p>Your content is safe with us. We prioritize security and reliability.</p>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Team Section */}
            <Row className="mb-5">
              <Col>
                <Card id="team" ref={teamRef} className={`about-card team-card animate-on-mount ${isVisible.team ? 'animated' : ''}`}>
                  <Card.Body>
                    <h2 className="card-title">Meet Our Team</h2>
                    <Row className="team-grid">
                      <Col md={6} lg={3} className="mb-4">
                        <div className="team-member">
                          <div className="member-avatar">
                            <img src="https://i.ibb.co/WWkTyZ1x/Whats-App-Image-2025-01-30-at-10-11-23-53f2dc07-removebg-preview-1.png" alt="Vedant Thate" />
                          </div>
                          <h3>Vedant Thate</h3>
                          <p className="member-role">Founder / Frontend + Backend</p>
                          <p>Passionate about creating platforms that empower voices.</p>
                          <div className="social-links">
                            <a href="http://www.linkedin.com/in/vedant-thate-ab5168257" className="social-link"><i className="fab fa-linkedin-in"></i></a>
                            <a href="https://github.com/vedantthate" className="social-link"><i className="fab fa-github"></i></a>
                          </div>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="team-member">
                          <div className="member-avatar">
                            <img src="https://i.ibb.co/kFK59m1/Whats-App-Image-2025-08-21-at-15-50-53-7103ffa2.jpg" alt="Shreyash Manatkar" />
                          </div>
                          <h3>Shreyesh Manatkar</h3>
                          <p className="member-role">Frontend + Backend</p>
                          <p>Michael ensures our platform is robust, scalable, and secure.</p>
                          <div className="social-links">
                            <a href="http://www.linkedin.com/in/vedant-thate-ab5168257" className="social-link"><i className="fab fa-linkedin-in"></i></a>
                            <a href="https://github.com/vedantthate" className="social-link"><i className="fab fa-github"></i></a>
                          </div>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="team-member">
                          <div className="member-avatar">
                            <img src="https://randomuser.me/api/portraits/women/68.jpg" alt="Emily Rodriguez" />
                          </div>
                          <h3>Nikhil Raut</h3>
                          <p className="member-role">Forntend + backend</p>
                          <p>Emily fosters our vibrant writer community.</p>
                          <div className="social-links">
                            <a href="#" className="social-link"><i className="fab fa-linkedin-in"></i></a>
                            <a href="#" className="social-link"><i className="fab fa-github"></i></a>
                          </div>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="team-member">
                          <div className="member-avatar">
                            <img src="https://i.ibb.co/W4s7PKDk/Whats-App-Image-2025-08-21-at-15-44-46-cb43083d.jpg" alt="Kiran More" />
                          </div>
                          <h3>Kiran More</h3>
                          <p className="member-role">Tester + Data Analytics</p>
                          <p>David crafts the beautiful, intuitive interfaces of our platform.</p>
                          <div className="social-links">
                            <a href="#" className="social-link"><i className="fab fa-linkedin-in"></i></a>
                            <a href="#" className="social-link"><i className="fab fa-github"></i></a>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Stats Section */}
            <Row className="mb-5">
              <Col>
                <Card id="stats" ref={statsRef} className={`about-card stats-card animate-on-mount ${isVisible.stats ? 'animated' : ''}`}>
                  <Card.Body>
                    <h2 className="card-title">By The Numbers</h2>
                    <Row className="stats-grid">
                      <Col md={6} lg={3} className="mb-4">
                        <div className="stat-item">
                          <div className="stat-number">{stats.writers.toLocaleString()}</div>
                          <div className="stat-label">Active Writers</div>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="stat-item">
                          <div className="stat-number">{stats.articles.toLocaleString()}</div>
                          <div className="stat-label">Published Articles</div>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="stat-item">
                          <div className="stat-number">{stats.readers.toLocaleString()}</div>
                          <div className="stat-label">Monthly Readers</div>
                        </div>
                      </Col>

                      <Col md={6} lg={3} className="mb-4">
                        <div className="stat-item">
                          <div className="stat-number">{stats.countries.toLocaleString()}</div>
                          <div className="stat-label">Countries</div>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* CTA Section */}
            <Row>
              <Col>
                <Card id="cta" ref={ctaRef} className={`about-card cta-card animate-on-mount ${isVisible.cta ? 'animated' : ''}`}>
                  <Card.Body className="text-center">
                    <h2 className="card-title">Join Our Community Today</h2>
                    <p className="card-text">
                      Ready to share your story with the world? Sign up now and start your blogging journey with us.
                      It's free to get started!
                    </p>
                    <div className="cta-buttons">
                      <Link to="/register" className="btn-primary">
                        <i className="fas fa-user-plus me-2"></i>
                        Create Account
                      </Link>
                      <Link to="/login" className="btn-secondary">
                        <i className="fas fa-sign-in-alt me-2"></i>
                        Login
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default About;