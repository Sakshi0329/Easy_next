const express = require('express');
const router = express.Router();
const serviceTypeController = require('../controllers/serviceTypeController');

// Service type routes
router.get('/', serviceTypeController.getAllServiceTypes);
router.get('/list', serviceTypeController.getAllServiceTypesList);
router.get('/:id', serviceTypeController.getServiceTypeById);
router.post('/', serviceTypeController.createServiceType);
router.put('/:id', serviceTypeController.updateServiceType);
router.delete('/:id', serviceTypeController.deleteServiceType);

module.exports = router;