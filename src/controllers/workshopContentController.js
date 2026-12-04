const mongoose = require("mongoose");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/responseHelper");
const Workshop = require("../models/workshop");
const {
  createWorkshop,
  updateWorkshop,
  decoratePlans,
} = require("../helpers/workshopContentHelper");

const sendError = (res, error) => {
  console.error("Workshop error:", error.message);
  return res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || "Something went wrong",
  });
};

module.exports = {
  addWorkshop: asyncHandler(async (req, res) => {
    try {
      const workshop = await createWorkshop(req.body);
      return successResponse(
        res,
        201,
        "Workshop created successfully",
        workshop,
      );
    } catch (error) {
      return sendError(res, error);
    }
  }),

  // Public list. Use ?active=true to get only active workshops, ?age=6-12 to only keep one age group
  getAllWorkshops: asyncHandler(async (req, res) => {
    try {
      const { active, age } = req.query;
      const query = active === "true" ? { isActive: true } : {};
      if (age) query["ageGroups.ageRange"] = age;

      const workshops = await Workshop.find(query)
        .sort({ createdAt: 1 })
        .lean();

      const result = workshops.map((workshop) => {
        const decorated = decoratePlans(workshop);
        if (age) {
          decorated.ageGroups = decorated.ageGroups.filter(
            (group) => group.ageRange === age,
          );
        }
        return decorated;
      });

      return successResponse(
        res,
        200,
        "Workshops fetched successfully",
        result,
      );
    } catch (error) {
      return sendError(res, error);
    }
  }),

  // Raw document for the admin edit form
  getWorkshopById: asyncHandler(async (req, res) => {
    try {
      const { workshopId } = req.params;
      if (!mongoose.isValidObjectId(workshopId)) {
        return res
          .status(400)
          .json({ success: false, error: "Invalid workshop id" });
      }

      const workshop = await Workshop.findById(workshopId).lean();
      if (!workshop) {
        return res
          .status(404)
          .json({ success: false, error: "Workshop not found" });
      }

      return res.status(200).json({
        success: true,
        message: "Workshop fetched successfully",
        workshop,
      });
    } catch (error) {
      return sendError(res, error);
    }
  }),

  editWorkshop: asyncHandler(async (req, res) => {
    try {
      const workshop = await updateWorkshop(req.params.workshopId, req.body);
      if (!workshop) {
        return res
          .status(404)
          .json({ success: false, error: "Workshop not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Workshop updated successfully",
        data: workshop,
      });
    } catch (error) {
      return sendError(res, error);
    }
  }),

  deleteWorkshop: asyncHandler(async (req, res) => {
    try {
      const { workshopId } = req.params;
      if (!mongoose.isValidObjectId(workshopId)) {
        return res
          .status(400)
          .json({ success: false, error: "Invalid workshop id" });
      }
      const deleted = await Workshop.findByIdAndDelete(workshopId);
      if (!deleted) {
        return res
          .status(404)
          .json({ success: false, error: "Workshop not found" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Workshop deleted successfully" });
    } catch (error) {
      return sendError(res, error);
    }
  }),
};
