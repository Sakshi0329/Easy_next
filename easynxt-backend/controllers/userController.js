const userModel = require('../models/user.model');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/users/';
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
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed!'));
    }
});

class UserController {
    // Handle file upload
    uploadFile = (req, res, next) => {
        upload.single('profile_image')(req, res, (err) => {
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

async getAllUsers(req, res) {
  try {
    console.log('📝 getAllUsers called');
    
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const showDeleted = req.query.showDeleted === 'true'; // ✅ New parameter

    console.log('📋 Fetching from database with params:', { page, limit, search, showDeleted });
    
    const result = await userModel.getAllUsers(page, limit, { search, showDeleted });
    console.log('✅ Database result:', result);
    
    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: result
    });
    
  } catch (error) {
    console.error('❌ Error in getAllUsers:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving users',
      error: error.message
    });
  }
}

    // Get user by ID
    async getUserById(req, res) {
        try {
            const userId = parseInt(req.params.id);
            
            console.log(`📝 getUserById called for ID: ${userId}`);
            
            const user = await userModel.getUserById(userId);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            res.json({
                success: true,
                message: 'User retrieved successfully',
                data: user
            });
        } catch (error) {
            console.error('❌ Error in getUserById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving user',
                error: error.message
            });
        }
    }

    // Create new user
    async createUser(req, res) {
        console.log('📝 createUser called');
        
        try {
            console.log('📦 Body:', req.body);
            console.log('📎 File:', req.file);

            // Prepare user data
            const userData = {
                fullname: req.body.fullname || '',
                password: req.body.password || '',
                email: req.body.email || '',
                phone: req.body.phone || '',
                address: req.body.address || '',
                city: req.body.city || '',
                pincode: req.body.pincode || '',
                role: req.body.role || '',
                gender: req.body.gender || '',
                ref_by_name: req.body.ref_by_name || '',
                ref_by_phone: req.body.ref_by_phone || '',
                monthly_ctc: req.body.monthly_ctc || '',
                
                // Modules (as JSON string)
                modules: req.body.modules || '',
                submodules: req.body.submodules || '',
                client_id: req.body.client_id || '',
                
                // System fields
                created_by: req.body.created_by || '1',
                modified_by: req.body.modified_by || '1',
                company_id: req.body.company_id || '',
                branch: req.body.branch || '',
                
                // Auto generate username if not provided
                username: req.body.username || req.body.email?.split('@')[0] || ''
            };
            
            // Add file info if uploaded
            if (req.file) {
                userData.profile_image = req.file.filename;
                console.log('📸 Profile image filename:', req.file.filename);
            }
            
            // Check if email already exists
            const existingUser = await userModel.getUserByEmail(userData.email);
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already exists'
                });
            }

            // Create user in database
            console.log('💾 Saving to database...');
            console.log('📤 Data being sent to model:', userData);
            
            const newUser = await userModel.createUser(userData);
            console.log('✅ User saved to database:', newUser);

            res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: newUser
            });

        } catch (error) {
            console.error('❌ Error in createUser:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating user',
                error: error.message
            });
        }
    }

    // Update user
  // Update user - FIXED duplicate column issue
async updateUser(req, res) {
    console.log('📝 updateUser called');
    
    try {
        const userId = parseInt(req.params.id);
        console.log(`📦 Update data for ID: ${userId}`);
        console.log('📦 Body keys:', Object.keys(req.body));
        console.log('📎 File:', req.file);

        // Prepare update data
        const updateData = { ...req.body };
        
        // ✅ FIX: Remove system fields that backend will handle
        delete updateData.modified_by;
        delete updateData.created_by;
        delete updateData.created_on;
        delete updateData.modified_on;
        
        // Add file path if uploaded
        if (req.file) {
            updateData.profile_image = req.file.filename;
            console.log('📸 Profile image updated:', req.file.filename);
        }

        // Handle password - if empty, don't update it
        if (updateData.password === '' || updateData.password === null) {
            delete updateData.password;
            console.log('🔒 Password field removed (keep current)');
        }

        console.log('📤 Data being sent to model:', updateData);
        
        const updatedUser = await userModel.updateUser(userId, updateData);
        
        res.json({
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        });
    } catch (error) {
        console.error('❌ Error in updateUser:', error);
        console.error('❌ Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message,
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
}

    // Delete user
  // Delete user - FIXED
async deleteUser(req, res) {
    try {
        const userId = parseInt(req.params.id);
        
        console.log(`📝 deleteUser called for ID: ${userId}`);
        
        // ✅ FIX: Call the updated model method
        await userModel.deleteUser(userId, '1');
        
        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('❌ Error in deleteUser:', error);
        console.error('❌ Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message,
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
}

    // Get user counts
    async getUserCounts(req, res) {
        try {
            console.log('📝 getUserCounts called');
            
            const counts = await userModel.getUserCounts();
            console.log('✅ Database counts:', counts);
            
            res.json({
                success: true,
                message: 'Counts retrieved successfully',
                data: counts
            });
        } catch (error) {
            console.error('❌ Error in getUserCounts:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving counts',
                error: error.message
            });
        }
    }
}

module.exports = new UserController();