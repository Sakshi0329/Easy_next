const express = require('express');
const router = express.Router();
const podTemplateController = require('../controllers/podTemplateController');

// POD template routes
router.get('/', podTemplateController.getAllPODTemplates);
router.get('/list', podTemplateController.getAllPODTemplatesList);
router.get('/:id', podTemplateController.getPODTemplateById);
router.post('/', podTemplateController.uploadFile, podTemplateController.createPODTemplate);
router.put('/:id', podTemplateController.uploadFile, podTemplateController.updatePODTemplate);
router.delete('/:id', podTemplateController.deletePODTemplate);
router.delete('/', podTemplateController.deleteMultiplePODTemplates);

module.exports = router;