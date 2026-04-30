const db = require('../config/database');
const sql = require('mssql');

class ServiceType {
    constructor() {
        this.tableName = 'dbo.service_type';
    }

    // Get all service types with pagination
    async getAllServiceTypes(page = 1, limit = 10, search = '') {
        try {
            const offset = (page - 1) * limit;
            let whereClause = 'WHERE active = 1';
            const params = [];

            if (search) {
                whereClause += ' AND (service_name LIKE @search OR service_code LIKE @search)';
                params.push({ name: 'search', type: sql.VarChar, value: `%${search}%` });
            }

            const query = `
                SELECT 
                    id,
                    service_name,
                    service_code,
                    active,
                    created_by,
                    created_on,
                    modified_by,
                    modified_on,
                    disabled_by,
                    disabled_on
                FROM ${this.tableName}
                ${whereClause}
                ORDER BY id DESC
                OFFSET @offset ROWS
                FETCH NEXT @limit ROWS ONLY;
            `;

            params.push(
                { name: 'offset', type: sql.Int, value: offset },
                { name: 'limit', type: sql.Int, value: limit }
            );

            const serviceTypes = await db.executeQuery(query, params);

            // Get total count
            const countQuery = `
                SELECT COUNT(*) as total FROM ${this.tableName}
                ${whereClause}
            `;
            const countResult = await db.executeQuery(countQuery, params.filter(p => p.name !== 'offset' && p.name !== 'limit'));

            return {
                serviceTypes,
                total: countResult[0].total,
                page,
                limit,
                totalPages: Math.ceil(countResult[0].total / limit)
            };
        } catch (error) {
            throw error;
        }
    }

    // Get service type by ID
    async getServiceTypeById(id) {
        try {
            const query = `
                SELECT * FROM ${this.tableName} 
                WHERE id = @id AND active = 1
            `;
            const params = [
                { name: 'id', type: sql.Int, value: id }
            ];
            const result = await db.executeQuery(query, params);
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Get service type by service_code
    async getServiceTypeByCode(service_code) {
        try {
            const query = `
                SELECT * FROM ${this.tableName} 
                WHERE service_code = @service_code AND active = 1
            `;
            const params = [
                { name: 'service_code', type: sql.VarChar, value: service_code }
            ];
            const result = await db.executeQuery(query, params);
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Create service type
    async createServiceType(serviceTypeData) {
        try {
            console.log('🔍 Inserting service type data:', serviceTypeData);
            
            const query = `
                INSERT INTO ${this.tableName} (
                    service_name,
                    service_code,
                    active,
                    created_by,
                    created_on,
                    modified_by,
                    modified_on
                ) VALUES (
                    @service_name,
                    @service_code,
                    1,
                    @created_by,
                    GETDATE(),
                    @modified_by,
                    GETDATE()
                );
                SELECT SCOPE_IDENTITY() as id;
            `;

            const params = [
                { name: 'service_name', type: sql.VarChar(200), value: serviceTypeData.service_name || '' },
                { name: 'service_code', type: sql.VarChar(50), value: serviceTypeData.service_code || '' },
                { name: 'created_by', type: sql.VarChar(100), value: serviceTypeData.created_by || '1' },
                { name: 'modified_by', type: sql.VarChar(100), value: serviceTypeData.modified_by || '1' }
            ];

            console.log('🔍 Query params:', params);
            
            const result = await db.executeQuery(query, params);
            console.log('✅ Insert result:', result);
            
            return { 
                id: result[0].id, 
                service_name: serviceTypeData.service_name,
                service_code: serviceTypeData.service_code,
                active: 1,
                created_by: serviceTypeData.created_by,
                modified_by: serviceTypeData.modified_by
            };
        } catch (error) {
            console.error('❌ Error in createServiceType model:', error);
            throw error;
        }
    }

    // Update service type
    async updateServiceType(id, serviceTypeData) {
        try {
            const query = `
                UPDATE ${this.tableName}
                SET 
                    service_name = @service_name,
                    service_code = @service_code,
                    modified_by = @modified_by,
                    modified_on = GETDATE()
                WHERE id = @id AND active = 1
            `;

            const params = [
                { name: 'service_name', type: sql.VarChar(200), value: serviceTypeData.service_name || '' },
                { name: 'service_code', type: sql.VarChar(50), value: serviceTypeData.service_code || '' },
                { name: 'modified_by', type: sql.VarChar(100), value: serviceTypeData.modified_by || '1' },
                { name: 'id', type: sql.Int, value: id }
            ];

            await db.executeQuery(query, params);
            return this.getServiceTypeById(id);
        } catch (error) {
            throw error;
        }
    }

    // Delete service type (soft delete)
    async deleteServiceType(id, disabledBy = '1') {
        try {
            const query = `
                UPDATE ${this.tableName}
                SET active = 0, disabled_by = @disabled_by, disabled_on = GETDATE()
                WHERE id = @id
            `;
            const params = [
                { name: 'id', type: sql.Int, value: id },
                { name: 'disabled_by', type: sql.VarChar(100), value: disabledBy }
            ];
            await db.executeQuery(query, params);
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Check if service code already exists (for validation)
    async isServiceCodeExists(service_code, excludeId = null) {
        try {
            let query = `SELECT COUNT(*) as count FROM ${this.tableName} WHERE service_code = @service_code AND active = 1`;
            const params = [
                { name: 'service_code', type: sql.VarChar, value: service_code }
            ];

            if (excludeId) {
                query += ' AND id != @excludeId';
                params.push({ name: 'excludeId', type: sql.Int, value: excludeId });
            }

            const result = await db.executeQuery(query, params);
            return result[0].count > 0;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new ServiceType();