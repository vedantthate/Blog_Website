import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import '../account/css/Profile.css';

// Hash-based decoding functions
function stringToHash(str) {
  let hash = 0;
  if (str.length === 0) return hash;
  
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return Math.abs(hash);
}

function decodeId(encodedId) {
  try {
    // Reverse URL-safe encoding
    let base64 = encodedId.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    
    // Decode from Base64
    const combined = atob(base64);
    
    // Split into ID and hash
    const [idStr, hashStr] = combined.split(':');
    
    // Verify hash
    const expectedHash = stringToHash(idStr).toString(16);
    if (hashStr !== expectedHash) {
      throw new Error('Invalid ID hash');
    }
    
    return parseInt(idStr, 10);
  } catch (e) {
    throw new Error('Invalid encoded ID');
  }
}

const UserProfile = () => {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const profileRef = useRef(null);
  const { userId: encodedUserId } = useParams(); // Get the encoded user ID from URL
  
  useEffect(() => {
    setIsMounted(true);
    fetchUserProfileData();
  }, [encodedUserId]);
  
  const fetchUserProfileData = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Decode the user ID
      let userId;
      try {
        userId = decodeId(encodedUserId);
      } catch (e) {
        throw new Error('Invalid user ID');
      }
      
      const response = await fetch(`http://127.0.0.1:8000/api/account/user/${userId}/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setProfileData(data.data);
      } else {
        setError('Failed to fetch user profile data');
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError('An error occurred while fetching user profile data');
    } finally {
      setLoading(false);
    }
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  
  if (loading) {
    return (
      <div className={`profile-page loading ${isMounted ? 'mounted' : ''}`}>
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className={`profile-page error ${isMounted ? 'mounted' : ''}`}>
        <div className="error-message">
          <i className="fas fa-exclamation-circle"></i>
          <h3>Error</h3>
          <p>{error}</p>
          <button onClick={fetchUserProfileData} className="retry-button">
            <i className="fas fa-redo"></i>
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`profile-page ${isMounted ? 'mounted' : ''}`} ref={profileRef}>
      <div className="profile-container">
        <div className="profile-header">
          <h1>User Profile</h1>
          <h6>Viewing Top user's profile information</h6>
        </div>
        
        <div className="profile-content">
          <div className="profile-sidebar">
            <div className="profile-avatar-section">
              <div className="profile-avatar">
                {profileData?.first_name ? profileData.first_name.charAt(0) : profileData?.username?.charAt(0) || 'U'}
              </div>
              <h2>{profileData?.first_name ? `${profileData.first_name} ${profileData.last_name || ''}` : profileData?.username || 'User'}</h2>
              <p className="profile-username">@{profileData?.username}</p>
            </div>
            
            <div className="profile-stats">
              <div className="stat-item">
                <div className="stat-number">{profileData?.blogs_count || 0}</div>
                <div className="stat-label">Blogs</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{profileData?.total_likes || 0}</div>
                <div className="stat-label">Likes</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{profileData?.total_comments || 0}</div>
                <div className="stat-label">Comments</div>
              </div>
            </div>
            
            <div className="profile-meta">
              <div className="meta-item">
                <i className="fas fa-calendar-alt"></i>
                <span>Joined {formatDate(profileData?.date_joined)}</span>
              </div>
              <div className="meta-item">
                <i className="fas fa-envelope"></i>
                <span>{profileData?.email}</span>
              </div>
            </div>
          </div>
          
          <div className="profile-main">
            <div className="profile-details">
              <div className="detail-section">
                <h3>Account Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <div className="info-label">Full Name</div>
                    <div className="info-value">
                      {profileData?.first_name ? `${profileData.first_name} ${profileData.last_name || ''}` : 'Not provided'}
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">Username</div>
                    <div className="info-value">@{profileData?.username}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">Email</div>
                    <div className="info-value">{profileData?.email}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">Member Since</div>
                    <div className="info-value">{formatDate(profileData?.date_joined)}</div>
                  </div>
                </div>
              </div>
              
              <div className="detail-section">
                <h3>Activity</h3>
                <div className="activity-stats">
                  <div className="activity-stat">
                    <i className="fas fa-blog"></i>
                    <div className="stat-content">
                      <div className="stat-number">{profileData?.blogs_count || 0}</div>
                      <div className="stat-text">Blogs Published</div>
                    </div>
                  </div>
                  <div className="activity-stat">
                    <i className="fas fa-heart"></i>
                    <div className="stat-content">
                      <div className="stat-number">{profileData?.total_likes || 0}</div>
                      <div className="stat-text">Likes Received</div>
                    </div>
                  </div>
                  <div className="activity-stat">
                    <i className="fas fa-comments"></i>
                    <div className="stat-content">
                      <div className="stat-number">{profileData?.total_comments || 0}</div>
                      <div className="stat-text">Comments Made</div>
                    </div>
                  </div>
                </div>
              </div>
              
              {profileData?.latest_blog && (
                <div className="detail-section">
                  <h3>Latest Blog</h3>
                  <div className="latest-blog">
                    <h4>{profileData.latest_blog.title}</h4>
                    <p className="blog-date">
                      <i className="fas fa-calendar-alt"></i>
                      Published on {formatDate(profileData.latest_blog.created_at)}
                    </p>
                    <Link to={`/blog/${profileData.latest_blog.uid}`} className="view-blog-btn">
                      View Blog
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;