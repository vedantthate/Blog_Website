import React from 'react';
import { Container, Row, Col, Card, Accordion } from 'react-bootstrap';
import './css/PrivacyPolicy.css';

const PrivacyPolicy = () => {
  return (
    <div className="privacy-policy-page">
      {/* Header Section */}
      <div className="privacy-header">
        <Container>
          <Row>
            <Col className="text-center">
              <h1 className="privacy-title">Privacy Policy</h1>
              <p className="privacy-subtitle">Your privacy is important to us</p>
              <div className="privacy-divider"></div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Main Content */}
      <Container className="privacy-content">
        <Row>
          <Col lg={10} className="mx-auto">
            <Card className="privacy-card">
              <Card.Body>
                {/* Introduction */}
                <div className="privacy-section">
                  <h2 className="section-title">Introduction</h2>
                  <p className="section-content">
                    Welcome to My Blog. This Privacy Policy outlines how we collect, use, disclose, and safeguard your personal information when you visit our blog. By using our website, you agree to the terms of this policy.
                  </p>
                  <p className="section-content">
                    We are committed to protecting your privacy and ensuring that your personal information is handled in a safe and responsible manner. This policy applies to all information collected by or submitted to My Blog.
                  </p>
                </div>

                {/* Information We Collect */}
                <div className="privacy-section">
                  <h2 className="section-title">Information We Collect</h2>
                  <p className="section-content">
                    We collect several types of information from and about users of our blog, including:
                  </p>
                  
                  <Accordion className="privacy-accordion">
                    <Accordion.Item eventKey="0">
                      <Accordion.Header>Personal Information</Accordion.Header>
                      <Accordion.Body>
                        When you subscribe to our newsletter, leave comments, or contact us through our blog, we may collect personally identifiable information such as your name, email address, and other contact details. We also collect information when you register for an account on our blog.
                      </Accordion.Body>
                    </Accordion.Item>
                    
                    <Accordion.Item eventKey="1">
                      <Accordion.Header>Usage Information</Accordion.Header>
                      <Accordion.Body>
                        We automatically collect information about your interaction with our blog, including your IP address, browser type, pages visited, the time and date of your visits, and how you interact with our content (such as which posts you read, share, or comment on).
                      </Accordion.Body>
                    </Accordion.Item>
                    
                    <Accordion.Item eventKey="2">
                      <Accordion.Header>Cookies and Tracking Technologies</Accordion.Header>
                      <Accordion.Body>
                        We use cookies and similar tracking technologies to enhance your experience on our blog, remember your preferences, track activity, and hold certain information. These technologies help us understand how readers interact with our content and improve our blog accordingly. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
                      </Accordion.Body>
                    </Accordion.Item>
                    
                    <Accordion.Item eventKey="3">
                      <Accordion.Header>Comments and User-Generated Content</Accordion.Header>
                      <Accordion.Body>
                        When you leave comments on our blog posts, we collect the content of your comment, your name, email address, and IP address. We may also collect information about the device you used to post the comment. We reserve the right to remove any comments that violate our comment policy.
                      </Accordion.Body>
                    </Accordion.Item>
                    
                    <Accordion.Item eventKey="4">
                      <Accordion.Header>Newsletter Subscription</Accordion.Header>
                      <Accordion.Body>
                        If you subscribe to our newsletter, we collect your email address and may collect additional information you provide, such as your name and interests. We use this information to send you blog updates, new content notifications, and occasional promotional materials related to our blog.
                      </Accordion.Body>
                    </Accordion.Item>
                  </Accordion>
                </div>

                {/* How We Use Your Information */}
                <div className="privacy-section">
                  <h2 className="section-title">How We Use Your Information</h2>
                  <p className="section-content">
                    We use the information we collect in the following ways:
                  </p>
                  <ul className="privacy-list">
                    <li>To provide, maintain, and improve our blog and its content</li>
                    <li>To process and publish your comments on our blog posts</li>
                    <li>To send you our newsletter and blog updates if you have subscribed</li>
                    <li>To respond to your inquiries and provide customer support</li>
                    <li>To monitor and analyze traffic and usage trends to improve our content</li>
                    <li>To personalize your experience on our blog</li>
                    <li>To communicate with you about new blog posts, events, or special offers</li>
                    <li>To comply with legal obligations and protect our rights</li>
                  </ul>
                </div>

                {/* Information Sharing */}
                <div className="privacy-section">
                  <h2 className="section-title">Information Sharing</h2>
                  <p className="section-content">
                    We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except in the following circumstances:
                  </p>
                  <ul className="privacy-list">
                    <li>To service providers who assist us in operating our blog, such as email service providers, web hosting services, and analytics providers</li>
                    <li>To comply with legal obligations, court orders, or government requests</li>
                    <li>To protect our rights, privacy, safety, or property, or that of our users</li>
                    <li>In connection with a business transfer, merger, or acquisition</li>
                    <li>With your explicit consent</li>
                  </ul>
                  <p className="section-content">
                    We may also share aggregated, anonymized information that does not personally identify you for analytical, research, or reporting purposes.
                  </p>
                </div>

                {/* Third-Party Services */}
                <div className="privacy-section">
                  <h2 className="section-title">Third-Party Services</h2>
                  <p className="section-content">
                    Our blog may contain links to third-party websites and services, including social media platforms. When you interact with these third-party services, their privacy policies will apply to your use of those services. We encourage you to review the privacy policies of these third parties.
                  </p>
                  <p className="section-content">
                    We may also use third-party services on our blog, such as:
                  </p>
                  <ul className="privacy-list">
                    <li>Analytics services (e.g., Google Analytics) to understand how visitors interact with our blog</li>
                    <li>Social media sharing buttons that allow you to share our content on social platforms</li>
                    <li>Comment systems that may collect and process your comment data</li>
                    <li>Newsletter services to manage and send our email communications</li>
                  </ul>
                </div>

                {/* Data Security */}
                <div className="privacy-section">
                  <h2 className="section-title">Data Security</h2>
                  <p className="section-content">
                    We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. These measures include:
                  </p>
                  <ul className="privacy-list">
                    <li>SSL encryption for data transmission</li>
                    <li>Secure servers for data storage</li>
                    <li>Regular security reviews and updates</li>
                    <li>Restricted access to personal information</li>
                    <li>Secure password storage</li>
                  </ul>
                  <p className="section-content">
                    However, no method of transmission over the Internet or method of electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your personal information, we cannot guarantee its absolute security.
                  </p>
                </div>

                {/* Your Rights */}
                <div className="privacy-section">
                  <h2 className="section-title">Your Rights</h2>
                  <p className="section-content">
                    Depending on your jurisdiction, you may have the following rights regarding your personal information:
                  </p>
                  <ul className="privacy-list">
                    <li>The right to access your personal information</li>
                    <li>The right to correct inaccurate information</li>
                    <li>The right to request deletion of your information</li>
                    <li>The right to restrict or object to processing</li>
                    <li>The right to data portability</li>
                    <li>The right to withdraw consent where we rely on your consent to process your information</li>
                  </ul>
                  <p className="section-content">
                    To exercise these rights, please contact us using the contact information provided below. We will respond to your request in accordance with applicable laws.
                  </p>
                </div>

                {/* Comments and User-Generated Content */}
                <div className="privacy-section">
                  <h2 className="section-title">Comments and User-Generated Content</h2>
                  <p className="section-content">
                    Our blog allows users to leave comments and engage in discussions. When you leave a comment, your name, email address, and IP address may be collected and stored. We reserve the right to remove any comments that we deem inappropriate, offensive, or in violation of our comment policy.
                  </p>
                  <p className="section-content">
                    Please be aware that any personal information you choose to disclose in your comments will be publicly available on our blog. We recommend that you do not include sensitive personal information in your comments.
                  </p>
                </div>

                {/* Children's Privacy */}
                <div className="privacy-section">
                  <h2 className="section-title">Children's Privacy</h2>
                  <p className="section-content">
                    Our blog is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided us with personal information, please contact us so we can delete such information.
                  </p>
                </div>

                {/* Changes to This Policy */}
                <div className="privacy-section">
                  <h2 className="section-title">Changes to This Privacy Policy</h2>
                  <p className="section-content">
                    We may update this Privacy Policy from time to time to reflect changes in our practices or for operational, legal, or regulatory reasons. The updated version will be indicated by a revised "Last Updated" date and the updated version will be effective as soon as it is accessible. We encourage you to review this Privacy Policy frequently to stay informed of how we are protecting your information.
                  </p>
                </div>

                {/* Contact Information */}
                <div className="privacy-section">
                  <h2 className="section-title">Contact Information</h2>
                  <p className="section-content">
                    If you have any questions, concerns, or comments about this Privacy Policy, please contact us at:
                  </p>
                  <div className="contact-info">
                    <p>Email: privacy@myblog.com</p>
                    <p>Phone: +1 (555) 123-4567</p>
                    <p>Address: 123 Blog Street, Web City, Internet 10001</p>
                  </div>
                </div>

                {/* Last Updated */}
                <div className="last-updated">
                  <p>Last Updated: January 1, 2023</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default PrivacyPolicy;