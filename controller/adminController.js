const User = require('../models/User');
const File = require('../models/File');
const csv = require('csv-parser');
const fs = require('fs').promises;

// Get all users (both admin and regular users)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// Add these new functions to handle email-based operations
exports.getUserFilesByEmail = async (req, res) => {
  try {
    const userEmail = req.params.email;
    const foundUser = await User.findOne({ email: userEmail });
    
    if (!foundUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const files = await File.find({ userId: foundUser._id })
      .sort({ uploadDate: -1 });
    res.json(files);
  } catch (error) {
    console.error('Error fetching user files:', error);
    res.status(500).json({ message: 'Error fetching user files' });
  }
};

exports.deleteUserByEmail = async (req, res) => {
  try {
    const userEmail = req.params.email;
    const user = await User.findOne({ email: userEmail });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete user's files from storage
    const files = await File.find({ userId: user._id });
    for (const file of files) {
      if (file.filepath) {
        try {
          await fs.unlink(file.filepath);
        } catch (error) {
          console.error('Error deleting file:', error);
        }
      }
    }

    // Delete file records from database
    await File.deleteMany({ userId: user._id });

    // Delete user
    await user.deleteOne();

    res.json({ message: 'User and associated files deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Error deleting user' });
  }
};
