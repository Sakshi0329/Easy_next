const serviceTypeModel = require('../models/serviceType.model');

class ServiceTypeController {
    // Get all service types
    async getAllServiceTypes(req, res) {
        try {
            console.log('📝 getAllServiceTypes called');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            console.log('📋 Fetching from database with params:', { page, limit, search });
            
            const result = await serviceTypeModel.getAllServiceTypes(page, limit, search);
            console.log('✅ Database result:', result);
            
            res.status(200).json({
                success: true,
                message: 'Service types retrieved successfully',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error in getAllServiceTypes:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving service types',
                error: error.message
            });
        }
    }

    // Get service type by ID
    async getServiceTypeById(req, res) {
        try {
            const serviceTypeId = parseInt(req.params.id);
            
            console.log(`📝 getServiceTypeById called for ID: ${serviceTypeId}`);
            
            const serviceType = await serviceTypeModel.getServiceTypeById(serviceTypeId);
            
            if (!serviceType) {
                return res.status(404).json({
                    success: false,
                    message: 'Service type not found'
                });
            }
            
            res.json({
                success: true,
                message: 'Service type retrieved successfully',
                data: serviceType
            });
        } catch (error) {
            console.error('❌ Error in getServiceTypeById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving service type',
                error: error.message
            });
        }
    }

    // Create service type
    async createServiceType(req, res) {
        console.log('📝 createServiceType called');
        
        try {
            console.log('📦 Body:', req.body);

            // Validate required fields
            if (!req.body.service_name || !req.body.service_code) {
                return res.status(400).json({
                    success: false,
                    message: 'Service name and service code are required'
                });
            }

            // Check if service code already exists
            const existingService = await serviceTypeModel.getServiceTypeByCode(req.body.service_code);
            if (existingService) {
                return res.status(400).json({
                    success: false,
                    message: 'Service code already exists'
                });
            }

            // Prepare service type data
            const serviceTypeData = {
                service_name: req.body.service_name || '',
                service_code: req.body.service_code || '',
                created_by: req.body.created_by || '1',
                modified_by: req.body.modified_by || '1'
            };

            // Create service type in database
            console.log('💾 Saving to database...');
            const newServiceType = await serviceTypeModel.createServiceType(serviceTypeData);
            console.log('✅ Service type saved to database:', newServiceType);

            res.status(201).json({
                success: true,
                message: 'Service type created successfully',
                data: newServiceType
            });

        } catch (error) {
            console.error('❌ Error in createServiceType:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating service type',
                error: error.message
            });
        }
    }

    // Update service type
    async updateServiceType(req, res) {
        console.log('📝 updateServiceType called');
        
        try {
            const serviceTypeId = parseInt(req.params.id);
            console.log(`📦 Update data for ID: ${serviceTypeId}`, req.body);

            // Validate required fields
            if (!req.body.service_name || !req.body.service_code) {
                return res.status(400).json({
                    success: false,
                    message: 'Service name and service code are required'
                });
            }

            // Check if service code already exists for another service type
            const isCodeExists = await serviceTypeModel.isServiceCodeExists(req.body.service_code, serviceTypeId);
            if (isCodeExists) {
                return res.status(400).json({
                    success: false,
                    message: 'Service code already exists for another service type'
                });
            }

            // Prepare update data
            const updateData = {
                service_name: req.body.service_name || '',
                service_code: req.body.service_code || '',
                modified_by: '1'
            };

            console.log('📤 Data being sent to model:', updateData);
            
            const updatedServiceType = await serviceTypeModel.updateServiceType(serviceTypeId, updateData);
            
            res.json({
                success: true,
                message: 'Service type updated successfully',
                data: updatedServiceType
            });
        } catch (error) {
            console.error('❌ Error in updateServiceType:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating service type',
                error: error.message
            });
        }
    }

    // Delete service type
    async deleteServiceType(req, res) {
        try {
            const serviceTypeId = parseInt(req.params.id);
            
            console.log(`📝 deleteServiceType called for ID: ${serviceTypeId}`);
            
            await serviceTypeModel.deleteServiceType(serviceTypeId, '1');
            
            res.json({
                success: true,
                message: 'Service type deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteServiceType:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting service type',
                error: error.message
            });
        }
    }

    // Get all service types without pagination (for dropdowns)
    async getAllServiceTypesList(req, res) {
        try {
            console.log('📝 getAllServiceTypesList called');
            
            const query = `
                SELECT id, service_name, service_code 
                FROM dbo.service_type 
                WHERE active = 1 
                ORDER BY service_name ASC
            `;
            
            const serviceTypes = await db.executeQuery(query);
            
            res.status(200).json({
                success: true,
                message: 'Service types retrieved successfully',
                data: serviceTypes
            });
            
        } catch (error) {
            console.error('❌ Error in getAllServiceTypesList:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving service types',
                error: error.message
            });
        }
    }
}

module.exports = new ServiceTypeController();