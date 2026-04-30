const db = require('../config/database');
const sql = require('mssql');

class ShippingLabelTemplate {
    constructor() {
        this.tableName = 'dbo.sl_template';
    }

    // Get all shipping label templates with pagination
    async getAllShippingLabelTemplates(page = 1, limit = 10, search = '') {
        try {
            const offset = (page - 1) * limit;
            let whereClause = 'WHERE active = 1';
            const params = [];

            if (search) {
                whereClause += ' AND (temp_name LIKE @search OR file_name LIKE @search)';
                params.push({ name: 'search', type: sql.VarChar, value: `%${search}%` });
            }

            const query = `
                SELECT 
                    id,
                    temp_name,
                    display_footer,
                    font_size,
                    font_color,
                    font_family,
                    disp_cha_part,
                    disp_ref_no,
                    choose_img,
                    file_name,
                    disp_sku_code,
                    disp_sku_weight,
                    disp_sku_price,
                    attach_invoice,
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

    // Get shipping label template by ID
    async getShippingLabelTemplateById(id) {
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

    // Get shipping label template by name
    async getShippingLabelTemplateByName(temp_name) {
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

    // Create shipping label template
    async createShippingLabelTemplate(templateData) {
        try {
            console.log('🔍 Inserting shipping label template data:', templateData);
            
            const query = `
                INSERT INTO ${this.tableName} (
                    temp_name,
                    display_footer,
                    font_size,
                    font_color,
                    font_family,
                    disp_cha_part,
                    disp_ref_no,
                    choose_img,
                    file_name,
                    disp_sku_code,
                    disp_sku_weight,
                    disp_sku_price,
                    attach_invoice,
                    active,
                    created_by,
                    created_on,
                    modified_by,
                    modified_on
                ) VALUES (
                    @temp_name,
                    @display_footer,
                    @font_size,
                    @font_color,
                    @font_family,
                    @disp_cha_part,
                    @disp_ref_no,
                    @choose_img,
                    @file_name,
                    @disp_sku_code,
                    @disp_sku_weight,
                    @disp_sku_price,
                    @attach_invoice,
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
                { name: 'display_footer', type: sql.Bit, value: templateData.display_footer ? 1 : 0 },
                { name: 'font_size', type: sql.VarChar(20), value: templateData.font_size || '10' },
                { name: 'font_color', type: sql.VarChar(20), value: templateData.font_color || '#000000' },
                { name: 'font_family', type: sql.VarChar(100), value: templateData.font_family || '' },
                { name: 'disp_cha_part', type: sql.Bit, value: templateData.disp_cha_part ? 1 : 0 },
                { name: 'disp_ref_no', type: sql.Bit, value: templateData.disp_ref_no ? 1 : 0 },
                { name: 'choose_img', type: sql.VarChar(500), value: templateData.choose_img || '' },
                { name: 'file_name', type: sql.VarChar(200), value: templateData.file_name || '' },
                { name: 'disp_sku_code', type: sql.Bit, value: templateData.disp_sku_code ? 1 : 0 },
                { name: 'disp_sku_weight', type: sql.Bit, value: templateData.disp_sku_weight ? 1 : 0 },
                { name: 'disp_sku_price', type: sql.Bit, value: templateData.disp_sku_price ? 1 : 0 },
                { name: 'attach_invoice', type: sql.Bit, value: templateData.attach_invoice ? 1 : 0 },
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
            console.error('❌ Error in createShippingLabelTemplate model:', error);
            throw error;
        }
    }

    // Update shipping label template
    async updateShippingLabelTemplate(id, templateData) {
        try {
            const query = `
                UPDATE ${this.tableName}
                SET 
                    temp_name = @temp_name,
                    display_footer = @display_footer,
                    font_size = @font_size,
                    font_color = @font_color,
                    font_family = @font_family,
                    disp_cha_part = @disp_cha_part,
                    disp_ref_no = @disp_ref_no,
                    choose_img = @choose_img,
                    file_name = @file_name,
                    disp_sku_code = @disp_sku_code,
                    disp_sku_weight = @disp_sku_weight,
                    disp_sku_price = @disp_sku_price,
                    attach_invoice = @attach_invoice,
                    modified_by = @modified_by,
                    modified_on = GETDATE()
                WHERE id = @id AND active = 1
            `;

            const params = [
                { name: 'temp_name', type: sql.VarChar(200), value: templateData.temp_name || '' },
                { name: 'display_footer', type: sql.Bit, value: templateData.display_footer ? 1 : 0 },
                { name: 'font_size', type: sql.VarChar(20), value: templateData.font_size || '10' },
                { name: 'font_color', type: sql.VarChar(20), value: templateData.font_color || '#000000' },
                { name: 'font_family', type: sql.VarChar(100), value: templateData.font_family || '' },
                { name: 'disp_cha_part', type: sql.Bit, value: templateData.disp_cha_part ? 1 : 0 },
                { name: 'disp_ref_no', type: sql.Bit, value: templateData.disp_ref_no ? 1 : 0 },
                { name: 'choose_img', type: sql.VarChar(500), value: templateData.choose_img || '' },
                { name: 'file_name', type: sql.VarChar(200), value: templateData.file_name || '' },
                { name: 'disp_sku_code', type: sql.Bit, value: templateData.disp_sku_code ? 1 : 0 },
                { name: 'disp_sku_weight', type: sql.Bit, value: templateData.disp_sku_weight ? 1 : 0 },
                { name: 'disp_sku_price', type: sql.Bit, value: templateData.disp_sku_price ? 1 : 0 },
                { name: 'attach_invoice', type: sql.Bit, value: templateData.attach_invoice ? 1 : 0 },
                { name: 'modified_by', type: sql.VarChar(100), value: templateData.modified_by || '1' },
                { name: 'id', type: sql.Int, value: id }
            ];

            await db.executeQuery(query, params);
            return this.getShippingLabelTemplateById(id);
        } catch (error) {
            throw error;
        }
    }

    // Delete shipping label template (soft delete)
    async deleteShippingLabelTemplate(id, disabledBy = '1') {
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

    // Delete multiple shipping label templates
    async deleteMultipleShippingLabelTemplates(ids, disabledBy = '1') {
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

module.exports = new ShippingLabelTemplate();