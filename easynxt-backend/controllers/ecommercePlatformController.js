const ecommercePlatformModel = require('../models/ecommercePlatform.model');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/ecommerce-platforms/';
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
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|svg/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed!'));
    }
});

class EcommercePlatformController {
    // Handle file upload
    uploadFile = (req, res, next) => {
        const uploadSingle = upload.single('partner_image');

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

    // Get all ecommerce platforms
    async getAllEcommercePlatforms(req, res) {
        try {
            console.log('📝 getAllEcommercePlatforms called');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            console.log('📋 Fetching from database with params:', { page, limit, search });
            
            const result = await ecommercePlatformModel.getAllEcommercePlatforms(page, limit, search);
            console.log('✅ Database result:', result);
            
            res.status(200).json({
                success: true,
                message: 'Ecommerce platforms retrieved successfully',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error in getAllEcommercePlatforms:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving ecommerce platforms',
                error: error.message
            });
        }
    }

    // Get ecommerce platform by ID
    async getEcommercePlatformById(req, res) {
        try {
            const platformId = parseInt(req.params.id);
            
            console.log(`📝 getEcommercePlatformById called for ID: ${platformId}`);
            
            const platform = await ecommercePlatformModel.getEcommercePlatformById(platformId);
            
            if (!platform) {
                return res.status(404).json({
                    success: false,
                    message: 'Ecommerce platform not found'
                });
            }
            
            res.json({
                success: true,
                message: 'Ecommerce platform retrieved successfully',
                data: platform
            });
        } catch (error) {
            console.error('❌ Error in getEcommercePlatformById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving ecommerce platform',
                error: error.message
            });
        }
    }

    // Create ecommerce platform
    async createEcommercePlatform(req, res) {
        console.log('📝 createEcommercePlatform called');
        
        try {
            console.log('📦 Body:', req.body);
            console.log('📎 File:', req.file);

            // Validate required fields
            if (!req.body.platform_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Ecommerce Platform Name is required'
                });
            }

            // Check if platform name already exists
            const existingPlatform = await ecommercePlatformModel.getEcommercePlatformByName(req.body.platform_name);
            if (existingPlatform) {
                return res.status(400).json({
                    success: false,
                    message: 'Ecommerce Platform name already exists'
                });
            }

            // Prepare platform data
            const platformData = {
                platform_name: req.body.platform_name || '',
                partner_image: req.file ? req.file.filename : '',
                created_by: req.body.created_by || '1',
                modified_by: req.body.modified_by || '1'
            };

            // Create platform in database
            console.log('💾 Saving to database...');
            const newPlatform = await ecommercePlatformModel.createEcommercePlatform(platformData);
            console.log('✅ Ecommerce platform saved to database:', newPlatform);

            res.status(201).json({
                success: true,
                message: 'Ecommerce platform created successfully',
                data: newPlatform
            });

        } catch (error) {
            console.error('❌ Error in createEcommercePlatform:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating ecommerce platform',
                error: error.message
            });
        }
    }

    // Update ecommerce platform
    async updateEcommercePlatform(req, res) {
        console.log('📝 updateEcommercePlatform called');
        
        try {
            const platformId = parseInt(req.params.id);
            console.log(`📦 Update data for ID: ${platformId}`, req.body);
            console.log('📎 File:', req.file);

            // Validate required fields
            if (!req.body.platform_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Ecommerce Platform Name is required'
                });
            }

            // Prepare update data
            const updateData = {
                platform_name: req.body.platform_name || '',
                modified_by: '1'
            };

            // Add file if uploaded
            if (req.file) {
                updateData.partner_image = req.file.filename;
            }

            console.log('📤 Data being sent to model:', updateData);
            
            const updatedPlatform = await ecommercePlatformModel.updateEcommercePlatform(platformId, updateData);
            
            res.json({
                success: true,
                message: 'Ecommerce platform updated successfully',
                data: updatedPlatform
            });
        } catch (error) {
            console.error('❌ Error in updateEcommercePlatform:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating ecommerce platform',
                error: error.message
            });
        }
    }

    // Delete ecommerce platform
    async deleteEcommercePlatform(req, res) {
        try {
            const platformId = parseInt(req.params.id);
            
            console.log(`📝 deleteEcommercePlatform called for ID: ${platformId}`);
            
            await ecommercePlatformModel.deleteEcommercePlatform(platformId, '1');
            
            res.json({
                success: true,
                message: 'Ecommerce platform deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteEcommercePlatform:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting ecommerce platform',
                error: error.message
            });
        }
    }

    // Get all ecommerce platforms without pagination (for dropdowns)
    async getAllEcommercePlatformsList(req, res) {
        try {
            console.log('📝 getAllEcommercePlatformsList called');
            
            const query = `
                SELECT id, platform_name, partner_image 
                FROM dbo.ecommerce_platform 
                WHERE active = 1 
                ORDER BY platform_name ASC
            `;
            
            const platforms = await db.executeQuery(query);
            
            res.status(200).json({
                success: true,
                message: 'Ecommerce platforms retrieved successfully',
                data: platforms
            });
            
        } catch (error) {
            console.error('❌ Error in getAllEcommercePlatformsList:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving ecommerce platforms',
                error: error.message
            });
        }
    }
}

module.exports = new EcommercePlatformController();