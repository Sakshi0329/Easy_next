const db = require('../config/database');
const sql = require('mssql');

class RoleMaster {
    constructor() {
        this.tableName = 'dbo.role_master';
    }

    // Get all roles with pagination
    async getAllRoles(page = 1, limit = 10, search = '') {
        try {
            const offset = (page - 1) * limit;
            let whereClause = 'WHERE active = 1';
            const params = [];

            if (search) {
                whereClause += ' AND (role_name LIKE @search)';
                params.push({ name: 'search', type: sql.VarChar, value: `%${search}%` });
            }

            const query = `
                SELECT 
                    id,
                    role_name,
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

            const roles = await db.executeQuery(query, params);

            // Get total count
            const countQuery = `
                SELECT COUNT(*) as total FROM ${this.tableName}
                ${whereClause}
            `;
            const countResult = await db.executeQuery(countQuery, params.filter(p => p.name !== 'offset' && p.name !== 'limit'));

            return {
                roles,
                total: countResult[0].total,
                page,
                limit,
                totalPages: Math.ceil(countResult[0].total / limit)
            };
        } catch (error) {
            throw error;
        }
    }

    // Get role by ID
    async getRoleById(id) {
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

    // Get role by name
    async getRoleByName(role_name) {
        try {
            const query = `
                SELECT * FROM ${this.tableName} 
                WHERE role_name = @role_name AND active = 1
            `;
            const params = [
                { name: 'role_name', type: sql.VarChar, value: role_name }
            ];
            const result = await db.executeQuery(query, params);
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Create role
    async createRole(roleData) {
        try {
            console.log('🔍 Inserting role data:', roleData);
            
            const query = `
                INSERT INTO ${this.tableName} (
                    role_name,
                    active,
                    created_by,
                    created_on,
                    modified_by,
                    modified_on
                ) VALUES (
                    @role_name,
                    1,
                    @created_by,
                    GETDATE(),
                    @modified_by,
                    GETDATE()
                );
                SELECT SCOPE_IDENTITY() as id;
            `;

            const params = [
                { name: 'role_name', type: sql.VarChar(100), value: roleData.role_name || '' },
                { name: 'created_by', type: sql.VarChar(100), value: roleData.created_by || '1' },
                { name: 'modified_by', type: sql.VarChar(100), value: roleData.modified_by || '1' }
            ];

            console.log('🔍 Query params:', params);
            
            const result = await db.executeQuery(query, params);
            console.log('✅ Insert result:', result);
            
            return { 
                id: result[0].id,
                role_name: roleData.role_name,
                active: 1,
                created_by: roleData.created_by,
                modified_by: roleData.modified_by
            };
        } catch (error) {
            console.error('❌ Error in createRole model:', error);
            throw error;
        }
    }

    // Update role
    async updateRole(id, roleData) {
        try {
            const query = `
                UPDATE ${this.tableName}
                SET 
                    role_name = @role_name,
                    modified_by = @modified_by,
                    modified_on = GETDATE()
                WHERE id = @id AND active = 1
            `;

            const params = [
                { name: 'role_name', type: sql.VarChar(100), value: roleData.role_name || '' },
                { name: 'modified_by', type: sql.VarChar(100), value: roleData.modified_by || '1' },
                { name: 'id', type: sql.Int, value: id }
            ];

            await db.executeQuery(query, params);
            return this.getRoleById(id);
        } catch (error) {
            throw error;
        }
    }

    // Delete role (soft delete)
    async deleteRole(id, disabledBy = '1') {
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
}

module.exports = new RoleMaster();