const express = require('express');
const router = express.Router();
const ecommercePlatformController = require('../controllers/ecommercePlatformController');

// Ecommerce platform routes
router.get('/', ecommercePlatformController.getAllEcommercePlatforms);
router.get('/list', ecommercePlatformController.getAllEcommercePlatformsList);
router.get('/:id', ecommercePlatformController.getEcommercePlatformById);
router.post('/', ecommercePlatformController.uploadFile, ecommercePlatformController.createEcommercePlatform);
router.put('/:id', ecommercePlatformController.uploadFile, ecommercePlatformController.updateEcommercePlatform);
router.delete('/:id', ecommercePlatformController.deleteEcommercePlatform);

module.exports = router;