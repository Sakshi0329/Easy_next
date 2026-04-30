const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const db = require("./config/database");

// Import routes
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const clientRoutes = require("./routes/client.routes");
const companyRoutes = require("./routes/company.routes");
const couponRoutes = require("./routes/coupon.routes");
const serviceTypeRoutes = require("./routes/serviceType.routes");
const podTemplateRoutes = require("./routes/podTemplate.routes");
const ecommercePlatformRoutes = require("./routes/ecommercePlatform.routes");
const roleMasterRoutes = require("./routes/roleMaster.routes");
const shippingLabelTemplateRoutes = require("./routes/shippingLabelTemplate.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/service-types", serviceTypeRoutes);
app.use("/api/pod-templates", podTemplateRoutes);
app.use("/api/ecommerce-platforms", ecommercePlatformRoutes);
app.use("/api/role-master", roleMasterRoutes);
app.use("/api/shipping-label-templates", shippingLabelTemplateRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.url}`,
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : {},
  });
});

// Start server
const startServer = async () => {
  try {
    console.log("🚀 Starting server...");

    // Test database connection
    try {
      await db.connect();
      console.log("✅ Database connected successfully");
    } catch (dbError) {
      console.warn("⚠️ Database connection failed:", dbError.message);
    }

    app.listen(PORT, () => {
      console.log(`✅ Server is running on port ${PORT}`);
      console.log(`📝 API Base URL: http://localhost:${PORT}/api`);
      console.log(`🔧 Health check: http://localhost:${PORT}/health`);
      console.log(`👤 Users API: http://localhost:${PORT}/api/users`);
      console.log(`🏢 Companies API: http://localhost:${PORT}/api/companies`);
      console.log(`🏪 Clients API: http://localhost:${PORT}/api/clients`);
      console.log(`🎫 Coupons API: http://localhost:${PORT}/api/coupons`);
      console.log(
        `🔧 Service Types API: http://localhost:${PORT}/api/service-types`,
      );
      console.log(
        `📦 POD Templates API: http://localhost:${PORT}/api/pod-templates`,
      );
      console.log(
        `🛒 E-commerce Platforms API: http://localhost:${PORT}/api/ecommerce-platforms`,
      );
      console.log(
        `👥 Role Master API: http://localhost:${PORT}/api/role-master`,
      );
      console.log(
        `🏷️ Shipping Label Templates API: http://localhost:${PORT}/api/shipping-label-templates`,
      );
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
