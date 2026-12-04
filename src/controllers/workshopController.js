const asyncHandler = require("../utils/asyncHandler");
const messageHelper = require("../utils/messageHelper");
const { errorResponse, successResponse } = require("../utils/responseHelper");
const Workshop = require("../models/workshop");
const WorkshopV2 = require("../models/workshop/workshopv2");
const QRCode = require("qrcode");
const { sendEmail } = require("../services/emailService");
const {
  getWorkshopDetailsEmailTemplate,
  getWorkshopMailInfo,
  MENTOONS_LOGO_URL,
  EMAIL_CIDS,
} = require("../utils/templates/workshopMailTemplate");

const {
  saveWorkshopEnquiriesToDB,
  getWorkshopEnquiriesFromDB,
  getWorkshopEnquiriesByIdFromDB,
  saveCallRequestToDB,
  getAllCallRequestFromDB,
  editCallRequestStatusFromDB,
  getCallRequestByIdFromDB,
  assignCallsToUserFromDB,
  reallocateCallFromDB,
  saveWorkshop,
} = require("../helpers/workshopHelper");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const IMAGE_EXTENSIONS = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

// Frontend base URL: FRONTEND_URL wins; otherwise localhost in dev, mentoons.com in production
const getFrontendBaseUrl = () => {
  // const isProd = process.env.NODE_ENV === "production";
  return "http://localhost:3000"
  //   (process.env.FRONTEND_URL ||
  //   (isProd ? "https://mentoons.com" : )
  // ).replace(/\/+$/, "");
};

const resolveAssetUrl = (src) => {
  if (/^https?:\/\//i.test(src)) return src;
  const base = (process.env.ASSETS_BASE_URL || getFrontendBaseUrl()).replace(
    /\/+$/,
    "",
  );
  return `${base}${encodeURI(src)}`;
};

const loadImage = async (src) => {
  if (!src) return null;
  try {
    const response = await fetch(resolveAssetUrl(src), {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const contentType = (response.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    if (!contentType.startsWith("image/")) return null;
    return {
      content: Buffer.from(await response.arrayBuffer()),
      contentType,
    };
  } catch (error) {
    console.warn("Email image failed to load:", src, error.message);
    return null;
  }
};

const toInlineAttachment = (image, cid) => ({
  filename: `${cid}.${IMAGE_EXTENSIONS[image.contentType] || "png"}`,
  content: image.content,
  contentType: image.contentType,
  contentDisposition: "inline",
  cid,
});

module.exports = {
  submitWorkshopForm: asyncHandler(async (req, res, next) => {
    const {
      firstname,
      lastname,
      email,
      phone,
      message,
      workshop,
      ageCategory,
    } = req.body;

    console.log(req.body, "bodyyyyyy");
    if (
      !firstname ||
      !lastname ||
      !email ||
      !phone ||
      !message ||
      !workshop ||
      !ageCategory
    ) {
      return errorResponse(res, 400, messageHelper.BAD_REQUEST);
    }
    const EnquiryData = await saveWorkshopEnquiriesToDB({
      firstname,
      lastname,
      email,
      phone: Number(phone.replace(/\s+/g, "")),
      message,
      workshop,
      ageCategory,
    });
    if (!EnquiryData) {
      return errorResponse(res, 500, messageHelper.SOMETHING_WENT_WRONG);
    }
    return successResponse(res, 200, messageHelper.FORM_SUBMITTED);
  }),

  sendWorkshopDetailsMail: asyncHandler(async (req, res) => {
    const { name, email, workshop, ageGroup } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanName || !cleanEmail || !workshop || !ageGroup) {
      return errorResponse(
        res,
        400,
        "Name, email, workshop and age group are required",
      );
    }

    if (
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      !EMAIL_REGEX.test(cleanEmail)
    ) {
      return errorResponse(
        res,
        400,
        "Please enter a valid name and email address",
      );
    }

    const info = getWorkshopMailInfo(workshop, ageGroup);
    if (!info) {
      return errorResponse(res, 400, "Invalid workshop or age group");
    }

    // Link used by the QR code, the button and the plain-text link in the email
    const frontendUrl = getFrontendBaseUrl();
    const joinParams = new URLSearchParams({
      workshop: info.name,
      age: info.ageKey,
    });
    const joinUrl = `${frontendUrl}/workshop-book-slot?${joinParams.toString()}`;

    const [logo, workshopLogo, banner, qrContent] = await Promise.all([
      loadImage(MENTOONS_LOGO_URL),
      loadImage(info.logo),
      loadImage(info.banner),
      QRCode.toBuffer(joinUrl, {
        type: "png",
        width: 360,
        margin: 1,
        errorCorrectionLevel: "M",
        color: { dark: "#1f1308", light: "#ffffff" },
      }).catch((error) => {
        console.warn("QR generation failed:", error.message);
        return null;
      }),
    ]);

    const qr = qrContent
      ? { content: qrContent, contentType: "image/png" }
      : null;

    const attachments = [
      logo && toInlineAttachment(logo, EMAIL_CIDS.logo),
      workshopLogo && toInlineAttachment(workshopLogo, EMAIL_CIDS.workshopLogo),
      banner && toInlineAttachment(banner, EMAIL_CIDS.banner),
      qr && toInlineAttachment(qr, EMAIL_CIDS.qr),
    ].filter(Boolean);

    const emailContent = getWorkshopDetailsEmailTemplate(
      cleanName,
      info,
      joinUrl,
      {
        logo: !!logo,
        workshopLogo: !!workshopLogo,
        banner: !!banner,
        qr: !!qr,
      },
    );

    try {
      await sendEmail({
        from:
          process.env.WORKSHOP_MAIL_FROM ||
          '"Mentoons Workshops" <hr@mentoons.com>',
        to: cleanEmail,
        subject: `Book your slot for ${info.name} (${info.ageLabel}) - Mentoons Workshops`,
        ...emailContent,
        attachments,
      });
    } catch (error) {
      console.error("Workshop details mail error:", error);
      return errorResponse(
        res,
        500,
        "We couldn't send the email right now. Please try again.",
      );
    }

    return successResponse(res, 200, "Workshop details sent to your email", {
      email: cleanEmail,
      workshop: info.name,
      ageGroup: info.ageLabel,
    });
  }),

  getWorkshopEnquiries: asyncHandler(async (req, res, next) => {
    const { search, page, limit, sort } = req.query;
    const EnquiryData = await getWorkshopEnquiriesFromDB(
      search,
      page,
      limit,
      sort,
    );
    if (!EnquiryData) {
      return errorResponse(res, 500, messageHelper.SOMETHING_WENT_WRONG);
    }
    return successResponse(
      res,
      200,
      messageHelper.ENQUIRY_DATA_FETCHED,
      EnquiryData,
    );
  }),

  getWorkshopEnquiriesById: asyncHandler(async (req, res, next) => {
    const { workshopId } = req.params;
    const EnquiryData = await getWorkshopEnquiriesByIdFromDB(workshopId);
    if (!EnquiryData) {
      return errorResponse(res, 404, messageHelper.ENQUIRY_NOT_FOUND);
    }
    return successResponse(
      res,
      200,
      messageHelper.ENQUIRY_DATA_FETCHED,
      EnquiryData,
    );
  }),

  submitCallRequest: asyncHandler(async (req, res, next) => {
    const { name, phone } = req.body;
    if (!name || !phone) {
      return errorResponse(res, 400, messageHelper.BAD_REQUEST);
    }
    const callRequestData = await saveCallRequestToDB({ name, phone });
    if (!callRequestData) {
      return errorResponse(res, 500, messageHelper.SOMETHING_WENT_WRONG);
    }
    return successResponse(
      res,
      200,
      messageHelper.CALL_SUBMITTED,
      callRequestData,
    );
  }),

  getAllCallRequests: asyncHandler(async (req, res, next) => {
    const { search, page, limit } = req.query;
    const callRequestData = await getAllCallRequestFromDB(search, page, limit);
    if (!callRequestData) {
      return errorResponse(res, 404, messageHelper.CALL_REQUEST_NOT_FOUND);
    }
    return successResponse(
      res,
      200,
      messageHelper.CALL_DATA_FETCHED,
      callRequestData,
    );
  }),

  getCallRequestById: asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const callRequestData = await getCallRequestByIdFromDB(id);
    if (!callRequestData) {
      return errorResponse(res, 404, messageHelper.CALL_REQUEST_NOT_FOUND);
    }
    return successResponse(
      res,
      200,
      messageHelper.CALL_DATA_FETCHED,
      callRequestData,
    );
  }),

  editCallRequestStatus: asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const { status } = req.body;
    const callRequestData = await editCallRequestStatusFromDB(id, status);
    if (!callRequestData) {
      return errorResponse(res, 404, messageHelper.CALL_REQUEST_NOT_FOUND);
    }
    return successResponse(
      res,
      200,
      messageHelper.CALL_STATUS_UPDATED,
      callRequestData,
    );
  }),
  assignCallsToUser: asyncHandler(async (req, res, next) => {
    const { userId } = req.params;
    const { callId } = req.body;
    const superAdminId = req.auth.userId;
    const assignedCalls = await assignCallsToUserFromDB(
      userId,
      callId,
      superAdminId,
    );
    if (!assignedCalls) {
      return errorResponse(res, 404, messageHelper.CALL_REQUEST_NOT_FOUND);
    }
    return successResponse(
      res,
      200,
      messageHelper.CALL_ALLOCATED,
      assignedCalls,
    );
  }),
  reallocateCallFromUser: asyncHandler(async (req, res, next) => {
    const { userId } = req.params;
    const { callId } = req.body;
    const superAdminId = req.auth.userId;
    const reallocatedCall = await reallocateCallFromDB(
      callId,
      userId,
      superAdminId,
    );
    if (!reallocatedCall) {
      return errorResponse(res, 404, messageHelper.CALL_REQUEST_NOT_FOUND);
    }
    return successResponse(
      res,
      200,
      messageHelper.CALL_REALLOCATED,
      reallocatedCall,
    );
  }),

  addWorkshop: asyncHandler(async (req, res) => {
    try {
      const data = req.body;
      const { workshop } = await saveWorkshop(data);
      return successResponse(
        res,
        201,
        "Workshop created successfully",
        workshop,
      );
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message || "Failed to create workshop",
      });
    }
  }),

  getWorkshopById: asyncHandler(async (req, res) => {
    try {
      const { workshopId } = req.params;

      const workshop = await Workshop.findById({ _id: workshopId });
      return res.status(200).json({
        success: true,
        message: "Workshop fetched successfully",
        workshop,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }),

  editWorkshop: asyncHandler(async (req, res) => {
    const { workshopId } = req.params;
    const updateContent = req.body;

    const { categoryName, subtitle, workshops, description } = updateContent;

    if (!categoryName) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    if (!subtitle) {
      return res.status(400).json({
        success: false,
        message: "Subtitle is required",
      });
    }

    if (!description) {
      return res.status(400).json({
        success: false,
        message: "Description is required",
      });
    }

    if (!workshops || !Array.isArray(workshops) || workshops.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one workshop is required",
      });
    }

    for (const workshop of workshops) {
      const { workshopName, whyChooseUs, ageGroups, overview } = workshop;

      if (!workshopName) {
        return res.status(400).json({
          success: false,
          message: "Workshop name is required",
        });
      }

      if (!overview) {
        return res.status(400).json({
          success: false,
          message: "Workshop overview is required",
        });
      }

      if (
        !whyChooseUs ||
        !Array.isArray(whyChooseUs) ||
        whyChooseUs.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: `At least one 'Why Choose Us' item is required for workshop ${workshopName}`,
        });
      }

      for (const item of whyChooseUs) {
        if (!item.heading || !item.description) {
          return res.status(400).json({
            success: false,
            message: `Each 'Why Choose Us' item in workshop ${workshopName} must have a heading and description`,
          });
        }
      }

      if (!ageGroups || !Array.isArray(ageGroups) || ageGroups.length === 0) {
        return res.status(400).json({
          success: false,
          message: `At least one age group is required for workshop ${workshopName}`,
        });
      }

      for (const group of ageGroups) {
        if (
          !group.ageRange ||
          !["6-12", "13-19", "20+"].includes(group.ageRange)
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid age range for workshop ${workshopName}: must be one of '6-12', '13-19', or '20+'`,
          });
        }

        if (!group.serviceOverview) {
          return res.status(400).json({
            success: false,
            message: `Service overview is required for age group ${group.ageRange} in workshop ${workshopName}`,
          });
        }

        if (
          !group.benefits ||
          !Array.isArray(group.benefits) ||
          group.benefits.length === 0
        ) {
          return res.status(400).json({
            success: false,
            message: `At least one benefit is required for age group ${group.ageRange} in workshop ${workshopName}`,
          });
        }

        for (const benefit of group.benefits) {
          if (!benefit.title || !benefit.description) {
            return res.status(400).json({
              success: false,
              message: `Each benefit in age group ${group.ageRange} of workshop ${workshopName} must have a title and description`,
            });
          }
        }

        if (!group.image) {
          return res.status(400).json({
            success: false,
            message: `Image is required for age group ${group.ageRange} in workshop ${workshopName}`,
          });
        }
      }
    }

    const existingWorkshop = await Workshop.findOne({
      categoryName,
      _id: { $ne: workshopId },
    });

    if (existingWorkshop) {
      return res.status(400).json({
        success: false,
        message: "Workshop category with this name already exists",
      });
    }

    const workshop = await Workshop.findByIdAndUpdate(
      workshopId,
      { $set: { categoryName, subtitle, workshops, description } },
      { new: true, runValidators: true },
    );

    if (!workshop) {
      return res.status(404).json({
        success: false,
        message: "Workshop not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Workshop updated successfully",
      data: workshop,
    });
  }),

  deleteWorkshopImage: asyncHandler(async (req, res) => {
    const { workshopId, ageRange } = req.params;

    const updatedWorkshop = await Workshop.findOneAndUpdate(
      { _id: workshopId, "ageGroups.ageRange": ageRange },
      { $set: { "ageGroups.$.image": null } },
      { new: true },
    );

    if (!updatedWorkshop) {
      return res.status(404).json({
        success: false,
        message: "Workshop or age group not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
      data: updatedWorkshop,
    });
  }),

  getAllWorkshops: asyncHandler(async (req, res) => {
    try {
      let { page, limit, sortBy, sortOrder, search, ...filters } = req.query;

      const noParams =
        !page &&
        !limit &&
        !sortBy &&
        !sortOrder &&
        !search &&
        Object.keys(filters).length === 0;

      if (noParams) {
        const workshops = await Workshop.find().lean();

        if (!workshops || workshops.length === 0) {
          return res.status(404).json({
            success: false,
            error: "No workshops found",
          });
        }

        return successResponse(
          res,
          200,
          "All workshops fetched successfully",
          workshops,
        );
      }

      page = parseInt(page) || 1;
      limit = parseInt(limit) || 10;
      sortBy = sortBy || "createdAt";
      sortOrder = sortOrder || "desc";

      const query = {};

      if (search && typeof search === "string") {
        query.$or = [
          { workshopName: { $regex: search, $options: "i" } },
          {
            whyChooseUs: {
              $elemMatch: {
                $or: [
                  { heading: { $regex: search, $options: "i" } },
                  { description: { $regex: search, $options: "i" } },
                ],
              },
            },
          },
        ];
      }

      for (const key in filters) {
        if (filters[key]) {
          if (["workshopName", "createdAt"].includes(key)) {
            query[key] = { $regex: filters[key], $options: "i" };
          } else {
            query[key] = filters[key];
          }
        }
      }

      const totalDocuments = await Workshop.countDocuments(query);

      const sortOptions = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

      const workshops = await Workshop.find(query)
        .sort(sortOptions)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

      if (!workshops || workshops.length === 0) {
        return res.status(404).json({
          success: false,
          error: "No workshops found",
        });
      }

      return successResponse(res, 200, "Workshops fetched successfully", {
        workshops,
        pagination: {
          totalDocuments,
          currentPage: page,
          totalPages: Math.ceil(totalDocuments / limit),
          pageSize: workshops.length,
          hasNextPage: page * limit < totalDocuments,
          hasPrevPage: page > 1,
        },
      });
    } catch (error) {
      console.error("Error in getAllWorkshops:", error.message);
      return res.status(500).json({
        success: false,
        error: "Server error while fetching workshops",
      });
    }
  }),

  deleteWorkshop: asyncHandler(async (req, res) => {
    const { workshopId } = req.params;

    await Workshop.findByIdAndDelete(workshopId);

    return res.status(200).json({ message: "Workshop deleted successfully" });
  }),

  getAllWorkshopV2: asyncHandler(async (req, res) => {
    const workshops = await WorkshopV2.find({ isActive: true }).lean();

    console.log(workshops);
    if (!workshops || workshops.length === 0) {
      return errorResponse(res, 404, "No workshops found");
    }

    return successResponse(
      res,
      200,
      "WorkshopV2 fetched successfully",
      workshops,
    );
  }),

  addWorkshopV2: asyncHandler(async (req, res) => {
    const data = req.body;
    console.log(data);

    if (!data.workshopCode || !data.name || !data.plans) {
      return errorResponse(res, 400, messageHelper.BAD_REQUEST);
    }

    const existing = await WorkshopV2.findOne({
      workshopCode: data.workshopCode,
    });

    if (existing) {
      return errorResponse(res, 400, "Workshop already exists");
    }

    const workshop = await WorkshopV2.create(data);

    return successResponse(
      res,
      201,
      "WorkshopV2 created successfully",
      workshop,
    );
  }),
};
