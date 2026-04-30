const express = require('express');
const router = express.Router();
const shippingLabelTemplateController = require('../controllers/shippingLabelTemplateController');

// Shipping label template routes
router.get('/', shippingLabelTemplateController.getAllShippingLabelTemplates);
router.get('/list', shippingLabelTemplateController.getAllShippingLabelTemplatesList);
router.get('/:id', shippingLabelTemplateController.getShippingLabelTemplateById);
router.post('/', shippingLabelTemplateController.uploadFile, shippingLabelTemplateController.createShippingLabelTemplate);
router.put('/:id', shippingLabelTemplateController.uploadFile, shippingLabelTemplateController.updateShippingLabelTemplate);
router.delete('/:id', shippingLabelTemplateController.deleteShippingLabelTemplate);
router.delete('/', shippingLabelTemplateController.deleteMultipleShippingLabelTemplates);

module.exports = router;