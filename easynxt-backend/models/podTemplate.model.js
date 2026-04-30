const db = require('../config/database');
const sql = require('mssql');

class PODTemplate {
    constructor() {
        this.tableName = 'dbo.pod_template';
    }

    // Get all POD templates with pagination
    async getAllPODTemplates(page = 1, limit = 10, search = '') {
        try {
            const offset = (page - 1) * limit;
            let whereClause = 'WHERE active = 1';
            const params = [];

            if (search) {
                whereClause += ' AND (temp_name LIKE @search)';
                params.push({ name: 'search', type: sql.VarChar, value: `%${search}%` });
            }

            const query = `
                SELECT 
                    id,
                    temp_name,
                    width,
                    height,
                    font_size,
                    font_color,
                    font_family,
                    disp_cha_part,
                    disp_ref_no,
                    choose_img,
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

            const templates = await db.executeQuery(query, params);

            // Get total count
            const countQuery = `
                SELECT COUNT(*) as total FROM ${this.tableName}
                ${whereClause}
            `;
            const countResult = await db.executeQuery(countQuery, params.filter(p => p.name !== 'offset' && p.name !== 'limit'));

            return {
                templates,
                total: countResult[0].total,
                page,
                limit,
                totalPages: Math.ceil(countResult[0].total / limit)
            };
        } catch (error) {
            throw error;
        }
    }

    // Get POD template by ID
    async getPODTemplateById(id) {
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

    // Get POD template by name
    async getPODTemplateByName(temp_name) {
        try {
            const query = `
                SELECT * FROM ${this.tableName} 
                WHERE temp_name = @temp_name AND active = 1
            `;
            const params = [
                { name: 'temp_name', type: sql.VarChar, value: temp_name }
            ];
            const result = await db.executeQuery(query, params);
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Create POD template
    async createPODTemplate(templateData) {
        try {
            console.log('🔍 Inserting POD template data:', templateData);
            
            const query = `
                INSERT INTO ${this.tableName} (
                    temp_name,
                    width,
                    height,
                    font_size,
                    font_color,
                    font_family,
                    disp_cha_part,
                    disp_ref_no,
                    choose_img,
                    active,
                    created_by,
                    created_on,
                    modified_by,
                    modified_on
                ) VALUES (
                    @temp_name,
                    @width,
                    @height,
                    @font_size,
                    @font_color,
                    @font_family,
                    @disp_cha_part,
                    @disp_ref_no,
                    @choose_img,
                    1,
                    @created_by,
                    GETDATE(),
                    @modified_by,
                    GETDATE()
                );
                SELECT SCOPE_IDENTITY() as id;
            `;

            const params = [
                { name: 'temp_name', type: sql.VarChar(200), value: templateData.temp_name || '' },
                { name: 'width', type: sql.VarChar(50), value: templateData.width || '' },
                { name: 'height', type: sql.VarChar(50), value: templateData.height || '' },
                { name: 'font_size', type: sql.VarChar(50), value: templateData.font_size || '' },
                { name: 'font_color', type: sql.VarChar(50), value: templateData.font_color || '#000000' },
                { name: 'font_family', type: sql.VarChar(100), value: templateData.font_family || '' },
                { name: 'disp_cha_part', type: sql.Bit, value: templateData.disp_cha_part ? 1 : 0 },
                { name: 'disp_ref_no', type: sql.Bit, value: templateData.disp_ref_no ? 1 : 0 },
                { name: 'choose_img', type: sql.VarChar(500), value: templateData.choose_img || '' },
                { name: 'created_by', type: sql.VarChar(100), value: templateData.created_by || '1' },
                { name: 'modified_by', type: sql.VarChar(100), value: templateData.modified_by || '1' }
            ];

            console.log('🔍 Query params:', params);
            
            const result = await db.executeQuery(query, params);
            console.log('✅ Insert result:', result);
            
            return { 
                id: result[0].id,
                ...templateData,
                active: 1,
                created_by: templateData.created_by,
                modified_by: templateData.modified_by
            };
        } catch (error) {
            console.error('❌ Error in createPODTemplate model:', error);
            throw error;
        }
    }

    // Update POD template
    async updatePODTemplate(id, templateData) {
        try {
            const query = `
                UPDATE ${this.tableName}
                SET 
                    temp_name = @temp_name,
                    width = @width,
                    height = @height,
                    font_size = @font_size,
                    font_color = @font_color,
                    font_family = @font_family,
                    disp_cha_part = @disp_cha_part,
                    disp_ref_no = @disp_ref_no,
                    choose_img = @choose_img,
                    modified_by = @modified_by,
                    modified_on = GETDATE()
                WHERE id = @id AND active = 1
            `;

            const params = [
                { name: 'temp_name', type: sql.VarChar(200), value: templateData.temp_name || '' },
                { name: 'width', type: sql.VarChar(50), value: templateData.width || '' },
                { name: 'height', type: sql.VarChar(50), value: templateData.height || '' },
                { name: 'font_size', type: sql.VarChar(50), value: templateData.font_size || '' },
                { name: 'font_color', type: sql.VarChar(50), value: templateData.font_color || '#000000' },
                { name: 'font_family', type: sql.VarChar(100), value: templateData.font_family || '' },
                { name: 'disp_cha_part', type: sql.Bit, value: templateData.disp_cha_part ? 1 : 0 },
                { name: 'disp_ref_no', type: sql.Bit, value: templateData.disp_ref_no ? 1 : 0 },
                { name: 'choose_img', type: sql.VarChar(500), value: templateData.choose_img || '' },
                { name: 'modified_by', type: sql.VarChar(100), value: templateData.modified_by || '1' },
                { name: 'id', type: sql.Int, value: id }
            ];

            await db.executeQuery(query, params);
            return this.getPODTemplateById(id);
        } catch (error) {
            throw error;
        }
    }

    // Delete POD template (soft delete)
    async deletePODTemplate(id, disabledBy = '1') {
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

    // Delete multiple POD templates
    async deleteMultiplePODTemplates(ids, disabledBy = '1') {
        try {
            const idList = ids.join(',');
            const query = `
                UPDATE ${this.tableName}
                SET active = 0, disabled_by = @disabled_by, disabled_on = GETDATE()
                WHERE id IN (${idList})
            `;
            const params = [
                { name: 'disabled_by', type: sql.VarChar(100), value: disabledBy }
            ];
            await db.executeQuery(query, params);
            return true;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new PODTemplate();