const db = require('../config/database');
const sql = require('mssql');

class Coupon {
    constructor() {
        this.tableName = 'dbo.coupon';
    }

    // Get all coupons with pagination and filtering
    async getAllCoupons(page = 1, limit = 10, filters = {}) {
        try {
            const offset = (page - 1) * limit;
            let whereClause = 'WHERE active = 1';
            const params = [];
            let paramIndex = 1;

            // Build dynamic where clause for search
            Object.keys(filters).forEach(key => {
                if (filters[key]) {
                    whereClause += ` AND (coupon_code LIKE @param${paramIndex} OR coupon_title LIKE @param${paramIndex})`;
                    params.push({
                        name: `param${paramIndex}`,
                        type: sql.VarChar,
                        value: `%${filters[key]}%`
                    });
                    paramIndex++;
                }
            });

            const query = `
                SELECT 
                    id,
                    coupon_code,
                    coupon_title,
                    type,
                    amount,
                    description,
                    valid_from,
                    valid_to,
                    display_front,
                    active,
                    created_on,
                    modified_on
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

            const coupons = await db.executeQuery(query, params);

            // Get total count
            const countQuery = `
                SELECT COUNT(*) as total FROM ${this.tableName}
                ${whereClause}
            `;
            const countParams = params.filter(p => p.name !== 'offset' && p.name !== 'limit');
            const countResult = await db.executeQuery(countQuery, countParams);

            return {
                coupons,
                total: countResult[0].total,
                page,
                limit,
                totalPages: Math.ceil(countResult[0].total / limit)
            };
        } catch (error) {
            throw error;
        }
    }

    // Get coupon by ID
    async getCouponById(id) {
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

    // Get coupon by code
    async getCouponByCode(couponCode) {
        try {
            const query = `
                SELECT * FROM ${this.tableName} 
                WHERE coupon_code = @couponCode AND active = 1
            `;
            const params = [
                { name: 'couponCode', type: sql.VarChar, value: couponCode }
            ];
            const result = await db.executeQuery(query, params);
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Create coupon
    async createCoupon(couponData) {
        try {
            console.log('🔍 Inserting coupon data:', couponData);
            
            const query = `
                INSERT INTO ${this.tableName} (
                    coupon_code, type, amount, coupon_title, description,
                    valid_from, valid_to, display_front, active, created_by,
                    created_on, modified_by, modified_on
                ) VALUES (
                    @coupon_code, @type, @amount, @coupon_title, @description,
                    @valid_from, @valid_to, @display_front, 1, @created_by,
                    GETDATE(), @modified_by, GETDATE()
                );
                SELECT SCOPE_IDENTITY() as id;
            `;

            const params = [
                { name: 'coupon_code', type: sql.VarChar(50), value: couponData.coupon_code || '' },
                { name: 'type', type: sql.VarChar(50), value: couponData.type || 'percentage' },
                { name: 'amount', type: sql.Decimal(10,2), value: parseFloat(couponData.amount) || 0 },
                { name: 'coupon_title', type: sql.VarChar(100), value: couponData.coupon_title || '' },
                { name: 'description', type: sql.VarChar(500), value: couponData.description || '' },
                { name: 'valid_from', type: sql.Date, value: couponData.valid_from || null },
                { name: 'valid_to', type: sql.Date, value: couponData.valid_to || null },
                { name: 'display_front', type: sql.Bit, value: couponData.display_front ? 1 : 0 },
                { name: 'created_by', type: sql.VarChar(100), value: couponData.created_by || '1' },
                { name: 'modified_by', type: sql.VarChar(100), value: couponData.modified_by || '1' }
            ];

            console.log('🔍 Query params:', params);
            
            const result = await db.executeQuery(query, params);
            console.log('✅ Insert result:', result);
            
            return { id: result[0].id, ...couponData };
        } catch (error) {
            console.error('❌ Error in createCoupon model:', error);
            throw error;
        }
    }

    // Update coupon
// Update coupon - FIXED
async updateCoupon(id, couponData) {
  try {
    console.log('🔄 Updating coupon ID:', id);
    console.log('📋 Update data received:', couponData);
    
    let setClause = '';
    const params = [];
    let paramIndex = 1;

    // Dynamic SET clause based on provided fields
    Object.keys(couponData).forEach(key => {
      if (couponData[key] !== undefined && key !== 'id' && key !== 'modified_by') {
        if (setClause) setClause += ', ';
        setClause += `${key} = @param${paramIndex}`;
        params.push({
          name: `param${paramIndex}`,
          type: this.getSqlType(key),
          value: couponData[key]
        });
        paramIndex++;
        console.log(`  🔧 Setting ${key} = ${couponData[key]}`);
      }
    });

    // ✅ FIX: Always add modified_by and modified_on
    if (setClause) {
      setClause += ', modified_on = GETDATE(), modified_by = @modified_by';
      params.push({
        name: 'modified_by',
        type: sql.VarChar(100),
        value: '1' // Hardcode as backend will set this
      });
    }

    if (!setClause) {
      throw new Error('No fields to update');
    }

    params.push({ name: 'id', type: sql.Int, value: id });

    const query = `
      UPDATE ${this.tableName}
      SET ${setClause}
      WHERE id = @id AND active = 1
    `;

    console.log('📝 Update query:', query);
    console.log('📝 Query params:', params);

    await db.executeQuery(query, params);
    
    // Return updated coupon
    return this.getCouponById(id);
  } catch (error) {
    console.error('❌ Error in updateCoupon model:', error);
    console.error('❌ SQL Error details:', error.message);
    throw error;
  }
}

    // Delete coupon (soft delete)
    async deleteCoupon(id, disabledBy = '1') {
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

    // Get coupon counts
    async getCouponCounts() {
        try {
            const query = `
                SELECT 
                    COUNT(*) as total_coupons,
                    COUNT(CASE WHEN active = 1 THEN 1 END) as active_coupons,
                    COUNT(CASE WHEN active = 0 THEN 1 END) as inactive_coupons,
                    COUNT(CASE WHEN GETDATE() BETWEEN valid_from AND valid_to THEN 1 END) as active_valid_coupons
                FROM ${this.tableName}
            `;
            
            const result = await db.executeQuery(query);
            return result[0] || { total_coupons: 0, active_coupons: 0, inactive_coupons: 0, active_valid_coupons: 0 };
        } catch (error) {
            throw error;
        }
    }

    // Helper method to get SQL type
    getSqlType(fieldName) {
        const fieldTypes = {
            // Coupon info
            id: sql.Int,
            coupon_code: sql.VarChar(50),
            type: sql.VarChar(50),
            amount: sql.Decimal(10,2),
            coupon_title: sql.VarChar(100),
            description: sql.VarChar(500),
            valid_from: sql.Date,
            valid_to: sql.Date,
            display_front: sql.Bit,
            
            // Status fields
            active: sql.Bit,
            
            // System fields
            created_by: sql.VarChar(100),
            created_on: sql.DateTime,
            modified_by: sql.VarChar(100),
            modified_on: sql.DateTime,
            disabled_by: sql.VarChar(100),
            disabled_on: sql.DateTime
        };

        return fieldTypes[fieldName] || sql.VarChar(100);
    }
}

module.exports = new Coupon();