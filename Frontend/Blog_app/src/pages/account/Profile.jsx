import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './css/Profile.css';
import MessagePopup from '../../components/MessagePopup';

const Profile = () => {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: ''
  });
  
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  
  const [popup, setPopup] = useState({
    show: false,
    type: '',
    title: '',
    message: '',
    autoClose: false,
    redirectPath: undefined
  });
  
  const [redirectTimeout, setRedirectTimeout] = useState(null);
  const [isMounted, setIsMounted] = useState(false);
  const [formAnimation, setFormAnimation] = useState(false);
  
  const navigate = useNavigate();
  const profileRef = useRef(null);
  
  useEffect(() => {
    setIsMounted(true);
    fetchProfileData();
  }, []);
  
  useEffect(() => {
    if (isEditing || isChangingPassword) {
      setFormAnimation(false);
      setTimeout(() => setFormAnimation(true), 10);
    }
  }, [isEditing, isChangingPassword]);
  
  const fetchProfileData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        navigate('/login');
        return;
      }
      
      const response = await fetch('http://127.0.0.1:8000/api/account/profile/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setProfileData(data.data);
        setEditForm({
          first_name: data.data.first_name || '',
          last_name: data.data.last_name || '',
          username: data.data.username || '',
          email: data.data.email || ''
        });
      } else {
        setError('Failed to fetch profile data');
        showPopup('error', 'Error', 'Failed to fetch profile data');
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('An error occurred while fetching profile data');
      showPopup('error', 'Error', 'An error occurred while fetching profile data');
    } finally {
      setLoading(false);
    }
  };
  
  const handleEditClick = () => {
    setIsEditing(true);
    setIsChangingPassword(false);
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
    if (profileData) {
      setEditForm({
        first_name: profileData.first_name || '',
        last_name: profileData.last_name || '',
        username: profileData.username || '',
        email: profileData.email || ''
      });
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm({
      ...editForm,
      [name]: value
    });
  };
  
  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm({
      ...passwordForm,
      [name]: value
    });
  };
  
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://127.0.0.1:8000/api/account/profile/', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setProfileData(data.data);
        setIsEditing(false);
        showPopup('success', 'Success', 'Profile updated successfully. You will be redirected to the profile page in 5 seconds.', true, '/profile');
        
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        userData.first_name = data.data.first_name;
        userData.last_name = data.data.last_name;
        userData.username = data.data.username;
        localStorage.setItem('user', JSON.stringify(userData));
        
        const timeoutId = setTimeout(() => {
          navigate('/profile');
        }, 5000);
        setRedirectTimeout(timeoutId);
      } else {
        const errorMessage = data.message || 'Failed to update profile';
        showPopup('error', 'Error', errorMessage);
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      showPopup('error', 'Error', 'An error occurred while updating profile');
    }
  };
  
  const handleChangePasswordClick = () => {
    setIsChangingPassword(true);
    setIsEditing(false);
    setPasswordForm({
      current_password: '',
      new_password: '',
      confirm_password: ''
    });
  };
  
  const handleCancelChangePassword = () => {
    setIsChangingPassword(false);
    setPasswordForm({
      current_password: '',
      new_password: '',
      confirm_password: ''
    });
  };
  
  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (!passwordForm.current_password) {
      showPopup('error', 'Error', 'Please enter your current password');
      return;
    }
    
    if (!passwordForm.new_password) {
      showPopup('error', 'Error', 'Please enter a new password');
      return;
    }
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      showPopup('error', 'Error', 'New passwords do not match');
      return;
    }
    
    const pattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&+=!]).{8,}$/;
    if (!pattern.test(passwordForm.new_password)) {
      showPopup('error', 'Error', 'Password must contain at least one uppercase letter, one lowercase letter, one digit, one special character, and be at least 8 characters long.');
      return;
    }
    
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://127.0.0.1:8000/api/account/change-password/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_password: passwordForm.current_password,
          new_password: passwordForm.new_password
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setIsChangingPassword(false);
        showPopup('success', 'Success', 'Password changed successfully. You will be redirected to the profile page in 5 seconds.', true, '/profile');
        
        setPasswordForm({
          current_password: '',
          new_password: '',
          confirm_password: ''
        });
        
        const timeoutId = setTimeout(() => {
          navigate('/profile');
        }, 5000);
        setRedirectTimeout(timeoutId);
      } else {
        const errorMessage = data.message || 'Failed to change password';
        showPopup('error', 'Error', errorMessage);
      }
    } catch (err) {
      console.error('Error changing password:', err);
      showPopup('error', 'Error', 'An error occurred while changing password');
    }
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
  
  const handleManualClose = () => {
    if (redirectTimeout) {
      clearTimeout(redirectTimeout);
      setRedirectTimeout(null);
    }
    
    if (popup.redirectPath) {
      navigate(popup.redirectPath);
    }
    
    hidePopup();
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
          <button onClick={fetchProfileData} className="retry-button">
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
          <h1>My Profile</h1>
          <p>Manage your account information and preferences</p>
        </div>
        
        <div className="profile-content">
          <div className="profile-sidebar">
            <div className="profile-avatar-section">
              <div className="profile-avatar">
                {profileData?.first_name ? profileData.first_name.charAt(0) : profileData?.username?.charAt(0) || 'U'}
              </div>
              <h2>{profileData?.first_name ? `${profileData.first_name} ${profileData.last_name || ''}` : profileData?.username || 'User'}</h2>
              <p className="profile-username">@{profileData?.username}</p>
              
              {!isEditing && !isChangingPassword && (
                <div className="profile-actions">
                  <button className="edit-profile-btn" onClick={handleEditClick}>
                    <i className="fas fa-edit"></i>
                    Edit Profile
                  </button>
                  <button className="change-password-btn" onClick={handleChangePasswordClick}>
                    <i className="fas fa-key"></i>
                    Change Password
                  </button>
                </div>
              )}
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
            {isEditing ? (
              <div className={`edit-profile-form ${formAnimation ? 'animate-in' : ''}`}>
                <h3>Edit Profile</h3>
                <form onSubmit={handleSaveProfile}>
                  <div className="form-group">
                    <label htmlFor="first_name">First Name</label>
                    <input
                      type="text"
                      id="first_name"
                      name="first_name"
                      value={editForm.first_name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="last_name">Last Name</label>
                    <input
                      type="text"
                      id="last_name"
                      name="last_name"
                      value={editForm.last_name}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="username">Username</label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={editForm.username}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={editForm.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-actions">
                    <button type="submit" className="save-btn">
                      <i className="fas fa-save"></i>
                      Save Changes
                    </button>
                    <button type="button" className="cancel-btn" onClick={handleCancelEdit}>
                      <i className="fas fa-times"></i>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : isChangingPassword ? (
              <div className={`change-password-form ${formAnimation ? 'animate-in' : ''}`}>
                <h3>Change Password</h3>
                <form onSubmit={handleChangePassword}>
                  <div className="form-group">
                    <label htmlFor="current_password">Current Password</label>
                    <input
                      type="password"
                      id="current_password"
                      name="current_password"
                      value={passwordForm.current_password}
                      onChange={handlePasswordInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="new_password">New Password</label>
                    <input
                      type="password"
                      id="new_password"
                      name="new_password"
                      value={passwordForm.new_password}
                      onChange={handlePasswordInputChange}
                      required
                    />
                    <div className="password-hint">
                      Password must contain at least one uppercase letter, one lowercase letter, one digit, one special character, and be at least 8 characters long.
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="confirm_password">Confirm New Password</label>
                    <input
                      type="password"
                      id="confirm_password"
                      name="confirm_password"
                      value={passwordForm.confirm_password}
                      onChange={handlePasswordInputChange}
                      required
                    />
                  </div>
                  
                  <div className="form-actions">
                    <button type="submit" className="save-btn">
                      <i className="fas fa-save"></i>
                      Change Password
                    </button>
                    <button type="button" className="cancel-btn" onClick={handleCancelChangePassword}>
                      <i className="fas fa-times"></i>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : (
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

                      <Link to={`/profile/my-blogs`} className="view-blog-btn" style={{ marginLeft:"20px" }}>
                        View All Blog
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      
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

export default Profile;