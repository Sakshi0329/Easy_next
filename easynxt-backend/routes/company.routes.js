const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');

// Apply file upload middleware to create and update routes
router.get('/', companyController.getAllCompanies);
router.get('/counts', companyController.getCompanyCounts);
router.get('/:id', companyController.getCompanyById);
router.post('/', companyController.uploadFiles, companyController.createCompany);
router.put('/:id', companyController.uploadFiles, companyController.updateCompany);
router.delete('/:id', companyController.deleteCompany);

module.exports = router;