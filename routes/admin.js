// routes/admin.js
const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const adminController = require('../controller/adminController');

router.get('/users', auth, adminAuth, adminController.getUsers);
router.get('/users/email/:email/files', auth, adminAuth, adminController.getUserFilesByEmail);
router.delete('/users/email/:email', auth, adminAuth, adminController.deleteUserByEmail);

module.exports = router;
