// src/pages/Contact.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import './css/Contact.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState(false);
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
    
    return () => clearTimeout(timer);
  }, []);
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Simple form validation
    if (!formData.name || !formData.email || !formData.message) {
      setFormError(true);
      
      // Shake animation for error
      const form = e.currentTarget;
      form.classList.add('shake');
      setTimeout(() => {
        form.classList.remove('shake');
      }, 500);
      
      return;
    }
    
    // Here you would typically send the form data to a server
    console.log('Form submitted:', formData);
    
    // Reset form and show success message
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: ''
    });
    setFormSubmitted(true);
    setFormError(false);
    
    // Hide success message after 5 seconds
    setTimeout(() => {
      setFormSubmitted(false);
    }, 5000);
  };
  
  return (
    <div className={`contact-page ${isMounted ? 'mounted' : ''}`}>
      {/* Header Section */}
      <div className="contact-header animate-on-mount">
        <Container>
          <Row>
            <Col className="text-center">
              <h1 className="contact-title">Contact Us</h1>
              <p className="contact-subtitle">We'd love to hear from you</p>
              <div className="contact-divider"></div>
            </Col>
          </Row>
        </Container>
      </div>
      
      {/* Main Content */}
      <Container className="contact-content">
        <Row>
          <Col lg={10} className="mx-auto">
            <Row>
              {/* Contact Form */}
              <Col lg={7} className="mb-4 animate-on-mount">
                <Card className="contact-form-card">
                  <Card.Body>
                    <h2 className="form-title">Send us a message</h2>
                    <p className="form-subtitle">Fill out the form below and we'll get back to you as soon as possible.</p>
                    
                    {formSubmitted && (
                      <Alert variant="success" className="form-alert fade-in">
                        <i className="fas fa-check-circle me-2"></i>
                        Thank you for your message! We'll get back to you soon.
                      </Alert>
                    )}
                    
                    {formError && (
                      <Alert variant="danger" className="form-alert fade-in">
                        <i className="fas fa-exclamation-circle me-2"></i>
                        Please fill in all required fields.
                      </Alert>
                    )}
                    
                    <Form onSubmit={handleSubmit}>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3" controlId="formName">
                            <Form.Label>Name *</Form.Label>
                            <Form.Control 
                              type="text" 
                              placeholder="Your name" 
                              name="name"
                              value={formData.name}
                              onChange={handleInputChange}
                              className="form-input"
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3" controlId="formEmail">
                            <Form.Label>Email *</Form.Label>
                            <Form.Control 
                              type="email" 
                              placeholder="Your email" 
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              className="form-input"
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                      
                      <Form.Group className="mb-3" controlId="formSubject">
                        <Form.Label>Subject</Form.Label>
                        <Form.Control 
                          type="text" 
                          placeholder="Subject" 
                          name="subject"
                          value={formData.subject}
                          onChange={handleInputChange}
                          className="form-input"
                        />
                      </Form.Group>
                      
                      <Form.Group className="mb-4" controlId="formMessage">
                        <Form.Label>Message *</Form.Label>
                        <Form.Control 
                          as="textarea" 
                          rows={5} 
                          placeholder="Your message" 
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          className="form-input"
                        />
                      </Form.Group>
                      
                      <Button variant="primary" type="submit" className="submit-btn">
                        <i className="fas fa-paper-plane me-2"></i>
                        Send Message
                      </Button>
                    </Form>
                  </Card.Body>
                </Card>
              </Col>
              
              {/* Contact Information */}
              <Col lg={5} className="mb-4">
                <Card className="contact-info-card animate-on-mount">
                  <Card.Body>
                    <h2 className="info-title">Contact Information</h2>
                    <p className="info-subtitle">Feel free to reach out to us through any of the following channels:</p>
                    
                    <div className="contact-info-item">
                      <div className="info-icon">
                        <i className="fas fa-map-marker-alt"></i>
                      </div>
                      <div className="info-content">
                        <h3>Address</h3>
                        <p>123 Blog Street, Web City, Internet 10001</p>
                      </div>
                    </div>
                    
                    <div className="contact-info-item">
                      <div className="info-icon">
                        <i className="fas fa-phone-alt"></i>
                      </div>
                      <div className="info-content">
                        <h3>Phone</h3>
                        <p>+1 (555) 123-4567</p>
                      </div>
                    </div>
                    
                    <div className="contact-info-item">
                      <div className="info-icon">
                        <i className="fas fa-envelope"></i>
                      </div>
                      <div className="info-content">
                        <h3>Email</h3>
                        <p>contact@myblog.com</p>
                      </div>
                    </div>
                    
                    <div className="contact-info-item">
                      <div className="info-icon">
                        <i className="fas fa-clock"></i>
                      </div>
                      <div className="info-content">
                        <h3>Business Hours</h3>
                        <p>Monday - Friday: 9am - 5pm</p>
                        <p>Saturday - Sunday: Closed</p>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
                
                {/* Social Media Links */}
                <Card className="social-card animate-on-mount">
                  <Card.Body>
                    <h2 className="social-title">Follow Us</h2>
                    <p className="social-subtitle">Connect with us on social media for updates and more:</p>
                    
                    <div className="social-links">
                      <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link">
                        <i className="fab fa-facebook-f"></i>
                      </a>
                      <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
                        <i className="fab fa-twitter"></i>
                      </a>
                      <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link">
                        <i className="fab fa-instagram"></i>
                      </a>
                      <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-link">
                        <i className="fab fa-linkedin-in"></i>
                      </a>
                      <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="social-link">
                        <i className="fab fa-youtube"></i>
                      </a>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
            
            {/* FAQ Section */}
            <Row className="mt-5">
              <Col>
                <Card className="faq-card animate-on-mount">
                  <Card.Body>
                    <h2 className="faq-title">Frequently Asked Questions</h2>
                    
                    <div className="faq-item">
                      <h3 className="faq-question">
                        <i className="fas fa-question-circle me-2"></i>
                        How can I contribute to your blog?
                      </h3>
                      <p className="faq-answer">
                        We welcome guest posts from our readers! Please send us a message with your article idea and a brief bio. We'll review your submission and get back to you within 3-5 business days.
                      </p>
                    </div>
                    
                    <div className="faq-item">
                      <h3 className="faq-question">
                        <i className="fas fa-question-circle me-2"></i>
                        Do you offer advertising opportunities?
                      </h3>
                      <p className="faq-answer">
                        Yes, we offer various advertising options including sponsored posts, banner ads, and product reviews. Please contact us with your advertising needs and we'll provide you with our media kit and rates.
                      </p>
                    </div>
                    
                    <div className="faq-item">
                      <h3 className="faq-question">
                        <i className="fas fa-question-circle me-2"></i>
                        How can I subscribe to your newsletter?
                      </h3>
                      <p className="faq-answer">
                        You can subscribe to our newsletter by using the subscription form in the footer of our website. We send weekly updates with our latest posts and exclusive content.
                      </p>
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

export default Contact;