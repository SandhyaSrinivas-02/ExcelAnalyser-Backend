const File = require('../models/File');
const fs = require('fs').promises;
const path = require('path');

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const newFile = new File({
      userId: req.user.id,
      filename: req.file.originalname,
      filepath: req.file.path,
      filesize: req.file.size
    });

    await newFile.save();

    res.status(201).json({
      message: 'File uploaded successfully',
      file: newFile
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ message: 'Error uploading file' });
  }
};

exports.getUserFiles = async (req, res) => {
  try {
    const files = await File.find({ userId: req.user._id })
      .sort({ uploadDate: -1 });
    res.json(files);
  } catch (error) {
    console.error('Error fetching files:', error);
    res.status(500).json({ message: 'Error fetching files' });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findOne({ 
      _id: req.params.id,
      userId: req.user._id 
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Delete the physical file
    try {
      await fs.unlink(file.filepath);
    } catch (error) {
      console.error('Error deleting physical file:', error);
    }

    // Delete the database record
    await file.deleteOne();

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({ message: 'Error deleting file' });
  }
};