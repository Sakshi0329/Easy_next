const db = require("../config/database");
const sql = require("mssql");

class User {
  constructor() {
    this.tableName = "dbo.users";
  }

  // Get all users with pagination and filtering
  // Get all users with pagination and filtering
  async getAllUsers(page = 1, limit = 10, filters = {}) {
    try {
      const offset = (page - 1) * limit;
      let whereClause = "WHERE 1=1";

      // ✅ Filter by deletion status
      if (filters.showDeleted !== true) {
        whereClause += " AND approved = 1";
      }

      const params = [];
      let paramIndex = 1;

      // Build dynamic where clause for search
      Object.keys(filters).forEach((key) => {
        if (filters[key]) {
          whereClause += ` AND (fullname LIKE @param${paramIndex} OR email LIKE @param${paramIndex} OR phone LIKE @param${paramIndex})`;
          params.push({
            name: `param${paramIndex}`,
            type: sql.VarChar,
            value: `%${filters[key]}%`,
          });
          paramIndex++;
        }
      });

      // Rest of the method remains the same...

      const query = `
                SELECT 
                    id,
                    fullname,
                    email,
                    phone,
                    address,
                    city,
                    pincode,
                    role,
                    profile_image,
                    company_id,
                    branch,
                    created_on,
                    modified_on,
                    username,
                    gender,
                    ref_by_name,
                    ref_by_phone,
                    monthly_ctc,
                    approved,
                    modules,
                    submodules,
                    client_id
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

      const users = await db.executeQuery(query, params);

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
        users,
        total: countResult[0].total,
        page,
        limit,
        totalPages: Math.ceil(countResult[0].total / limit),
      };
    } catch (error) {
      throw error;
    }
  }

  // Get user by ID
  async getUserById(id) {
    try {
      const query = `
                SELECT * FROM ${this.tableName} 
                WHERE id = @id
            `;
      const params = [{ name: "id", type: sql.Int, value: id }];
      const result = await db.executeQuery(query, params);
      return result[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Get user by email
  async getUserByEmail(email) {
    try {
      const query = `
                SELECT * FROM ${this.tableName} 
                WHERE email = @email
            `;
      const params = [{ name: "email", type: sql.VarChar, value: email }];
      const result = await db.executeQuery(query, params);
      return result[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Create new user
  async createUser(userData) {
    try {
      console.log("🔍 Inserting user data:", userData);

      const query = `
                INSERT INTO ${this.tableName} (
                    fullname, password, email, phone, address, city, pincode,
                    role, profile_image, company_id, branch, created_by, created_on,
                    modified_by, modified_on, username, gender, ref_by_name,
                    ref_by_phone, monthly_ctc, approved, modules, submodules,
                    client_id, access_login
                ) VALUES (
                    @fullname, @password, @email, @phone, @address, @city, @pincode,
                    @role, @profile_image, @company_id, @branch, @created_by, GETDATE(),
                    @modified_by, GETDATE(), @username, @gender, @ref_by_name,
                    @ref_by_phone, @monthly_ctc, @approved, @modules, @submodules,
                    @client_id, 1
                );
                SELECT SCOPE_IDENTITY() as id;
            `;

      const params = [
        {
          name: "fullname",
          type: sql.VarChar(100),
          value: userData.fullname || "",
        },
        {
          name: "password",
          type: sql.VarChar(100),
          value: userData.password || "",
        },
        { name: "email", type: sql.VarChar(100), value: userData.email || "" },
        { name: "phone", type: sql.VarChar(20), value: userData.phone || "" },
        {
          name: "address",
          type: sql.VarChar(500),
          value: userData.address || "",
        },
        { name: "city", type: sql.VarChar(100), value: userData.city || "" },
        {
          name: "pincode",
          type: sql.VarChar(20),
          value: userData.pincode || "",
        },
        { name: "role", type: sql.VarChar(50), value: userData.role || "" },
        {
          name: "profile_image",
          type: sql.VarChar(500),
          value: userData.profile_image || "",
        },
        {
          name: "company_id",
          type: sql.VarChar(50),
          value: userData.company_id || "",
        },
        {
          name: "branch",
          type: sql.VarChar(100),
          value: userData.branch || "",
        },
        {
          name: "created_by",
          type: sql.VarChar(100),
          value: userData.created_by || "1",
        },
        {
          name: "modified_by",
          type: sql.VarChar(100),
          value: userData.modified_by || "1",
        },
        {
          name: "username",
          type: sql.VarChar(100),
          value: userData.username || userData.email?.split("@")[0] || "",
        },
        { name: "gender", type: sql.VarChar(10), value: userData.gender || "" },
        {
          name: "ref_by_name",
          type: sql.VarChar(100),
          value: userData.ref_by_name || "",
        },
        {
          name: "ref_by_phone",
          type: sql.VarChar(20),
          value: userData.ref_by_phone || "",
        },
        {
          name: "monthly_ctc",
          type: sql.VarChar(50),
          value: userData.monthly_ctc || "",
        },
        { name: "approved", type: sql.Bit, value: userData.approved ? 1 : 1 }, // Auto approve
        {
          name: "modules",
          type: sql.VarChar(sql.MAX),
          value: userData.modules || "",
        },
        {
          name: "submodules",
          type: sql.VarChar(sql.MAX),
          value: userData.submodules || "",
        },
        {
          name: "client_id",
          type: sql.VarChar(sql.MAX),
          value: userData.client_id || "",
        },
      ];

      console.log("🔍 Query params:", params);

      const result = await db.executeQuery(query, params);
      console.log("✅ Insert result:", result);

      return { id: result[0].id, ...userData };
    } catch (error) {
      console.error("❌ Error in createUser model:", error);
      throw error;
    }
  }

  // Authenticate user (without bcrypt - plain text comparison)
  async authenticate(email, password) {
    try {
      // Get user by email
      const user = await this.getUserByEmail(email);

      if (!user) {
        console.log(`❌ User not found for email: ${email}`);
        return null;
      }

      // Check if user is active
      if (!user.approved) {
        console.log(`❌ User not approved: ${email}`);
        return null;
      }

      console.log(
        `🔍 Database password: ${user.password}, Input password: ${password}`,
      );

      // Simple plain text password comparison
      if (user.password === password) {
        console.log(`✅ Password matched for user: ${email}`);
        // Remove password from user object before returning
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }

      console.log(`❌ Password mismatch for user: ${email}`);
      return null;
    } catch (error) {
      console.error("❌ Authentication error:", error);
      throw error;
    }
  }

  // Check if email exists
  async checkEmailExists(email) {
    try {
      return await this.getUserByEmail(email);
    } catch (error) {
      throw error;
    }
  }

  // Update last login
  async updateLastLogin(id, ipAddress) {
    try {
      const query = `
                UPDATE ${this.tableName}
                SET 
                    last_login = GETDATE(),
                    last_login_ip = @ipAddress
                WHERE id = @id
            `;
      const params = [
        { name: "id", type: sql.Int, value: id },
        { name: "ipAddress", type: sql.VarChar(50), value: ipAddress || "" },
      ];
      await db.executeQuery(query, params);
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Update user
  // Update user - FIXED
  async updateUser(id, userData) {
    try {
      console.log("🔄 Updating user ID:", id);
      console.log("📋 Update data received:", userData);

      let setClause = "";
      const params = [];
      let paramIndex = 1;

      // List of fields to exclude from dynamic SET clause
      const excludeFields = [
        "id",
        "modified_by",
        "created_by",
        "created_on",
        "modified_on",
      ];

      // Dynamic SET clause based on provided fields
      Object.keys(userData).forEach((key) => {
        if (userData[key] !== undefined && !excludeFields.includes(key)) {
          if (setClause) setClause += ", ";
          setClause += `${key} = @param${paramIndex}`;
          params.push({
            name: `param${paramIndex}`,
            type: this.getSqlType(key),
            value: userData[key],
          });
          paramIndex++;
          console.log(`  🔧 Setting ${key} = ${userData[key]}`);
        }
      });

      // ✅ FIX: Always add modified_by and modified_on
      if (setClause) {
        setClause += ", modified_on = GETDATE(), modified_by = @modified_by";
        params.push({
          name: "modified_by",
          type: sql.VarChar(100),
          value: "1", // Hardcode as backend will set this
        });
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

      console.log("📝 Update query:", query);
      console.log("📝 Query params:", params);

      await db.executeQuery(query, params);

      // Return updated user
      return this.getUserById(id);
    } catch (error) {
      console.error("❌ Error in updateUser model:", error);
      console.error("❌ SQL Error details:", error.message);
      throw error;
    }
  }

  // Delete user (soft delete)
  // Delete user - FIXED
  async deleteUser(id, disabledBy = "1") {
    try {
      console.log(`🗑️ Deleting user ID: ${id}`);

      // First check if approved column exists
      const checkColumnQuery = `
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'users' 
            AND COLUMN_NAME = 'approved'
        `;

      const columnCheck = await db.executeQuery(checkColumnQuery, []);

      if (columnCheck.length > 0) {
        // Soft delete - set approved = 0
        console.log("✅ Using soft delete (approved column exists)");
        const query = `
                UPDATE ${this.tableName}
                SET approved = 0, disabled_by = @disabled_by, disabled_on = GETDATE()
                WHERE id = @id
            `;
        const params = [
          { name: "id", type: sql.Int, value: id },
          { name: "disabled_by", type: sql.VarChar(100), value: disabledBy },
        ];
        await db.executeQuery(query, params);
      } else {
        // Hard delete - remove from database
        console.log("⚠️ Using hard delete (approved column not found)");
        const query = `
                DELETE FROM ${this.tableName}
                WHERE id = @id
            `;
        const params = [{ name: "id", type: sql.Int, value: id }];
        await db.executeQuery(query, params);
      }

      console.log("✅ User deleted successfully");
      return true;
    } catch (error) {
      console.error("❌ Error in deleteUser model:", error);
      throw error;
    }
  }

  // Get user counts
  async getUserCounts() {
    try {
      const query = `
                SELECT 
                    COUNT(*) as total_users,
                    COUNT(CASE WHEN approved = 1 THEN 1 END) as active_users,
                    COUNT(CASE WHEN approved = 0 THEN 1 END) as inactive_users
                FROM ${this.tableName}
            `;

      const result = await db.executeQuery(query);
      return (
        result[0] || { total_users: 0, active_users: 0, inactive_users: 0 }
      );
    } catch (error) {
      throw error;
    }
  }

  // Helper method to get SQL type
  getSqlType(fieldName) {
    const fieldTypes = {
      // User info
      id: sql.Int,
      fullname: sql.VarChar(100),
      password: sql.VarChar(100),
      email: sql.VarChar(100),
      phone: sql.VarChar(20),
      address: sql.VarChar(500),
      city: sql.VarChar(100),
      pincode: sql.VarChar(20),
      role: sql.VarChar(50),
      profile_image: sql.VarChar(500),
      company_id: sql.VarChar(50),
      branch: sql.VarChar(100),

      // Reference details
      ref_by_name: sql.VarChar(100),
      ref_by_phone: sql.VarChar(20),
      monthly_ctc: sql.VarChar(50),

      // System fields
      created_by: sql.VarChar(100),
      created_on: sql.DateTime,
      modified_by: sql.VarChar(100),
      modified_on: sql.DateTime,
      disabled_by: sql.VarChar(100),
      disabled_on: sql.DateTime,

      // Modules and access
      modules: sql.VarChar(sql.MAX),
      submodules: sql.VarChar(sql.MAX),
      uniquecode: sql.VarChar(50),
      access_login: sql.Bit,
      username: sql.VarChar(100),
      gender: sql.VarChar(10),

      // KYC documents
      frgt_pwd_auth: sql.VarChar(50),
      appl_scanning: sql.VarChar(50),
      dl_no: sql.VarChar(50),
      pancard_no: sql.VarChar(50),
      aadhar_no: sql.VarChar(50),
      voter_id: sql.VarChar(50),

      // Rights and access
      special_rights: sql.VarChar(50),
      client_id: sql.VarChar(sql.MAX),
      parent_office: sql.VarChar(150),
      approved: sql.Bit,
      child_modules: sql.VarChar(50),

      // Login info
      last_login_ip: sql.VarChar(50),
      last_login: sql.DateTime,
      last_logout: sql.DateTime,
      lock_screen: sql.VarChar(50),
      lock_url: sql.VarChar(500),
    };

    return fieldTypes[fieldName] || sql.VarChar(100);
  }
}

module.exports = new User();
