const express = require("express");
const {
  submitWorkshopForm,
  sendWorkshopDetailsMail,
  getWorkshopEnquiries,
  getWorkshopEnquiriesById,
  submitCallRequest,
  getAllCallRequests,
  addWorkshop,
  getAllWorkshops,
  getWorkshopById,
  editWorkshop,
  deleteWorkshopImage,
  deleteWorkshop,
  getAllWorkshopV2,
  addWorkshopV2,
} = require("../controllers/workshopController");
const adminAuthMiddleware = require("../middlewares/adminAuthMiddleware");
const verifyToken = require("../middlewares/addaMiddleware");
const { verifyAdmin } = require("../middlewares/admin/adminAuth");
const { downloadInvoice } = require("../controllers/workshop/emi");
const { getAllPlans } = require("../controllers/workshop/plan");
const { conditionalAuth } = require("../middlewares/auth.middleware");
const {
  createInitialPayment,
  payMonthlyEmi,
  activeEmi,
  getEmiStatistics,
  completedPayment,
} = require("../controllers/workshop/emi");
const {
  bplVerificationFormsubmit,
  checkApplied,
  getAllBplApplication,
  updateApplicationStatus,
  deleteBplApplication,
} = require("../controllers/workshop/bplVerificationController");

const router = express.Router();

router.get("/all", getAllWorkshops);

router.post("/mail-details", sendWorkshopDetailsMail);

//workshop version 2
router.get("/v2/workshopv2", getAllWorkshopV2);
router.post("/v2/add-workshopv2", addWorkshopV2);

//plans
router.get("/plans");
//plans and EMI
router.get("/plans", getAllPlans);
router.post("/pay-downpayment", conditionalAuth, createInitialPayment);
router.post("/pay-emi", conditionalAuth, payMonthlyEmi);
router.get("/active-emi", conditionalAuth, activeEmi);
router.get("/emi/statistics", conditionalAuth, getEmiStatistics);
router.get("/completed-emi", conditionalAuth, completedPayment);

router.route("/submit-form").post(verifyToken, submitWorkshopForm);
router.route("/").get(verifyAdmin, getWorkshopEnquiries);
router.route("/:workshopId").get(verifyAdmin, getWorkshopEnquiriesById);
router.post(
  "/add-workshop",
  adminAuthMiddleware.adminAuthMiddleware,
  addWorkshop,
);

router.get(
  "/workshop-data/:workshopId",
  adminAuthMiddleware.adminAuthMiddleware,
  getWorkshopById,
);
router.put(
  "/edit/:workshopId",
  adminAuthMiddleware.adminAuthMiddleware,
  editWorkshop,
);
router.delete(
  "/:workshopId/image/:ageRange",
  adminAuthMiddleware.adminAuthMiddleware,
  deleteWorkshopImage,
);

router.delete(
  "/:workshopId",
  adminAuthMiddleware.adminAuthMiddleware,
  deleteWorkshop,
);

router.post("/bpl-verification", verifyToken, bplVerificationFormsubmit);
router.get("/bpl-verification/check-applied", verifyToken, checkApplied);
router.get("/bpl-verification/getAll", verifyAdmin, getAllBplApplication);
router.put(
  "/bpl-verification/update-status",
  verifyAdmin,
  updateApplicationStatus,
);
router.delete(
  "/bpl-verification/delete/:applicationId",
  verifyAdmin,
  deleteBplApplication,
);

router.get("/invoice/:transactionId", verifyToken, downloadInvoice);
// router.route("/submit-call-request").post(submitCallRequest);
// router.route("/call-requests").get(getAllCallRequests);

//workshopV2

module.exports = router;
