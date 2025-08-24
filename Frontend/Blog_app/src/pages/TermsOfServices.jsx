import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/Terms.css';

const Terms = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const navigate = useNavigate();
  const contentRef = useRef(null);
  const sectionRefs = useRef([]);

  useEffect(() => {
    // Add animation on component mount
    const container = document.querySelector('.terms-container');
    if (container) {
      setTimeout(() => {
        container.classList.add('animate-in');
      }, 100);
    }

    // Setup intersection observer for active section tracking
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        root: null,
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0.1
      }
    );

    // Observe all sections
    sectionRefs.current.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => {
      sectionRefs.current.forEach((section) => {
        if (section) observer.unobserve(section);
      });
    };
  }, []);

  const handleBack = () => {
    navigate(-1); // Go back to the previous page
  };

  const sections = [
    { id: 'overview', title: 'Overview', icon: '📋' },
    { id: 'acceptance', title: 'Acceptance of Terms', icon: '✅' },
    { id: 'accounts', title: 'User Accounts', icon: '👤' },
    { id: 'content', title: 'Content Guidelines', icon: '📝' },
    { id: 'intellectual', title: 'Intellectual Property', icon: '💡' },
    { id: 'privacy', title: 'Privacy Policy', icon: '🔒' },
    { id: 'termination', title: 'Termination', icon: '🚫' },
    { id: 'disclaimer', title: 'Disclaimer', icon: '⚠️' },
    { id: 'changes', title: 'Changes to Terms', icon: '🔄' },
    { id: 'contact', title: 'Contact Us', icon: '📞' }
  ];

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="terms-container">
      <div className="terms-sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">✍️</span>
            <h1>BlogHub</h1>
          </div>
          <p>Terms of Service</p>
        </div>
        
        <div className="sidebar-nav">
          <h3>Quick Navigation</h3>
          <ul>
            {sections.map((section) => (
              <li key={section.id}>
                <button
                  onClick={() => scrollToSection(section.id)}
                  className={activeSection === section.id ? 'active' : ''}
                >
                  <span className="nav-icon">{section.icon}</span>
                  {section.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="sidebar-footer">
          <button onClick={handleBack} className="back-button">
            ← Back
          </button>
        </div>
      </div>
      
      <div className="terms-content" ref={contentRef}>
        <div className="terms-header">
          <h1>Terms of Service</h1>
          <p>Last updated: November 15, 2023</p>
        </div>
        
        <div className="terms-intro">
          <p>Welcome to BlogHub! These Terms of Service ("Terms") govern your use of our platform, services, and website. By accessing or using BlogHub, you agree to be bound by these Terms.</p>
        </div>
        
        <div 
          id="overview" 
          className="terms-section" 
          ref={el => sectionRefs.current[0] = el}
        >
          <h2><span className="section-icon">📋</span> Overview</h2>
          <p>BlogHub is a content creation and sharing platform that allows users to publish articles, stories, and other written content. Our mission is to provide a space where writers can share their ideas, connect with readers, and build communities around their content.</p>
          <p>These Terms outline the rules and guidelines for using our platform. Please read them carefully before creating an account or posting content.</p>
        </div>
        
        <div 
          id="acceptance" 
          className="terms-section" 
          ref={el => sectionRefs.current[1] = el}
        >
          <h2><span className="section-icon">✅</span> Acceptance of Terms</h2>
          <p>By creating an account on BlogHub, you acknowledge that you have read, understood, and agree to be bound by these Terms. If you do not agree to these Terms, you may not access or use our services.</p>
          <p>BlogHub reserves the right to update or modify these Terms at any time without prior notice. Your continued use of the platform after any changes constitutes acceptance of the new Terms.</p>
        </div>
        
        <div 
          id="accounts" 
          className="terms-section" 
          ref={el => sectionRefs.current[2] = el}
        >
          <h2><span className="section-icon">👤</span> User Accounts</h2>
          <h3>Account Creation</h3>
          <p>To use BlogHub, you must create an account by providing accurate and complete information. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.</p>
          
          <h3>Account Responsibilities</h3>
          <ul>
            <li>Provide accurate and current information during registration</li>
            <li>Maintain the security of your password</li>
            <li>Notify us immediately of any unauthorized use of your account</li>
            <li>You are solely responsible for all activities under your account</li>
          </ul>
          
          <h3>Account Termination</h3>
          <p>BlogHub reserves the right to suspend or terminate accounts that violate these Terms or engage in prohibited activities.</p>
        </div>
        
        <div 
          id="content" 
          className="terms-section" 
          ref={el => sectionRefs.current[3] = el}
        >
          <h2><span className="section-icon">📝</span> Content Guidelines</h2>
          <h3>What You Can Post</h3>
          <p>Users may post original content including articles, stories, essays, and other written works. All content must comply with our community guidelines and these Terms.</p>
          
          <h3>Prohibited Content</h3>
          <p>You may not post content that:</p>
          <ul>
            <li>Infringes on any intellectual property right</li>
            <li>Contains hate speech, discrimination, or harassment</li>
            <li>Includes explicit or adult content</li>
            <li>Promotes illegal activities or violence</li>
            <li>Contains false or misleading information</li>
            <li>Violates any applicable laws or regulations</li>
          </ul>
          
          <h3>Content Moderation</h3>
          <p>BlogHub reserves the right to review, remove, or modify any content that violates these Terms. We may also suspend or terminate accounts that repeatedly violate our content guidelines.</p>
        </div>
        
        <div 
          id="intellectual" 
          className="terms-section" 
          ref={el => sectionRefs.current[4] = el}
        >
          <h2><span className="section-icon">💡</span> Intellectual Property</h2>
          <h3>Your Content</h3>
          <p>You retain ownership of all content you post on BlogHub. By posting content, you grant BlogHub a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, and display your content on our platform.</p>
          
          <h3>BlogHub Content</h3>
          <p>All content, features, and functionality of the BlogHub platform, including but not limited to text, graphics, logos, and software, are the property of BlogHub or its licensors and are protected by intellectual property laws.</p>
          
          <h3>Trademarks</h3>
          <p>BlogHub and the BlogHub logo are trademarks of BlogHub. You may not use these trademarks without our prior written permission.</p>
        </div>
        
        <div 
          id="privacy" 
          className="terms-section" 
          ref={el => sectionRefs.current[5] = el}
        >
          <h2><span className="section-icon">🔒</span> Privacy Policy</h2>
          <p>Your privacy is important to us. Our Privacy Policy, which is incorporated into these Terms, describes how we collect, use, and protect your personal information.</p>
          <p>By using BlogHub, you agree to the collection and use of information in accordance with our Privacy Policy. We encourage you to review our Privacy Policy to understand our practices.</p>
          <p>Key aspects of our Privacy Policy include:</p>
          <ul>
            <li>Collection of personal information during registration</li>
            <li>Use of cookies and similar technologies</li>
            <li>Sharing of information with third parties</li>
            <li>Your rights regarding your personal data</li>
            <li>Security measures to protect your information</li>
          </ul>
        </div>
        
        <div 
          id="termination" 
          className="terms-section" 
          ref={el => sectionRefs.current[6] = el}
        >
          <h2><span className="section-icon">🚫</span> Termination</h2>
          <h3>Termination by User</h3>
          <p>You may terminate your account at any time by contacting us or through your account settings. Upon termination, your content may remain on the platform unless you specifically request its removal.</p>
          
          <h3>Termination by BlogHub</h3>
          <p>BlogHub reserves the right to suspend or terminate your account at any time for violations of these Terms or for any other reason at our sole discretion.</p>
          
          <h3>Effect of Termination</h3>
          <p>Upon termination, your right to use the platform will immediately cease. All provisions of these Terms which by their nature should survive termination shall survive, including without limitation, ownership provisions, warranty disclaimers, and limitations of liability.</p>
        </div>
        
        <div 
          id="disclaimer" 
          className="terms-section" 
          ref={el => sectionRefs.current[7] = el}
        >
          <h2><span className="section-icon">⚠️</span> Disclaimer</h2>
          <p>BlogHub is provided on an "as is" and "as available" basis. We make no representations or warranties of any kind, express or implied, as to the operation of our platform or the information, content, materials, or products included on our platform.</p>
          <p>We expressly disclaim all warranties, including without limitation implied warranties of merchantability, fitness for a particular purpose, and non-infringement.</p>
          <p>BlogHub does not warrant that the platform will be uninterrupted or error-free, that defects will be corrected, or that our platform or the server that makes it available are free of viruses or other harmful components.</p>
        </div>
        
        <div 
          id="changes" 
          className="terms-section" 
          ref={el => sectionRefs.current[8] = el}
        >
          <h2><span className="section-icon">🔄</span> Changes to Terms</h2>
          <p>BlogHub reserves the right to modify these Terms at any time. We will provide notice of material changes by posting the revised Terms on our platform and updating the "Last updated" date at the top of these Terms.</p>
          <p>It is your responsibility to review these Terms periodically for changes. Your continued use of the platform after any changes constitutes acceptance of the new Terms.</p>
          <p>If you do not agree to the modified Terms, you must stop using the platform and terminate your account.</p>
        </div>
        
        <div 
          id="contact" 
          className="terms-section" 
          ref={el => sectionRefs.current[9] = el}
        >
          <h2><span className="section-icon">📞</span> Contact Us</h2>
          <p>If you have any questions about these Terms, please contact us at:</p>
          <div className="contact-info">
            <p><strong>Email:</strong> legal@bloghub.com</p>
            <p><strong>Mailing Address:</strong></p>
            <p>BlogHub Legal Department<br />
            123 Content Street<br />
            San Francisco, CA 94105<br />
            United States</p>
          </div>
          <p>We will make every effort to respond to your inquiries within a reasonable timeframe.</p>
        </div>
      </div>
    </div>
  );
};

export default Terms;