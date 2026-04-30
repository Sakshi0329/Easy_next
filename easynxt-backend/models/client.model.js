const db = require("../config/database");
const sql = require("mssql");

class Client {
  constructor() {
    this.tableName = "dbo.client";
  }

  // Get all clients with pagination and filtering
  async getAllClients(page = 1, limit = 10, filters = {}, status = "") {
    try {
      const offset = (page - 1) * limit;
      let whereClause = "WHERE active = 1";
      const params = [];
      let paramIndex = 1;

      // Add status filter if provided
      if (status && status !== "all") {
        if (status === "approved") {
          whereClause += " AND approved = 1 AND status = 'approved'";
        } else if (status === "pending") {
          whereClause += " AND (approved = 0 OR status = 'pending')";
        } else {
          whereClause += " AND status = @status";
          params.push({
            name: "status",
            type: sql.VarChar,
            value: status,
          });
        }
      }

      // Build dynamic where clause for search
      if (filters.search) {
        whereClause +=
          " AND (client_code LIKE @search OR client_name LIKE @search OR email_id LIKE @search OR contact_number LIKE @search)";
        params.push({
          name: "search",
          type: sql.VarChar,
          value: `%${filters.search}%`,
        });
      }

      const query = `
                SELECT 
                    id,
                    client_code,
                    client_name,
                    client_address,
                    client_city,
                    client_state,
                    client_pincode,
                    nature_business,
                    expected_business,
                    credit_limit,
                    contact_person_name,
                    contact_number,
                    email_id,
                    gst_state_code,
                    gst_state,
                    gst_number,
                    client_logo,
                    approved,
                    status,
                    walkin_customer,
                    cgst_perc,
                    sgst_perc,
                    igst_perc,
                    pro_cgst_perc,
                    pro_sgst_perc,
                    pro_igst_perc,
                    billing_from,
                    billing_to,
                    support_phone,
                    generate_invoice,
                    invoice_suffix,
                    vendor_code,
                    po_no,
                    print_type,
                    attach_invoice,
                    company_name,
                    country,
                    client_type,
                    created_on,
                    modified_on
                FROM ${this.tableName}
                ${whereClause}
                ORDER BY id DESC
                OFFSET @offset ROWS
                FETCH NEXT @limit ROWS ONLY;
            `;

      params.push(
        { name: "offset", type: sql.Int, value: offset },
        { name: "limit", type: sql.Int, value: limit },
      );

      const clients = await db.executeQuery(query, params);

      // Get total count
      const countQuery = `
                SELECT COUNT(*) as total FROM ${this.tableName}
                ${whereClause}
            `;
      const countParams = params.filter(
        (p) => p.name !== "offset" && p.name !== "limit",
      );
      const countResult = await db.executeQuery(countQuery, countParams);

      return {
        clients,
        total: countResult[0].total,
        page,
        limit,
        totalPages: Math.ceil(countResult[0].total / limit),
      };
    } catch (error) {
      throw error;
    }
  }

  // Get client by ID
  async getClientById(id) {
    try {
      const query = `
                SELECT * FROM ${this.tableName} 
                WHERE id = @id AND active = 1
            `;
      const params = [{ name: "id", type: sql.Int, value: id }];
      const result = await db.executeQuery(query, params);
      return result[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Get client by client_code
  async getClientByCode(clientCode) {
    try {
      const query = `
                SELECT * FROM ${this.tableName} 
                WHERE client_code = @clientCode AND active = 1
            `;
      const params = [
        { name: "clientCode", type: sql.VarChar, value: clientCode },
      ];
      const result = await db.executeQuery(query, params);
      return result[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Create client
  async createClient(clientData) {
    try {
      console.log("🔍 Inserting client data:", clientData);

      const query = `
                INSERT INTO ${this.tableName} (
                    client_code, client_name, client_address, client_city, 
                    client_state, client_pincode, contact_number, email_id,
                    nature_business, expected_business, credit_limit, 
                    contact_person_name, gst_state_code, gst_state, gst_number,
                    client_logo, approved, status, walkin_customer,
                    cgst_perc, sgst_perc, igst_perc, pro_cgst_perc, 
                    pro_sgst_perc, pro_igst_perc, company_name, support_phone,
                    vendor_code, po_no, invoice_suffix, print_type, 
                    generate_invoice, attach_invoice, country, client_type,
                    created_by, created_on, modified_by, modified_on,
                    active
                ) VALUES (
                    @client_code, @client_name, @client_address, @client_city,
                    @client_state, @client_pincode, @contact_number, @email_id,
                    @nature_business, @expected_business, @credit_limit,
                    @contact_person_name, @gst_state_code, @gst_state, @gst_number,
                    @client_logo, @approved, @status, @walkin_customer,
                    @cgst_perc, @sgst_perc, @igst_perc, @pro_cgst_perc,
                    @pro_sgst_perc, @pro_igst_perc, @company_name, @support_phone,
                    @vendor_code, @po_no, @invoice_suffix, @print_type,
                    @generate_invoice, @attach_invoice, @country, @client_type,
                    @created_by, GETDATE(), @modified_by, GETDATE(),
                    1
                );
                SELECT SCOPE_IDENTITY() as id;
            `;

      const params = [
        {
          name: "client_code",
          type: sql.VarChar(50),
          value: clientData.client_code || "",
        },
        {
          name: "client_name",
          type: sql.VarChar(200),
          value: clientData.client_name || "",
        },
        {
          name: "client_address",
          type: sql.VarChar(500),
          value: clientData.client_address || "",
        },
        {
          name: "client_city",
          type: sql.VarChar(100),
          value: clientData.client_city || "",
        },
        {
          name: "client_state",
          type: sql.VarChar(100),
          value: clientData.client_state || "",
        },
        {
          name: "client_pincode",
          type: sql.VarChar(20),
          value: clientData.client_pincode || "",
        },
        {
          name: "contact_number",
          type: sql.VarChar(20),
          value: clientData.contact_number || "",
        },
        {
          name: "email_id",
          type: sql.VarChar(100),
          value: clientData.email_id || "",
        },
        {
          name: "nature_business",
          type: sql.VarChar(200),
          value: clientData.nature_business || "",
        },
        {
          name: "expected_business",
          type: sql.VarChar(100),
          value: clientData.expected_business || "",
        },
        {
          name: "credit_limit",
          type: sql.Decimal(18, 2),
          value: clientData.credit_limit || 0,
        },
        {
          name: "contact_person_name",
          type: sql.VarChar(100),
          value: clientData.contact_person_name || "",
        },
        {
          name: "gst_state_code",
          type: sql.VarChar(10),
          value: clientData.gst_state_code || "",
        },
        {
          name: "gst_state",
          type: sql.VarChar(100),
          value: clientData.gst_state || "",
        },
        {
          name: "gst_number",
          type: sql.VarChar(50),
          value: clientData.gst_number || "",
        },
        {
          name: "client_logo",
          type: sql.VarChar(500),
          value: clientData.client_logo || "",
        },
        { name: "approved", type: sql.Bit, value: clientData.approved || 0 },
        {
          name: "status",
          type: sql.VarChar(50),
          value: clientData.status || "pending",
        },
        {
          name: "walkin_customer",
          type: sql.Bit,
          value: clientData.walkin_customer || 0,
        },
        {
          name: "cgst_perc",
          type: sql.Decimal(5, 2),
          value: clientData.cgst_perc || 0,
        },
        {
          name: "sgst_perc",
          type: sql.Decimal(5, 2),
          value: clientData.sgst_perc || 0,
        },
        {
          name: "igst_perc",
          type: sql.Decimal(5, 2),
          value: clientData.igst_perc || 0,
        },
        {
          name: "pro_cgst_perc",
          type: sql.Decimal(5, 2),
          value: clientData.pro_cgst_perc || 0,
        },
        {
          name: "pro_sgst_perc",
          type: sql.Decimal(5, 2),
          value: clientData.pro_sgst_perc || 0,
        },
        {
          name: "pro_igst_perc",
          type: sql.Decimal(5, 2),
          value: clientData.pro_igst_perc || 0,
        },
        {
          name: "company_name",
          type: sql.VarChar(200),
          value: clientData.company_name || "",
        },
        {
          name: "support_phone",
          type: sql.VarChar(20),
          value: clientData.support_phone || "",
        },
        {
          name: "vendor_code",
          type: sql.VarChar(50),
          value: clientData.vendor_code || "",
        },
        { name: "po_no", type: sql.VarChar(50), value: clientData.po_no || "" },
        {
          name: "invoice_suffix",
          type: sql.VarChar(20),
          value: clientData.invoice_suffix || "",
        },
        {
          name: "print_type",
          type: sql.VarChar(20),
          value: clientData.print_type || "",
        },
        {
          name: "generate_invoice",
          type: sql.Bit,
          value: clientData.generate_invoice || 0,
        },
        {
          name: "attach_invoice",
          type: sql.Bit,
          value: clientData.attach_invoice || 0,
        },
        {
          name: "country",
          type: sql.VarChar(100),
          value: clientData.country || "India",
        },
        {
          name: "client_type",
          type: sql.VarChar(50),
          value: clientData.client_type || "regular",
        },
        {
          name: "created_by",
          type: sql.Int,
          value: clientData.created_by || 1,
        },
        {
          name: "modified_by",
          type: sql.Int,
          value: clientData.modified_by || 1,
        },
      ];

      console.log("🔍 Query params:", params);

      const result = await db.executeQuery(query, params);
      console.log("✅ Insert result:", result);

      return { id: result[0].id, ...clientData };
    } catch (error) {
      console.error("❌ Error in createClient model:", error);
      throw error;
    }
  }

  // Update client
  async updateClient(id, clientData) {
    try {
      let setClause = "";
      const params = [];
      let paramIndex = 1;

      // Dynamic SET clause based on provided fields
      // EXCLUDE modified_by from dynamic building as we'll add it separately
      Object.keys(clientData).forEach((key) => {
        if (
          clientData[key] !== undefined &&
          key !== "id" &&
          key !== "modified_by"
        ) {
          if (setClause) setClause += ", ";
          setClause += `${key} = @param${paramIndex}`;
          params.push({
            name: `param${paramIndex}`,
            type: this.getSqlType(key),
            value: clientData[key],
          });
          paramIndex++;
        }
      });

      // Always add modified_by and modified_on
      if (setClause) {
        setClause += ", modified_on = GETDATE()";
      }

      // Add modified_by parameter
      params.push({
        name: "modified_by",
        type: sql.Int,
        value: clientData.modified_by || 1,
      });

      if (setClause) {
        setClause += ", modified_by = @modified_by";
      }

      if (!setClause) {
        throw new Error("No fields to update");
      }

      params.push({ name: "id", type: sql.Int, value: id });

      const query = `
            UPDATE ${this.tableName}
            SET ${setClause}
            WHERE id = @id
        `;

      console.log("🔧 Update query:", query);
      console.log("🔧 Update params:", params);

      await db.executeQuery(query, params);
      return this.getClientById(id);
    } catch (error) {
      console.error("❌ Error in updateClient:", error);
      throw error;
    }
  }

  // Delete client (soft delete)
  async deleteClient(id, disabledBy = 1) {
    try {
      const query = `
                UPDATE ${this.tableName}
                SET active = 0, disabled_by = @disabled_by, disabled_on = GETDATE()
                WHERE id = @id
            `;
      const params = [
        { name: "id", type: sql.Int, value: id },
        { name: "disabled_by", type: sql.Int, value: disabledBy },
      ];
      await db.executeQuery(query, params);
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Approve client
  async approveClient(id, approvedBy = 1) {
    try {
      const query = `
                UPDATE ${this.tableName}
                SET approved = 1, status = 'approved', 
                    modified_by = @approved_by, modified_on = GETDATE()
                WHERE id = @id
            `;
      const params = [
        { name: "id", type: sql.Int, value: id },
        { name: "approved_by", type: sql.Int, value: approvedBy },
      ];
      await db.executeQuery(query, params);
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Reject client
  async rejectClient(id, rejectedBy = 1) {
    try {
      const query = `
                UPDATE ${this.tableName}
                SET approved = 0, status = 'rejected', 
                    modified_by = @rejected_by, modified_on = GETDATE()
                WHERE id = @id
            `;
      const params = [
        { name: "id", type: sql.Int, value: id },
        { name: "rejected_by", type: sql.Int, value: rejectedBy },
      ];
      await db.executeQuery(query, params);
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Get client counts
  async getClientCounts() {
    try {
      const query = `
                SELECT 
                    COUNT(CASE WHEN status = 'approved' AND active = 1 THEN 1 END) as approved_count,
                    COUNT(CASE WHEN (status = 'pending' OR approved = 0) AND active = 1 THEN 1 END) as pending_count,
                    COUNT(CASE WHEN status = 'rejected' AND active = 1 THEN 1 END) as rejected_count,
                    COUNT(CASE WHEN status = 'inactive' AND active = 1 THEN 1 END) as inactive_count,
                    COUNT(CASE WHEN active = 1 THEN 1 END) as total_active
                FROM ${this.tableName}
            `;

      const result = await db.executeQuery(query);
      return (
        result[0] || {
          approved_count: 0,
          pending_count: 0,
          rejected_count: 0,
          inactive_count: 0,
          total_active: 0,
        }
      );
    } catch (error) {
      throw error;
    }
  }

  // Helper method to get SQL type
  getSqlType(fieldName) {
    const fieldTypes = {
      // Basic client info
      id: sql.Int,
      client_code: sql.VarChar(50),
      client_name: sql.VarChar(200),
      client_address: sql.VarChar(500),
      client_city: sql.VarChar(100),
      client_state: sql.VarChar(100),
      client_pincode: sql.VarChar(20),
      nature_business: sql.VarChar(200),
      expected_business: sql.VarChar(100),
      credit_limit: sql.Decimal(18, 2),
      contact_person_name: sql.VarChar(100),
      contact_number: sql.VarChar(20),
      email_id: sql.VarChar(100),
      gst_state_code: sql.VarChar(10),
      gst_state: sql.VarChar(100),
      gst_number: sql.VarChar(50),
      client_logo: sql.VarChar(500),

      // GST fields
      cgst_perc: sql.Decimal(5, 2),
      sgst_perc: sql.Decimal(5, 2),
      igst_perc: sql.Decimal(5, 2),
      pro_cgst_perc: sql.Decimal(5, 2),
      pro_sgst_perc: sql.Decimal(5, 2),
      pro_igst_perc: sql.Decimal(5, 2),

      // Additional fields
      company_name: sql.VarChar(200),
      support_phone: sql.VarChar(20),
      vendor_code: sql.VarChar(50),
      po_no: sql.VarChar(50),
      invoice_suffix: sql.VarChar(20),
      print_type: sql.VarChar(20),
      generate_invoice: sql.Bit,
      attach_invoice: sql.Bit,
      country: sql.VarChar(100),
      client_type: sql.VarChar(50),
      billing_from: sql.Date,
      billing_to: sql.Date,

      // Status fields
      approved: sql.Bit,
      status: sql.VarChar(50),
      walkin_customer: sql.Bit,
      active: sql.Bit,

      // System fields
      created_by: sql.Int,
      created_on: sql.DateTime,
      modified_by: sql.Int,
      modified_on: sql.DateTime,
      disabled_by: sql.Int,
      disabled_on: sql.DateTime,
    };

    return fieldTypes[fieldName] || sql.VarChar(100);
  }
}

module.exports = new Client();
