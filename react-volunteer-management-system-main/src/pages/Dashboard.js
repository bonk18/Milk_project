import React, { useState, useEffect } from 'react';
import './dashboard.css';

const Dashboard = () => {
  const [shifts, setShifts] = useState([]);
  const [appliedShifts, setAppliedShifts] = useState([]);
  const [assignedShifts, setAssignedShifts] = useState([]);
  const [completedShifts, setCompletedShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Predefined categories for volunteers
  const predefinedCategories = [
    { name: 'Ticketing', color: '#ff6347' },
    { name: 'Accreditation', color: '#4682b4' },
    { name: 'Theatre Support & Audience Award', color: '#ffb6c1' },
    { name: 'Bar/Service', color: '#32cd32' },
    { name: 'Shop', color: '#ffa500' },
    { name: 'Information Stand', color: '#9370db' },
    { name: 'Office Support', color: '#1e90ff' },
    { name: 'Assembling/Dissembling', color: '#ff4500' },
    { name: 'Technical Support', color: '#2e8b57' },
    { name: 'Airport Welcome', color: '#da70d6' },
    { name: 'Runner', color: '#8b0000' }
  ];

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [profilePicture, setProfilePicture] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // User profile state
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    contact: '',
    username: '',
    role: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');

        if (!token) {
          setError('No token found, please log in');
          window.location.href = '/login';
          return;
        }

        // Fetch available shifts
        const shiftsResponse = await fetch('http://localhost:5000/api/shifts', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!shiftsResponse.ok) {
          throw new Error('Failed to fetch shifts');
        }

        const shiftsData = await shiftsResponse.json();
        setShifts(shiftsData);

        // Fetch assigned shifts
        const assignedResponse = await fetch('http://localhost:5000/api/shifts/assigned', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (assignedResponse.ok) {
          const assignedData = await assignedResponse.json();
          setAssignedShifts(assignedData);
        }

        // Fetch user profile
        const profileResponse = await fetch('http://localhost:5000/api/auth/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          setUserProfile({
            name: profileData.name || '',
            email: profileData.email || '',
            contact: profileData.contact || '',
            username: profileData.username || '',
            role: profileData.role || ''
          });
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const applyForShift = async (shiftId) => {
    try {
      const token = localStorage.getItem('token');  // Retrieve token from localStorage

      if (!token) {
        throw new Error('No token found, please log in');
      }

      const response = await fetch('http://localhost:5000/api/shifts/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,  // Include the token in the Authorization header
        },
        body: JSON.stringify({ shiftId })  // Send shiftId in the request body
      });

      const data = await response.json();
      if (response.ok) {
        setAppliedShifts([...appliedShifts, shiftId]);
        alert('Shift application successful!');
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error applying for shift:', error);
      alert('Failed to apply for shift.');
    }
  };

  const cancelShift = (shiftId) => {
    setAssignedShifts(assignedShifts.filter(shift => shift._id !== shiftId));
    alert('Shift canceled successfully');
  };

  // Profile editing handlers
  const handleProfileInputChange = (e) => {
    setUserProfile({
      ...userProfile,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: userProfile.name,
          email: userProfile.email,
          contact: userProfile.contact,
          profilePicture: profilePicture
        })
      });

      if (response.ok) {
        alert('Profile updated successfully!');
        setIsEditingProfile(false);
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    }
  };

  // Add category
  const handleAddCategory = (category) => {
    if (!selectedCategories.includes(category)) {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  // Remove category
  const handleRemoveCategory = (category) => {
    setSelectedCategories(selectedCategories.filter((cat) => cat !== category));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');  // Clear token on logout
    window.location.href = '/login';  // Redirect to login page
  };

  // Handle profile picture upload
  const handleProfilePictureUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfilePicture(e.target.result);  // Set the uploaded image as base64 URL
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStarClick = (shiftId, newRating) => {
    setCompletedShifts(prevShifts =>
      prevShifts.map(shift =>
        shift.id === shiftId ? { ...shift, rating: newRating } : shift
      )
    );
  };

  const handleCommentChange = (shiftId, newComment) => {
    setCompletedShifts(prevShifts =>
      prevShifts.map(shift =>
        shift.id === shiftId ? { ...shift, comment: newComment } : shift
      )
    );
  };

  const handleSubmitFeedback = (shiftId) => {
    const shift = completedShifts.find(shift => shift.id === shiftId);
    if (shift) {
      console.log('Submitted Feedback for Shift:', shiftId);
      console.log('Rating:', shift.rating);
      console.log('Comment:', shift.comment);
      // API call logic to submit feedback for the completed shift
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <h1 className="dashboard-title">Volunteer Dashboard</h1>
        <div className="dashboard-container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <h1 className="dashboard-title">Volunteer Dashboard</h1>
        <div className="dashboard-container">
          <p style={{ color: 'red' }}>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <h1 className="dashboard-title">Volunteer Dashboard</h1>
      <div className="dashboard-container">

        {/* Profile Section */}
        <div className="profile-section">
          <div className="profile-header">
            <h2>My Profile</h2>
            <button className="logout-btn" onClick={handleLogout}>Logout</button> {/* Logout Button */}
          </div>

          {/* Profile Picture Upload */}
          <div className="profile-picture-section">
            <h3>Profile Picture</h3>
            <input type="file" accept="image/*" onChange={handleProfilePictureUpload} />
            {profilePicture && (
              <div className="profile-picture-preview">
                <img src={profilePicture} alt="Profile" />
              </div>
            )}
          </div>

          {/* Profile Information */}
          <div className="profile-info-section">
            <div className="profile-header">
              <h3>Profile Information</h3>
              <button
                className="edit-profile-btn"
                onClick={() => {
                  if (isEditingProfile) {
                    handleSaveProfile();
                  } else {
                    setIsEditingProfile(true);
                  }
                }}
              >
                {isEditingProfile ? 'Save Profile' : 'Edit Profile'}
              </button>
              {isEditingProfile && (
                <button
                  className="cancel-edit-btn"
                  onClick={() => setIsEditingProfile(false)}
                >
                  Cancel
                </button>
              )}
            </div>

            <p>
              <strong>Username:</strong> {userProfile.username}
            </p>
            <p>
              <strong>Role:</strong> {userProfile.role}
            </p>

            {isEditingProfile ? (
              <>
                <p>
                  <strong>Name:</strong>
                  <input
                    type="text"
                    name="name"
                    value={userProfile.name}
                    onChange={handleProfileInputChange}
                    placeholder="Enter your name"
                  />
                </p>
                <p>
                  <strong>Email:</strong>
                  <input
                    type="email"
                    name="email"
                    value={userProfile.email}
                    onChange={handleProfileInputChange}
                    placeholder="Enter your email"
                  />
                </p>
                <p>
                  <strong>Contact:</strong>
                  <input
                    type="text"
                    name="contact"
                    value={userProfile.contact}
                    onChange={handleProfileInputChange}
                    placeholder="Enter your contact number"
                  />
                </p>
              </>
            ) : (
              <>
                <p><strong>Name:</strong> {userProfile.name || 'Not set'}</p>
                <p><strong>Email:</strong> {userProfile.email || 'Not set'}</p>
                <p><strong>Contact:</strong> {userProfile.contact || 'Not set'}</p>
              </>
            )}
          </div>

          <p><strong>Total Hours Volunteered:</strong> 12 hours</p>
          <p><strong>Upcoming Shifts:</strong></p>
          <ul>
            <li>
              <strong>Date:</strong> 2024-10-21<br />
              <strong>Location:</strong> Frauenbadi<br />
              <strong>Location Manager:</strong> John Doe<br />
              <strong>Contact Number:</strong> +41 79 123 45 67
            </li>
          </ul>


          {/* Categories Section */}
          <div className="categories-section">
            <h3>Categories</h3>
            <ul className="categories-list">
              {selectedCategories.map((category, index) => (
                <li key={index} className="category-item" style={{ backgroundColor: category.color }}>
                  {category.name}
                  <button className="delete-category-btn" onClick={() => handleRemoveCategory(category)}>Delete</button>
                </li>
              ))}
            </ul>


            {/* Add New Category */}
            <div className="add-category">
              <select onChange={(e) => handleAddCategory(predefinedCategories.find(cat => cat.name === e.target.value))}>
                <option value="">Select a category</option>
                {predefinedCategories.map((category, index) => (
                  <option key={index} value={category.name}>{category.name}</option>
                ))}
              </select>
            </div>
          </div>

        </div>

        {/* Assigned Shifts Section */}
        <div className="assigned-shifts">
          <h2>Assigned Shifts</h2>
          <ul>
            {Array.isArray(assignedShifts) && assignedShifts.length > 0 ? (
              assignedShifts.map((shift) => (
                <li key={shift._id} className="shift-item-volunteer">
                  <div className="shift-details">
                    <strong>Date:</strong> {shift.date}, <strong>Time:</strong> {shift.time}, <strong>Location:</strong> {shift.location}, <strong>Task:</strong> {shift.task}
                  </div>
                  <button
                    onClick={() => cancelShift(shift._id)}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                </li>
              ))
            ) : (
              <p>No assigned shifts available</p>
            )}
          </ul>
        </div>

        {/* Available Shifts Section */}
        <div className="shift-list">
          <h2>Available Shifts</h2>
          <ul>
            {Array.isArray(shifts) && shifts.length > 0 ? (
              shifts.map((shift) => (
                <li key={shift._id} className="shift-item-volunteer">
                  <div className="shift-details">
                    <strong>Date:</strong> {shift.date}, <strong>Time:</strong> {shift.time}, <strong>Location:</strong> {shift.location}, <strong>Task:</strong> {shift.task}
                  </div>
                  <button
                    disabled={appliedShifts.includes(shift._id)}
                    onClick={() => applyForShift(shift._id)}
                    className="apply-btn"
                  >
                    {appliedShifts.includes(shift._id) ? 'Applied' : 'Apply'}
                  </button>
                </li>
              ))
            ) : (
              <p>No shifts available</p>
            )}
          </ul>
        </div>

        {/* Completed Shifts Section */}
        <div className="completed-shifts">
          <h2>Completed Shifts</h2>
          <ul>
            {completedShifts.length > 0 ? (
              completedShifts.map((shift) => (
                <li key={shift.id} className="completed-shift-item">
                  <div className="shift-details">
                    <strong>Date:</strong> {shift.date}, <strong>Time:</strong> {shift.time}, <strong>Location:</strong> {shift.location}, <strong>Task:</strong> {shift.task}
                  </div>

                  {/* Star Rating Section */}
                  <div className="rating-section">
                    <label>Rate this shift: </label>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`star ${shift.rating >= star ? 'selected' : ''}`}
                        onClick={() => handleStarClick(shift.id, star)}
                      >
                        ★
                      </span>
                    ))}
                  </div>

                  {/* Comment Section */}
                  <div className="comment-section">
                    <label>Leave a comment:</label>
                    <br></br>
                    <textarea
                      value={shift.comment}
                      onChange={(e) => handleCommentChange(shift.id, e.target.value)}
                      rows="3"
                      placeholder="Your feedback here..."
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    onClick={() => handleSubmitFeedback(shift.id)}
                    className="submit-feedback-btn"
                  >
                    Submit Feedback
                  </button>
                </li>
              ))
            ) : (
              <p>No completed shifts available for feedback.</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
