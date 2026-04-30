const db = require('../config/database');
const sql = require('mssql');

class EcommercePlatform {
    constructor() {
        this.tableName = 'dbo.ecommerce_platform';
    }

    // Get all ecommerce platforms with pagination
    async getAllEcommercePlatforms(page = 1, limit = 10, search = '') {
        try {
            const offset = (page - 1) * limit;
            let whereClause = 'WHERE active = 1';
            const params = [];

            if (search) {
                whereClause += ' AND (platform_name LIKE @search)';
                params.push({ name: 'search', type: sql.VarChar, value: `%${search}%` });
            }

            const query = `
                SELECT 
                    id,
                    platform_name,
                    partner_image,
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

            const platforms = await db.executeQuery(query, params);

            // Get total count
            const countQuery = `
                SELECT COUNT(*) as total FROM ${this.tableName}
                ${whereClause}
            `;
            const countResult = await db.executeQuery(countQuery, params.filter(p => p.name !== 'offset' && p.name !== 'limit'));

            return {
                platforms,
                total: countResult[0].total,
                page,
                limit,
                totalPages: Math.ceil(countResult[0].total / limit)
            };
        } catch (error) {
            throw error;
        }
    }

    // Get ecommerce platform by ID
    async getEcommercePlatformById(id) {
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

    // Get ecommerce platform by name
    async getEcommercePlatformByName(platform_name) {
        try {
            const query = `
                SELECT * FROM ${this.tableName} 
                WHERE platform_name = @platform_name AND active = 1
            `;
            const params = [
                { name: 'platform_name', type: sql.VarChar, value: platform_name }
            ];
            const result = await db.executeQuery(query, params);
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Create ecommerce platform
    async createEcommercePlatform(platformData) {
        try {
            console.log('🔍 Inserting ecommerce platform data:', platformData);
            
            const query = `
                INSERT INTO ${this.tableName} (
                    platform_name,
                    partner_image,
                    active,
                    created_by,
                    created_on,
                    modified_by,
                    modified_on
                ) VALUES (
                    @platform_name,
                    @partner_image,
                    1,
                    @created_by,
                    GETDATE(),
                    @modified_by,
                    GETDATE()
                );
                SELECT SCOPE_IDENTITY() as id;
            `;

            const params = [
                { name: 'platform_name', type: sql.VarChar(200), value: platformData.platform_name || '' },
                { name: 'partner_image', type: sql.VarChar(500), value: platformData.partner_image || '' },
                { name: 'created_by', type: sql.VarChar(100), value: platformData.created_by || '1' },
                { name: 'modified_by', type: sql.VarChar(100), value: platformData.modified_by || '1' }
            ];

            console.log('🔍 Query params:', params);
            
            const result = await db.executeQuery(query, params);
            console.log('✅ Insert result:', result);
            
            return { 
                id: result[0].id,
                platform_name: platformData.platform_name,
                partner_image: platformData.partner_image,
                active: 1,
                created_by: platformData.created_by,
                modified_by: platformData.modified_by
            };
        } catch (error) {
            console.error('❌ Error in createEcommercePlatform model:', error);
            throw error;
        }
    }

    // Update ecommerce platform
    async updateEcommercePlatform(id, platformData) {
        try {
            let setClause = 'platform_name = @platform_name, modified_by = @modified_by, modified_on = GETDATE()';
            const params = [
                { name: 'platform_name', type: sql.VarChar(200), value: platformData.platform_name || '' },
                { name: 'modified_by', type: sql.VarChar(100), value: platformData.modified_by || '1' },
                { name: 'id', type: sql.Int, value: id }
            ];

            // Add partner_image if provided
            if (platformData.partner_image !== undefined) {
                setClause += ', partner_image = @partner_image';
                params.splice(2, 0, { 
                    name: 'partner_image', 
                    type: sql.VarChar(500), 
                    value: platformData.partner_image || '' 
                });
            }

            const query = `
                UPDATE ${this.tableName}
                SET ${setClause}
                WHERE id = @id AND active = 1
            `;

            await db.executeQuery(query, params);
            return this.getEcommercePlatformById(id);
        } catch (error) {
            throw error;
        }
    }

    // Delete ecommerce platform (soft delete)
    async deleteEcommercePlatform(id, disabledBy = '1') {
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

module.exports = new EcommercePlatform();