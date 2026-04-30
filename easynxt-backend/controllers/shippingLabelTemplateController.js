

const shippingLabelTemplateModel = require('../models/shippingLabelTemplate.model');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/shipping-label-templates/';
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
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image, PDF and document files are allowed!'));
    }
});

class ShippingLabelTemplateController {
    // Handle file upload
    uploadFile = (req, res, next) => {
        const uploadSingle = upload.single('choose_img');

        uploadSingle(req, res, (err) => {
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

    // Get all shipping label templates
    async getAllShippingLabelTemplates(req, res) {
        try {
            console.log('📝 getAllShippingLabelTemplates called');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            console.log('📋 Fetching from database with params:', { page, limit, search });
            
            const result = await shippingLabelTemplateModel.getAllShippingLabelTemplates(page, limit, search);
            console.log('✅ Database result:', result);
            
            res.status(200).json({
                success: true,
                message: 'Shipping label templates retrieved successfully',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error in getAllShippingLabelTemplates:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving shipping label templates',
                error: error.message
            });
        }
    }

    // Get shipping label template by ID
    async getShippingLabelTemplateById(req, res) {
        try {
            const templateId = parseInt(req.params.id);
            
            console.log(`📝 getShippingLabelTemplateById called for ID: ${templateId}`);
            
            const template = await shippingLabelTemplateModel.getShippingLabelTemplateById(templateId);
            
            if (!template) {
                return res.status(404).json({
                    success: false,
                    message: 'Shipping label template not found'
                });
            }
            
            res.json({
                success: true,
                message: 'Shipping label template retrieved successfully',
                data: template
            });
        } catch (error) {
            console.error('❌ Error in getShippingLabelTemplateById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving shipping label template',
                error: error.message
            });
        }
    }

    // Create shipping label template
    async createShippingLabelTemplate(req, res) {
        console.log('📝 createShippingLabelTemplate called');
        
        try {
            console.log('📦 Body:', req.body);
            console.log('📎 File:', req.file);

            // Validate required fields
            if (!req.body.temp_name || !req.body.file_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Template Name and File Name are required'
                });
            }

            // Check if template name already exists
            const existingTemplate = await shippingLabelTemplateModel.getShippingLabelTemplateByName(req.body.temp_name);
            if (existingTemplate) {
                return res.status(400).json({
                    success: false,
                    message: 'Template name already exists'
                });
            }

            // Prepare template data
            const templateData = {
                temp_name: req.body.temp_name || '',
                display_footer: req.body.display_footer === 'true' || req.body.display_footer === true,
                font_size: req.body.font_size || '10',
                font_color: req.body.font_color || '#000000',
                font_family: req.body.font_family || '',
                disp_cha_part: req.body.disp_cha_part === 'true' || req.body.disp_cha_part === true,
                disp_ref_no: req.body.disp_ref_no === 'true' || req.body.disp_ref_no === true,
                choose_img: req.file ? req.file.filename : '',
                file_name: req.body.file_name || '',
                disp_sku_code: req.body.disp_sku_code === 'true' || req.body.disp_sku_code === true,
                disp_sku_weight: req.body.disp_sku_weight === 'true' || req.body.disp_sku_weight === true,
                disp_sku_price: req.body.disp_sku_price === 'true' || req.body.disp_sku_price === true,
                attach_invoice: req.body.attach_invoice === 'true' || req.body.attach_invoice === true,
                created_by: req.body.created_by || '1',
                modified_by: req.body.modified_by || '1'
            };

            // Create template in database
            console.log('💾 Saving to database...');
            const newTemplate = await shippingLabelTemplateModel.createShippingLabelTemplate(templateData);
            console.log('✅ Shipping label template saved to database:', newTemplate);

            res.status(201).json({
                success: true,
                message: 'Shipping label template created successfully',
                data: newTemplate
            });

        } catch (error) {
            console.error('❌ Error in createShippingLabelTemplate:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating shipping label template',
                error: error.message
            });
        }
    }

    // Update shipping label template
    async updateShippingLabelTemplate(req, res) {
        console.log('📝 updateShippingLabelTemplate called');
        
        try {
            const templateId = parseInt(req.params.id);
            console.log(`📦 Update data for ID: ${templateId}`, req.body);
            console.log('📎 File:', req.file);

            // Validate required fields
            if (!req.body.temp_name || !req.body.file_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Template Name and File Name are required'
                });
            }

            // Prepare update data
            const updateData = {
                temp_name: req.body.temp_name || '',
                display_footer: req.body.display_footer === 'true' || req.body.display_footer === true,
                font_size: req.body.font_size || '10',
                font_color: req.body.font_color || '#000000',
                font_family: req.body.font_family || '',
                disp_cha_part: req.body.disp_cha_part === 'true' || req.body.disp_cha_part === true,
                disp_ref_no: req.body.disp_ref_no === 'true' || req.body.disp_ref_no === true,
                file_name: req.body.file_name || '',
                disp_sku_code: req.body.disp_sku_code === 'true' || req.body.disp_sku_code === true,
                disp_sku_weight: req.body.disp_sku_weight === 'true' || req.body.disp_sku_weight === true,
                disp_sku_price: req.body.disp_sku_price === 'true' || req.body.disp_sku_price === true,
                attach_invoice: req.body.attach_invoice === 'true' || req.body.attach_invoice === true,
                modified_by: '1'
            };

            // Add file if uploaded
            if (req.file) {
                updateData.choose_img = req.file.filename;
            }

            console.log('📤 Data being sent to model:', updateData);
            
            const updatedTemplate = await shippingLabelTemplateModel.updateShippingLabelTemplate(templateId, updateData);
            
            res.json({
                success: true,
                message: 'Shipping label template updated successfully',
                data: updatedTemplate
            });
        } catch (error) {
            console.error('❌ Error in updateShippingLabelTemplate:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating shipping label template',
                error: error.message
            });
        }
    }

    // Delete shipping label template
    async deleteShippingLabelTemplate(req, res) {
        try {
            const templateId = parseInt(req.params.id);
            
            console.log(`📝 deleteShippingLabelTemplate called for ID: ${templateId}`);
            
            await shippingLabelTemplateModel.deleteShippingLabelTemplate(templateId, '1');
            
            res.json({
                success: true,
                message: 'Shipping label template deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteShippingLabelTemplate:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting shipping label template',
                error: error.message
            });
        }
    }

    // Delete multiple shipping label templates
    async deleteMultipleShippingLabelTemplates(req, res) {
        try {
            const { ids } = req.body;
            
            if (!ids || !Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No template IDs provided'
                });
            }
            
            console.log(`📝 deleteMultipleShippingLabelTemplates called for IDs: ${ids}`);
            
            await shippingLabelTemplateModel.deleteMultipleShippingLabelTemplates(ids, '1');
            
            res.json({
                success: true,
                message: 'Shipping label templates deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteMultipleShippingLabelTemplates:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting shipping label templates',
                error: error.message
            });
        }
    }

    // Get all shipping label templates without pagination (for dropdowns)
    async getAllShippingLabelTemplatesList(req, res) {
        try {
            console.log('📝 getAllShippingLabelTemplatesList called');
            
            const query = `
                SELECT id, temp_name, file_name 
                FROM dbo.sl_template 
                WHERE active = 1 
                ORDER BY temp_name ASC
            `;
            
            const templates = await db.executeQuery(query);
            
            res.status(200).json({
                success: true,
                message: 'Shipping label templates retrieved successfully',
                data: templates
            });
            
        } catch (error) {
            console.error('❌ Error in getAllShippingLabelTemplatesList:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving shipping label templates',
                error: error.message
            });
        }
    }
}

module.exports = new ShippingLabelTemplateController();