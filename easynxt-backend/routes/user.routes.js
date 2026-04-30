const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Apply file upload middleware to create and update routes
router.get('/', userController.getAllUsers);
router.get('/counts', userController.getUserCounts);
router.get('/:id', userController.getUserById);
router.post('/', userController.uploadFile, userController.createUser);
router.put('/:id', userController.uploadFile, userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;