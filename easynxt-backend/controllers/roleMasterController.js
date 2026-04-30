const roleMasterModel = require('../models/roleMaster.model');

class RoleMasterController {
    // Get all roles
    async getAllRoles(req, res) {
        try {
            console.log('📝 getAllRoles called');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            console.log('📋 Fetching from database with params:', { page, limit, search });
            
            const result = await roleMasterModel.getAllRoles(page, limit, search);
            console.log('✅ Database result:', result);
            
            res.status(200).json({
                success: true,
                message: 'Roles retrieved successfully',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error in getAllRoles:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving roles',
                error: error.message
            });
        }
    }

    // Get role by ID
    async getRoleById(req, res) {
        try {
            const roleId = parseInt(req.params.id);
            
            console.log(`📝 getRoleById called for ID: ${roleId}`);
            
            const role = await roleMasterModel.getRoleById(roleId);
            
            if (!role) {
                return res.status(404).json({
                    success: false,
                    message: 'Role not found'
                });
            }
            
            res.json({
                success: true,
                message: 'Role retrieved successfully',
                data: role
            });
        } catch (error) {
            console.error('❌ Error in getRoleById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving role',
                error: error.message
            });
        }
    }

    // Create role
    async createRole(req, res) {
        console.log('📝 createRole called');
        
        try {
            console.log('📦 Body:', req.body);

            // Validate required fields
            if (!req.body.role_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Role Name is required'
                });
            }

            // Check if role name already exists
            const existingRole = await roleMasterModel.getRoleByName(req.body.role_name);
            if (existingRole) {
                return res.status(400).json({
                    success: false,
                    message: 'Role name already exists'
                });
            }

            // Prepare role data
            const roleData = {
                role_name: req.body.role_name || '',
                created_by: req.body.created_by || '1',
                modified_by: req.body.modified_by || '1'
            };

            // Create role in database
            console.log('💾 Saving to database...');
            const newRole = await roleMasterModel.createRole(roleData);
            console.log('✅ Role saved to database:', newRole);

            res.status(201).json({
                success: true,
                message: 'Role created successfully',
                data: newRole
            });

        } catch (error) {
            console.error('❌ Error in createRole:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating role',
                error: error.message
            });
        }
    }

    // Update role
    async updateRole(req, res) {
        console.log('📝 updateRole called');
        
        try {
            const roleId = parseInt(req.params.id);
            console.log(`📦 Update data for ID: ${roleId}`, req.body);

            // Validate required fields
            if (!req.body.role_name) {
                return res.status(400).json({
                    success: false,
                    message: 'Role Name is required'
                });
            }

            // Check if role name already exists for another role
            const existingRole = await roleMasterModel.getRoleByName(req.body.role_name);
            if (existingRole && existingRole.id !== roleId) {
                return res.status(400).json({
                    success: false,
                    message: 'Role name already exists'
                });
            }

            // Prepare update data
            const updateData = {
                role_name: req.body.role_name || '',
                modified_by: '1'
            };

            console.log('📤 Data being sent to model:', updateData);
            
            const updatedRole = await roleMasterModel.updateRole(roleId, updateData);
            
            res.json({
                success: true,
                message: 'Role updated successfully',
                data: updatedRole
            });
        } catch (error) {
            console.error('❌ Error in updateRole:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating role',
                error: error.message
            });
        }
    }

    // Delete role
    async deleteRole(req, res) {
        try {
            const roleId = parseInt(req.params.id);
            
            console.log(`📝 deleteRole called for ID: ${roleId}`);
            
            await roleMasterModel.deleteRole(roleId, '1');
            
            res.json({
                success: true,
                message: 'Role deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteRole:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting role',
                error: error.message
            });
        }
    }

    // Get all roles without pagination (for dropdowns)
    async getAllRolesList(req, res) {
        try {
            console.log('📝 getAllRolesList called');
            
            const query = `
                SELECT id, role_name
                FROM dbo.role_master 
                WHERE active = 1 
                ORDER BY role_name ASC
            `;
            
            const roles = await db.executeQuery(query);
            
            res.status(200).json({
                success: true,
                message: 'Roles retrieved successfully',
                data: roles
            });
            
        } catch (error) {
            console.error('❌ Error in getAllRolesList:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving roles',
                error: error.message
            });
        }
    }
}

module.exports = new RoleMasterController();