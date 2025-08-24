// src/components/MessagePopup.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate for redirection
import './css/MessagePopup.css';

const MessagePopup = ({ show, type, title, message, onClose, autoClose, redirectPath }) => {
  const [timeLeft, setTimeLeft] = useState(5); // 5 seconds countdown
  const [progress, setProgress] = useState(100); // Progress percentage
  const navigate = useNavigate(); // Hook for navigation

  useEffect(() => {
    if (show && autoClose) {
      // Reset timer when popup is shown
      setTimeLeft(5);
      setProgress(100);
      
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            clearInterval(timer);
            onClose(); // Only close, don't redirect on auto-close
            return 0;
          }
          // Update progress percentage
          setProgress((newTime / 5) * 100);
          return newTime;
        });
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [show, autoClose, onClose]);

  if (!show) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '!';
      case 'info':
        return 'i';
      default:
        return 'i';
    }
  };

  // Handle close button click
  const handleCloseClick = () => {
    if (redirectPath) {
      navigate(redirectPath); // Redirect to specified path
    }
    onClose(); // Call the original onClose function
  };

  return (
    <div className="popup-overlay">
      <div className={`popup-message ${type}`}>
        <div className="popup-icon">
          {getIcon()}
        </div>
        <div className="popup-content">
          <h3>{title}</h3>
          <p>{message}</p>
        </div>
        <button className="popup-close" onClick={handleCloseClick}>
          ✕
        </button>
        {autoClose && (
          <div className="popup-timer">
            <div className="timer-bar" style={{ width: `${progress}%` }}></div>
            <span className="timer-text">{timeLeft}s</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagePopup;