const express = require('express');
const router = express.Router();
const { verifyToken } = require('./auth');
const User = require('../models/User');
const Shift = require('../models/Shift');

// Middleware to check if user is organizer/admin
const isOrganizer = (req, res, next) => {
    if (req.user.role !== 'organizer' && req.user.role !== 'admin' && req.user.role !== 'coordinator') {
        return res.status(403).json({ message: 'Access denied. Organizer role required.' });
    }
    next();
};

// Get all volunteers
router.get('/volunteers', verifyToken, isOrganizer, async (req, res) => {
    try {
        const volunteers = await User.find({ role: 'volunteer' }).select('-password');
        res.status(200).json(volunteers);
    } catch (error) {
        console.error('Error fetching volunteers:', error);
        res.status(500).json({ message: 'Server error fetching volunteers' });
    }
});

// Get all shifts with populated user data
router.get('/shifts', verifyToken, isOrganizer, async (req, res) => {
    try {
        const shifts = await Shift.find()
            .populate('appliedUsers', 'username name email contact')
            .populate('assignedUsers', 'username name email contact');
        res.status(200).json(shifts);
    } catch (error) {
        console.error('Error fetching shifts:', error);
        res.status(500).json({ message: 'Server error fetching shifts' });
    }
});

// Delete a volunteer
router.delete('/volunteers/:id', verifyToken, isOrganizer, async (req, res) => {
    try {
        const { id } = req.params;
        const volunteer = await User.findByIdAndDelete(id);

        if (!volunteer) {
            return res.status(404).json({ message: 'Volunteer not found' });
        }

        res.status(200).json({ message: 'Volunteer deleted successfully' });
    } catch (error) {
        console.error('Error deleting volunteer:', error);
        res.status(500).json({ message: 'Server error deleting volunteer' });
    }
});

// Cancel/delete a shift
router.delete('/shifts/:id', verifyToken, isOrganizer, async (req, res) => {
    try {
        const { id } = req.params;
        const shift = await Shift.findByIdAndDelete(id);

        if (!shift) {
            return res.status(404).json({ message: 'Shift not found' });
        }

        res.status(200).json({ message: 'Shift deleted successfully' });
    } catch (error) {
        console.error('Error deleting shift:', error);
        res.status(500).json({ message: 'Server error deleting shift' });
    }
});

// Assign user to shift
router.post('/shifts/:shiftId/assign/:userId', verifyToken, isOrganizer, async (req, res) => {
    try {
        const { shiftId, userId } = req.params;

        const shift = await Shift.findById(shiftId);
        if (!shift) {
            return res.status(404).json({ message: 'Shift not found' });
        }

        // Check if user already assigned
        if (shift.assignedUsers.includes(userId)) {
            return res.status(400).json({ message: 'User already assigned to this shift' });
        }

        shift.assignedUsers.push(userId);
        await shift.save();

        res.status(200).json({ message: 'User assigned to shift successfully', shift });
    } catch (error) {
        console.error('Error assigning user to shift:', error);
        res.status(500).json({ message: 'Server error assigning user' });
    }
});

module.exports = router;
