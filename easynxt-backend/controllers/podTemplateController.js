const podTemplateModel = require('../models/podTemplate.model');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/pod-templates/';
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
        const filetypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image, PDF and document files are allowed!'));
    }
});

class PODTemplateController {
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

    // Get all POD templates
    async getAllPODTemplates(req, res) {
        try {
            console.log('📝 getAllPODTemplates called');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            console.log('📋 Fetching from database with params:', { page, limit, search });
            
            const result = await podTemplateModel.getAllPODTemplates(page, limit, search);
            console.log('✅ Database result:', result);
            
            res.status(200).json({
                success: true,
                message: 'POD templates retrieved successfully',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error in getAllPODTemplates:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving POD templates',
                error: error.message
            });
        }
    }

    // Get POD template by ID
    async getPODTemplateById(req, res) {
        try {
            const templateId = parseInt(req.params.id);
            
            console.log(`📝 getPODTemplateById called for ID: ${templateId}`);
            
            const template = await podTemplateModel.getPODTemplateById(templateId);
            
            if (!template) {
                return res.status(404).json({
                    success: false,
                    message: 'POD template not found'
                });
            }
            
            res.json({
                success: true,
                message: 'POD template retrieved successfully',
                data: template
            });
        } catch (error) {
            console.error('❌ Error in getPODTemplateById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving POD template',
                error: error.message
            });
        }
    }

    // Create POD template
    async createPODTemplate(req, res) {
        console.log('📝 createPODTemplate called');
        
        try {
            console.log('📦 Body:', req.body);
            console.log('📎 File:', req.file);

            // Validate required fields
            if (!req.body.temp_name || !req.body.width || !req.body.height || 
                !req.body.font_size || !req.body.font_color || !req.body.font_family) {
                return res.status(400).json({
                    success: false,
                    message: 'All required fields must be filled'
                });
            }

            // Check if template name already exists
            const existingTemplate = await podTemplateModel.getPODTemplateByName(req.body.temp_name);
            if (existingTemplate) {
                return res.status(400).json({
                    success: false,
                    message: 'Template name already exists'
                });
            }

            // Prepare template data
            const templateData = {
                temp_name: req.body.temp_name || '',
                width: req.body.width || '',
                height: req.body.height || '',
                font_size: req.body.font_size || '',
                font_color: req.body.font_color || '#000000',
                font_family: req.body.font_family || '',
                disp_cha_part: req.body.disp_cha_part === 'true' || req.body.disp_cha_part === true,
                disp_ref_no: req.body.disp_ref_no === 'true' || req.body.disp_ref_no === true,
                choose_img: req.file ? req.file.filename : '',
                created_by: req.body.created_by || '1',
                modified_by: req.body.modified_by || '1'
            };

            // Create template in database
            console.log('💾 Saving to database...');
            const newTemplate = await podTemplateModel.createPODTemplate(templateData);
            console.log('✅ POD template saved to database:', newTemplate);

            res.status(201).json({
                success: true,
                message: 'POD template created successfully',
                data: newTemplate
            });

        } catch (error) {
            console.error('❌ Error in createPODTemplate:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating POD template',
                error: error.message
            });
        }
    }

    // Update POD template
    async updatePODTemplate(req, res) {
        console.log('📝 updatePODTemplate called');
        
        try {
            const templateId = parseInt(req.params.id);
            console.log(`📦 Update data for ID: ${templateId}`, req.body);
            console.log('📎 File:', req.file);

            // Validate required fields
            if (!req.body.temp_name || !req.body.width || !req.body.height || 
                !req.body.font_size || !req.body.font_color || !req.body.font_family) {
                return res.status(400).json({
                    success: false,
                    message: 'All required fields must be filled'
                });
            }

            // Prepare update data
            const updateData = {
                temp_name: req.body.temp_name || '',
                width: req.body.width || '',
                height: req.body.height || '',
                font_size: req.body.font_size || '',
                font_color: req.body.font_color || '#000000',
                font_family: req.body.font_family || '',
                disp_cha_part: req.body.disp_cha_part === 'true' || req.body.disp_cha_part === true,
                disp_ref_no: req.body.disp_ref_no === 'true' || req.body.disp_ref_no === true,
                modified_by: '1'
            };

            // Add file if uploaded
            if (req.file) {
                updateData.choose_img = req.file.filename;
            }

            console.log('📤 Data being sent to model:', updateData);
            
            const updatedTemplate = await podTemplateModel.updatePODTemplate(templateId, updateData);
            
            res.json({
                success: true,
                message: 'POD template updated successfully',
                data: updatedTemplate
            });
        } catch (error) {
            console.error('❌ Error in updatePODTemplate:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating POD template',
                error: error.message
            });
        }
    }

    // Delete POD template
    async deletePODTemplate(req, res) {
        try {
            const templateId = parseInt(req.params.id);
            
            console.log(`📝 deletePODTemplate called for ID: ${templateId}`);
            
            await podTemplateModel.deletePODTemplate(templateId, '1');
            
            res.json({
                success: true,
                message: 'POD template deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deletePODTemplate:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting POD template',
                error: error.message
            });
        }
    }

    // Delete multiple POD templates
    async deleteMultiplePODTemplates(req, res) {
        try {
            const { ids } = req.body;
            
            if (!ids || !Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No template IDs provided'
                });
            }
            
            console.log(`📝 deleteMultiplePODTemplates called for IDs: ${ids}`);
            
            await podTemplateModel.deleteMultiplePODTemplates(ids, '1');
            
            res.json({
                success: true,
                message: 'POD templates deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteMultiplePODTemplates:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting POD templates',
                error: error.message
            });
        }
    }

    // Get all POD templates without pagination (for dropdowns)
    async getAllPODTemplatesList(req, res) {
        try {
            console.log('📝 getAllPODTemplatesList called');
            
            const query = `
                SELECT id, temp_name, width, height 
                FROM dbo.pod_template 
                WHERE active = 1 
                ORDER BY temp_name ASC
            `;
            
            const templates = await db.executeQuery(query);
            
            res.status(200).json({
                success: true,
                message: 'POD templates retrieved successfully',
                data: templates
            });
            
        } catch (error) {
            console.error('❌ Error in getAllPODTemplatesList:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving POD templates',
                error: error.message
            });
        }
    }
}

module.exports = new PODTemplateController();