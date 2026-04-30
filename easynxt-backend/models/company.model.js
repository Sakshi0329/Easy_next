const db = require('../config/database');
const sql = require('mssql');

class Company {
    constructor() {
        this.tableName = 'dbo.companies';
    }

    // Get all companies with pagination
    async getAllCompanies(page = 1, limit = 10, search = '') {
        try {
            const offset = (page - 1) * limit;
            let whereClause = 'WHERE active = 1';
            const params = [];

            if (search) {
                whereClause += ' AND (company_name LIKE @search OR email_id LIKE @search OR phone LIKE @search)';
                params.push({ name: 'search', type: sql.VarChar, value: `%${search}%` });
            }

            const query = `
                SELECT 
                    id,
                    company_name,
                    email_id,
                    address,
                    phone,
                    city,
                    country,
                    pincode,
                    state,
                    statecode,
                    contactable_person,
                    gst_no,
                    cin_no,
                    pancard_no,
                    registration_no,
                    website,
                    fin_from,
                    fin_to,
                    logo,
                    created_on,
                    modified_on,
                    active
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

            const companies = await db.executeQuery(query, params);

            // Get total count
            const countQuery = `
                SELECT COUNT(*) as total FROM ${this.tableName}
                ${whereClause}
            `;
            const countResult = await db.executeQuery(countQuery, params.filter(p => p.name !== 'offset' && p.name !== 'limit'));

            return {
                companies,
                total: countResult[0].total,
                page,
                limit,
                totalPages: Math.ceil(countResult[0].total / limit)
            };
        } catch (error) {
            throw error;
        }
    }

    // Get company by ID
    async getCompanyById(id) {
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

    // Get company by name
    async getCompanyByName(companyName) {
        try {
            const query = `
                SELECT * FROM ${this.tableName} 
                WHERE company_name = @companyName AND active = 1
            `;
            const params = [
                { name: 'companyName', type: sql.VarChar, value: companyName }
            ];
            const result = await db.executeQuery(query, params);
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Create company
    async createCompany(companyData) {
        try {
            console.log('🔍 Inserting company data:', companyData);
            
            const query = `
                INSERT INTO ${this.tableName} (
                    company_name, email_id, address, phone, city, country,
                    pincode, state, statecode, currency, service_tax_code, service_tax,
                    contactable_person, pancard_no, registration_no, gst_no, ac_no,
                    ac_type, bank_name, ifsc_code, micr_no, branch_name, active,
                    created_by, created_on, modified_by, modified_on, branch_id,
                    company_id, branch_city, branch_country, branch_address,
                    swift_ac_no, cheque_image, website, fin_from, fin_to, logo,
                    cin_no, vat_tin, cst_tin, iec, terms, dig_sign, invoice_no_start
                ) VALUES (
                    @company_name, @email_id, @address, @phone, @city, @country,
                    @pincode, @state, @statecode, @currency, @service_tax_code, @service_tax,
                    @contactable_person, @pancard_no, @registration_no, @gst_no, @ac_no,
                    @ac_type, @bank_name, @ifsc_code, @micr_no, @branch_name, 1,
                    @created_by, GETDATE(), @modified_by, GETDATE(), @branch_id,
                    @company_id, @branch_city, @branch_country, @branch_address,
                    @swift_ac_no, @cheque_image, @website, @fin_from, @fin_to, @logo,
                    @cin_no, @vat_tin, @cst_tin, @iec, @terms, @dig_sign, @invoice_no_start
                );
                SELECT SCOPE_IDENTITY() as id;
            `;

            const params = [
                { name: 'company_name', type: sql.VarChar(200), value: companyData.company_name || '' },
                { name: 'email_id', type: sql.VarChar(100), value: companyData.email_id || '' },
                { name: 'address', type: sql.VarChar(500), value: companyData.address || '' },
                { name: 'phone', type: sql.VarChar(20), value: companyData.phone || '' },
                { name: 'city', type: sql.VarChar(100), value: companyData.city || '' },
                { name: 'country', type: sql.VarChar(100), value: companyData.country || 'India' },
                { name: 'pincode', type: sql.VarChar(20), value: companyData.pincode || '' },
                { name: 'state', type: sql.VarChar(100), value: companyData.state || '' },
                { name: 'statecode', type: sql.VarChar(10), value: companyData.statecode || '' },
                { name: 'currency', type: sql.VarChar(50), value: companyData.currency || 'INR' },
                { name: 'service_tax_code', type: sql.VarChar(50), value: companyData.service_tax_code || '' },
                { name: 'service_tax', type: sql.Decimal(5,2), value: parseFloat(companyData.service_tax) || 0 },
                { name: 'contactable_person', type: sql.VarChar(100), value: companyData.contactable_person || '' },
                { name: 'pancard_no', type: sql.VarChar(50), value: companyData.pancard_no || '' },
                { name: 'registration_no', type: sql.VarChar(50), value: companyData.registration_no || '' },
                { name: 'gst_no', type: sql.VarChar(50), value: companyData.gst_no || '' },
                { name: 'ac_no', type: sql.VarChar(50), value: companyData.ac_no || '' },
                { name: 'ac_type', type: sql.VarChar(50), value: companyData.ac_type || 'savings' },
                { name: 'bank_name', type: sql.VarChar(100), value: companyData.bank_name || '' },
                { name: 'ifsc_code', type: sql.VarChar(20), value: companyData.ifsc_code || '' },
                { name: 'micr_no', type: sql.VarChar(20), value: companyData.micr_no || '' },
                { name: 'branch_name', type: sql.VarChar(100), value: companyData.branch_name || '' },
                { name: 'created_by', type: sql.VarChar(100), value: companyData.created_by || '1' },
                { name: 'modified_by', type: sql.VarChar(100), value: companyData.modified_by || '1' },
                { name: 'branch_id', type: sql.Int, value: companyData.branch_id || 0 },
                { name: 'company_id', type: sql.Int, value: companyData.company_id || 0 },
                { name: 'branch_city', type: sql.VarChar(100), value: companyData.branch_city || '' },
                { name: 'branch_country', type: sql.VarChar(100), value: companyData.branch_country || '' },
                { name: 'branch_address', type: sql.VarChar(500), value: companyData.branch_address || '' },
                { name: 'swift_ac_no', type: sql.VarChar(50), value: companyData.swift_ac_no || '' },
                { name: 'cheque_image', type: sql.VarChar(500), value: companyData.cheque_image || '' },
                { name: 'website', type: sql.VarChar(200), value: companyData.website || '' },
                { name: 'fin_from', type: sql.Date, value: companyData.fin_from || null },
                { name: 'fin_to', type: sql.Date, value: companyData.fin_to || null },
                { name: 'logo', type: sql.VarChar(500), value: companyData.logo || '' },
                { name: 'cin_no', type: sql.VarChar(50), value: companyData.cin_no || '' },
                { name: 'vat_tin', type: sql.VarChar(50), value: companyData.vat_tin || '' },
                { name: 'cst_tin', type: sql.VarChar(50), value: companyData.cst_tin || '' },
                { name: 'iec', type: sql.VarChar(50), value: companyData.iec || '' },
                { name: 'terms', type: sql.Text, value: companyData.terms || '' },
                { name: 'dig_sign', type: sql.VarChar(500), value: companyData.dig_sign || '' },
                { name: 'invoice_no_start', type: sql.VarChar(50), value: companyData.invoice_no_start || '' }
            ];

            console.log('🔍 Query params:', params);
            
            const result = await db.executeQuery(query, params);
            console.log('✅ Insert result:', result);
            
            return { id: result[0].id, ...companyData };
        } catch (error) {
            console.error('❌ Error in createCompany model:', error);
            throw error;
        }
    }

    // Update company
  // Update company - FIXED duplicate column issue
async updateCompany(id, companyData) {
    try {
        console.log('🔄 Updating company ID:', id);
        console.log('📋 Update data received:', companyData);
        
        let setClause = '';
        const params = [];
        let paramIndex = 1;

        // List of fields to exclude from dynamic SET clause
        const excludeFields = ['id', 'modified_by', 'created_by'];
        
        // Dynamic SET clause based on provided fields
        Object.keys(companyData).forEach(key => {
            if (companyData[key] !== undefined && !excludeFields.includes(key)) {
                if (setClause) setClause += ', ';
                setClause += `${key} = @param${paramIndex}`;
                params.push({
                    name: `param${paramIndex}`,
                    type: this.getSqlType(key),
                    value: companyData[key]
                });
                paramIndex++;
                console.log(`  🔧 Setting ${key} = ${companyData[key]}`);
            }
        });

        // ✅ FIX: Always add modified_by and modified_on
        // But check if modified_by already exists in companyData
        let modifiedByValue = companyData.modified_by || '1';
        
        if (setClause) {
            setClause += ', modified_on = GETDATE(), modified_by = @modified_by';
            params.push({
                name: 'modified_by',
                type: sql.VarChar(100),
                value: modifiedByValue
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
        
        // Return updated company
        return this.getCompanyById(id);
    } catch (error) {
        console.error('❌ Error in updateCompany model:', error);
        console.error('❌ SQL Error details:', error.message);
        throw error;
    }
}

    // Delete company (soft delete)
    async deleteCompany(id, disabledBy = '1') {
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

    // Helper method to get SQL type
    getSqlType(fieldName) {
        const fieldTypes = {
            // Company info
            id: sql.Int,
            company_name: sql.VarChar(200),
            email_id: sql.VarChar(100),
            address: sql.VarChar(500),
            phone: sql.VarChar(20),
            city: sql.VarChar(100),
            country: sql.VarChar(100),
            pincode: sql.VarChar(20),
            state: sql.VarChar(100),
            statecode: sql.VarChar(10),
            currency: sql.VarChar(50),
            service_tax_code: sql.VarChar(50),
            service_tax: sql.Decimal(5,2),
            contactable_person: sql.VarChar(100),
            pancard_no: sql.VarChar(50),
            registration_no: sql.VarChar(50),
            gst_no: sql.VarChar(50),
            ac_no: sql.VarChar(50),
            ac_type: sql.VarChar(50),
            bank_name: sql.VarChar(100),
            ifsc_code: sql.VarChar(20),
            micr_no: sql.VarChar(20),
            branch_name: sql.VarChar(100),
            website: sql.VarChar(200),
            fin_from: sql.Date,
            fin_to: sql.Date,
            logo: sql.VarChar(500),
            cin_no: sql.VarChar(50),
            vat_tin: sql.VarChar(50),
            cst_tin: sql.VarChar(50),
            iec: sql.VarChar(50),
            terms: sql.Text,
            dig_sign: sql.VarChar(500),
            invoice_no_start: sql.VarChar(50),
            cheque_image: sql.VarChar(500),
            swift_ac_no: sql.VarChar(50),
            branch_city: sql.VarChar(100),
            branch_country: sql.VarChar(100),
            branch_address: sql.VarChar(500),
            branch_id: sql.Int,
            company_id: sql.Int,
            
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

module.exports = new Company();