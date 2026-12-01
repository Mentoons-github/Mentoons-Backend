const express = require("express");
const { verifyAdmin } = require("../../middlewares/admin/adminAuth");
const { getSalesAnalytics } = require("../../controllers/admin/salesAnalytics");

const salesAnalyticsRouter = express.Router();

salesAnalyticsRouter.get("/", verifyAdmin, getSalesAnalytics);

module.exports = salesAnalyticsRouter;
