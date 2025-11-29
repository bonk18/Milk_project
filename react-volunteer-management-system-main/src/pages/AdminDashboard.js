import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './admin-dashboard.css';  // Ensure your custom styling is in this file
import Statistics from './Statistics'; // Import the new Statistics component

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Volunteers');
  const [volunteers, setVolunteers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [assignedShifts, setAssignedShifts] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [dates, setDates] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    const role = localStorage.getItem('role');

    // Redirect to login if not an organizer
    if (role !== 'organizer') {
      navigate('/login');
      return;
    }

    // Fetch volunteers and shifts from API
    fetchVolunteers();
    fetchAssignedShifts();
  }, [navigate]);

  // Fetch volunteers from API
  const fetchVolunteers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:5000/api/admin/volunteers', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch volunteers');
      }

      const data = await response.json();
      setVolunteers(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching volunteers:', error);
      setError(error.message);
      setLoading(false);
    }
  };


  // Fetch assigned shifts from API
  const fetchAssignedShifts = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:5000/api/admin/shifts', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch shifts');
      }

      const data = await response.json();
      // Filter shifts that have assignedUsers
      const assignedShiftsData = data.filter(shift => shift.assignedUsers && shift.assignedUsers.length > 0);

      setAssignedShifts(assignedShiftsData);

      // Extract unique dates
      const availableDates = [...new Set(assignedShiftsData.map(shift => shift.date))];
      setDates(availableDates);
    } catch (error) {
      console.error('Error fetching assigned shifts:', error);
      setError(error.message);
    }
  };


  // Handle volunteer deletion
  const handleDelete = async (volunteerId) => {
    if (!window.confirm('Are you sure you want to delete this volunteer?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/volunteers/${volunteerId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert('Volunteer deleted successfully');
        fetchVolunteers(); // Refresh the list
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete volunteer');
      }
    } catch (error) {
      console.error('Error deleting volunteer:', error);
      alert('Failed to delete volunteer');
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Filter volunteers based on search query
  const filteredVolunteers = volunteers.filter(volunteer =>
    volunteer.name.toLowerCase().includes(searchQuery.toLowerCase())
  );


  // Handle shift cancellation
  const handleCancelShift = async (shiftId) => {
    if (!window.confirm('Are you sure you want to cancel this shift?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/shifts/${shiftId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert('Shift canceled successfully');
        fetchAssignedShifts(); // Refresh the list
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to cancel shift');
      }
    } catch (error) {
      console.error('Error canceling shift:', error);
      alert('Failed to cancel shift');
    }
  };

  // Handle date change
  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setSelectedDate(selectedDate);

    // Get unique locations for the selected date
    const availableLocations = [
      ...new Set(assignedShifts.filter(shift => shift.date === selectedDate).map(shift => shift.location)),
    ];
    setLocations(availableLocations); // Populate locations dropdown
    setSelectedLocation(''); // Reset location selection when a new date is selected
  };

  // Handle location change
  const handleLocationChange = (e) => {
    setSelectedLocation(e.target.value); // Update the selected location
  };

  // Filter assigned shifts based on selected date and location
  const filteredShifts = assignedShifts.filter(shift => {
    return shift.date === selectedDate && (selectedLocation === '' || shift.location === selectedLocation);
  });


  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  // Content to display based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'Volunteers':
        return renderVolunteers();
      case 'Assigned Shifts':
        return renderAssignedShifts();  // New tab for Assigned Shifts
      case 'Available Shifts':
        return <div><h1>Available Shifts</h1><p>Manage your available shifts here.</p></div>;
      case 'Feedback':
        return <div><h1>Feedback</h1><p>View and manage feedback from volunteers.</p></div>;
      case 'Statistics':
        return <Statistics />; // Render the Statistics component  
      default:
        return null;
    }
  };

  // Render volunteers list with search bar and delete button
  const renderVolunteers = () => (
    <div className="volunteers-section">
      <h1>Volunteers Management</h1>

      {/* Search Bar */}
      <input
        type="text"
        placeholder="Search by name"
        value={searchQuery}
        onChange={handleSearchChange}
        className="search-bar"
      />

      {/* Volunteer List */}
      <div className="volunteer-list">
        {loading && <p>Loading volunteers...</p>}
        {error && <p style={{ color: 'red' }}>Error: {error}</p>}
        {!loading && !error && filteredVolunteers.map(volunteer => (
          <div key={volunteer._id} className="volunteer-item">
            <img src={volunteer.profilePicture || 'https://via.placeholder.com/50'} alt={volunteer.name || volunteer.username} className="volunteer-img" />
            <div className="volunteer-details">
              <p><strong>Name:</strong> {volunteer.name || 'Not set'}</p>
              <p><strong>Username:</strong> {volunteer.username}</p>
              <p><strong>Email:</strong> {volunteer.email || 'Not set'}</p>
              <p><strong>Contact:</strong> {volunteer.contact || 'Not set'}</p>
            </div>
            <button onClick={() => handleDelete(volunteer._id)} className="delete-btn">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );

  // Render assigned shifts list with cancel button and date drop-down
  const renderAssignedShifts = () => (
    <div className="assigned-shifts-section">
      <h1>Assigned Shifts</h1>

      {/* Date Dropdown */}
      <label htmlFor="date-select"><strong>Select Date: </strong></label>
      <select id="date-select" value={selectedDate} onChange={handleDateChange} className="date-dropdown">
        <option value="">Select a date</option>
        {dates.map(date => (
          <option key={date} value={date}>{date}</option>
        ))}
      </select>

      {/* Location Dropdown */}
      {selectedDate && (
        <>
          <label htmlFor="location-select"><strong>Select Location: </strong></label>
          <select id="location-select" value={selectedLocation} onChange={handleLocationChange} className="location-dropdown">
            <option value="">All locations</option>
            {locations.map(location => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>
        </>
      )}




      <div className="assigned-shifts-list">
        {filteredShifts.length > 0 ? (
          filteredShifts.map(shift => {
            const volunteer = volunteers.find(v => v.id === shift.volunteerId);
            return (
              <div key={shift.id} className="shift-item-admin">
                <p><strong>Volunteer:</strong> {volunteer ? volunteer.name : 'Unknown'}</p>
                <p><strong>Time:</strong> {shift.time}</p>
                <p><strong>Location:</strong> {shift.location}</p>
                <p><strong>Task:</strong> {shift.task}</p>
                <button onClick={() => handleCancelShift(shift.id)} className="cancel-btn">Cancel Shift</button>
              </div>
            );
          })
        ) : (
          <p>No shifts assigned for this date.</p>
        )}
      </div>
    </div>
  );


  return (
    <div className="admin-dashboard">
      {/* Sidebar Navigation */}
      <div className="sidebar">
        <h2>Admin Panel</h2>
        <ul>
          <li className={activeTab === 'Volunteers' ? 'active' : ''} onClick={() => setActiveTab('Volunteers')}>Volunteers Management</li>
          <li className={activeTab === 'Assigned Shifts' ? 'active' : ''} onClick={() => setActiveTab('Assigned Shifts')}>Assigned Shifts</li>
          <li className={activeTab === 'Available Shifts' ? 'active' : ''} onClick={() => setActiveTab('Available Shifts')}>Available Shifts</li>
          <li className={activeTab === 'Feedback' ? 'active' : ''} onClick={() => setActiveTab('Feedback')}>Feedback</li>
          <li className={activeTab === 'Statistics' ? 'active' : ''} onClick={() => setActiveTab('Statistics')}>Statistics</li>
        </ul>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>

      {/* Main Content Area */}
      <div className="main-content">
        {renderContent()}  {/* Display content based on active tab */}
      </div>
    </div>
  );
};

export default AdminDashboard;
