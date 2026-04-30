const companyModel = require('../models/company.model');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/companies/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, uniqueSuffix + ext);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|pdf/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image and PDF files are allowed!'));
    }
});

class CompanyController {
    // Handle multiple file uploads
    uploadFiles = (req, res, next) => {
        const uploadFields = upload.fields([
            { name: 'logo', maxCount: 1 },
            { name: 'dig_sign', maxCount: 1 },
            { name: 'cheque_image', maxCount: 1 }
        ]);

        uploadFields(req, res, (err) => {
            if (err) {
                console.error('Multer error:', err);
                return res.status(400).json({
                    success: false,
                    message: 'File upload error',
                    error: err.message
                });
            }
            next();
        });
    };

    // Create company
    async createCompany(req, res) {
        console.log('📝 createCompany called');
        
        try {
            console.log('📦 Body:', req.body);
            console.log('📎 Files:', req.files);

            // Prepare company data
            const companyData = {
                company_name: req.body.company_name || '',
                email_id: req.body.email_id || '',
                address: req.body.address || '',
                phone: req.body.phone || '',
                city: req.body.city || '',
                country: req.body.country || 'India',
                pincode: req.body.pincode || '',
                state: req.body.state || '',
                statecode: req.body.statecode || '',
                contactable_person: req.body.contactable_person || '',
                gst_no: req.body.gst_no || '',
                cin_no: req.body.cin_no || '',
                pancard_no: req.body.pancard_no || '',
                registration_no: req.body.registration_no || '',
                website: req.body.website || '',
                invoice_no_start: req.body.invoice_no_start || '',
                vat_tin: req.body.vat_tin || '',
                cst_tin: req.body.cst_tin || '',
                iec: req.body.iec || '',
                terms: req.body.terms || '',
                currency: req.body.currency || 'INR',
                service_tax_code: req.body.service_tax_code || '',
                service_tax: req.body.service_tax || 0,
                
                // Bank details
                ac_no: req.body.ac_no || '',
                ac_type: req.body.ac_type || 'savings',
                bank_name: req.body.bank_name || '',
                ifsc_code: req.body.ifsc_code || '',
                micr_no: req.body.micr_no || '',
                branch_name: req.body.branch_name || '',
                branch_city: req.body.branch_city || '',
                branch_country: req.body.branch_country || '',
                branch_address: req.body.branch_address || '',
                swift_ac_no: req.body.swift_ac_no || '',
                
                // File uploads
                logo: req.files && req.files['logo'] ? req.files['logo'][0].filename : '',
                dig_sign: req.files && req.files['dig_sign'] ? req.files['dig_sign'][0].filename : '',
                cheque_image: req.files && req.files['cheque_image'] ? req.files['cheque_image'][0].filename : '',
                
                // Financial year
                fin_from: req.body.fin_from || null,
                fin_to: req.body.fin_to || null,
                
                // System fields
                created_by: req.body.created_by || '1',
                modified_by: req.body.modified_by || '1',
                branch_id: req.body.branch_id || 0,
                company_id: req.body.company_id || 0
            };

            // Check if company already exists
            const existingCompany = await companyModel.getCompanyByName(companyData.company_name);
            if (existingCompany) {
                return res.status(400).json({
                    success: false,
                    message: 'Company name already exists'
                });
            }

            // Create company in database
            console.log('💾 Saving to database...');
            const newCompany = await companyModel.createCompany(companyData);
            console.log('✅ Company saved to database:', newCompany);

            res.status(201).json({
                success: true,
                message: 'Company created successfully',
                data: newCompany
            });

        } catch (error) {
            console.error('❌ Error in createCompany:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating company',
                error: error.message
            });
        }
    }

    // Get all companies
    async getAllCompanies(req, res) {
        try {
            console.log('📝 getAllCompanies called');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            console.log('📋 Fetching from database with params:', { page, limit, search });
            
            const result = await companyModel.getAllCompanies(page, limit, search);
            console.log('✅ Database result:', result);
            
            res.status(200).json({
                success: true,
                message: 'Companies retrieved successfully',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error in getAllCompanies:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving companies',
                error: error.message
            });
        }
    }

    // Get company by ID
    async getCompanyById(req, res) {
        try {
            const companyId = parseInt(req.params.id);
            
            console.log(`📝 getCompanyById called for ID: ${companyId}`);
            
            const company = await companyModel.getCompanyById(companyId);
            
            if (!company) {
                return res.status(404).json({
                    success: false,
                    message: 'Company not found'
                });
            }
            
            res.json({
                success: true,
                message: 'Company retrieved successfully',
                data: company
            });
        } catch (error) {
            console.error('❌ Error in getCompanyById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving company',
                error: error.message
            });
        }
    }

// Update company - FIXED
async updateCompany(req, res) {
    console.log('📝 updateCompany called');
    
    try {
        const companyId = parseInt(req.params.id);
        console.log(`📦 Update data for ID: ${companyId}`);
        console.log('📦 Body keys:', Object.keys(req.body));
        console.log('📎 Files:', req.files);

        // Prepare update data
        const updateData = { ...req.body };
        
        // ✅ FIX: Remove modified_by if it exists (backend will add it)
        delete updateData.modified_by;
        delete updateData.created_by; // Also remove created_by for update
        
        // Add file paths if uploaded
        if (req.files) {
            if (req.files['logo']) updateData.logo = req.files['logo'][0].filename;
            if (req.files['dig_sign']) updateData.dig_sign = req.files['dig_sign'][0].filename;
            if (req.files['cheque_image']) updateData.cheque_image = req.files['cheque_image'][0].filename;
        }

        // ✅ FIX: Let model handle modified_by
        // updateData.modified_by = '1'; // Remove this line

        console.log('📤 Data being sent to model:', updateData);
        
        const updatedCompany = await companyModel.updateCompany(companyId, updateData);
        
        res.json({
            success: true,
            message: 'Company updated successfully',
            data: updatedCompany
        });
    } catch (error) {
        console.error('❌ Error in updateCompany:', error);
        console.error('❌ Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error updating company',
            error: error.message,
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
}

    // Delete company
    async deleteCompany(req, res) {
        try {
            const companyId = parseInt(req.params.id);
            
            console.log(`📝 deleteCompany called for ID: ${companyId}`);
            
            await companyModel.deleteCompany(companyId, '1');
            
            res.json({
                success: true,
                message: 'Company deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteCompany:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting company',
                error: error.message
            });
        }
    }

    // Get company counts
    async getCompanyCounts(req, res) {
        try {
            console.log('📝 getCompanyCounts called');
            
            // You can implement count logic here
            // For now, return dummy data
            res.json({
                success: true,
                message: 'Counts retrieved successfully',
                data: {
                    total: 0,
                    active: 0
                }
            });
        } catch (error) {
            console.error('❌ Error in getCompanyCounts:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving counts',
                error: error.message
            });
        }
    }
}

module.exports = new CompanyController();