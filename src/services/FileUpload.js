const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const dotenv = require("dotenv");
const { v4: uuidv4 } = require("uuid");
const sharp = require("sharp");

dotenv.config();

// Initialize S3Client with credentials
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Reusable image conversion function
async function convertToAvif(fileBuffer, mimetype, originalname) {
  let fileExtension = originalname.split(".").pop();

  // Convert images to AVIF, except existing AVIF images
  if (mimetype.startsWith("image/") && mimetype !== "image/avif") {
    const startTime = Date.now();
    const originalSize = fileBuffer.length;

    fileBuffer = await sharp(fileBuffer, {
      limitInputPixels: 25000000,
    })
      .rotate()
      .avif({
        quality: 70,
        effort: 2,
      })
      .toBuffer();

    mimetype = "image/avif";
    fileExtension = "avif";

    console.log("AVIF Conversion:", {
      originalName: originalname,
      originalSize: `${(originalSize / 1024).toFixed(2)} KB`,
      convertedSize: `${(fileBuffer.length / 1024).toFixed(2)} KB`,
      reduction: `${((1 - fileBuffer.length / originalSize) * 100).toFixed(
        2,
      )}%`,
      conversionTime: `${Date.now() - startTime} ms`,
    });
  }

  if (mimetype === "image/avif") {
    fileExtension = "avif";
  }

  return {
    fileBuffer,
    mimetype,
    fileExtension,
  };
}

// Upload file to primary S3 bucket
async function uploadFile(fileBuffer, userId, mimetype, originalname) {
  try {
    // Convert image to AVIF
    const processedFile = await convertToAvif(
      fileBuffer,
      mimetype,
      originalname,
    );

    // Generate unique filename
    const fileExtension = processedFile.fileExtension;
    const uniqueFileName = `${uuidv4()}.${fileExtension}`;
    const key = `uploads/${userId}/${Date.now()}-${uniqueFileName}`;

    // Prepare S3 upload parameters
    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      Body: processedFile.fileBuffer,
      ContentType: processedFile.mimetype,
      ACL: "public-read",
      Metadata: {
        userId: String(userId),
        originalFileName: encodeURIComponent(originalname),
        uploadTimestamp: Date.now().toString(),
      },
    };

    // Upload the file using AWS SDK v3
    const command = new PutObjectCommand(params);
    await s3.send(command);

    // Generate public URL
    const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    return {
      url: fileUrl,
      key: key,
      originalName: originalname,
      mimetype: processedFile.mimetype,
      uploadedAt: new Date().toISOString(),
      userId: userId,
      fileSize: processedFile.fileBuffer.length,
    };
  } catch (error) {
    console.error("Detailed S3 Upload Error:", {
      message: error.message,
      code: error.name,
      userId: userId,
      originalName: originalname,
    });

    throw new Error(`S3 Upload Failed: ${error.message}`);
  }
}

// Upload file to Mentor Mahesh S3 bucket
async function uploadFileToMentorMahesh(
  fileBuffer,
  userId,
  mimetype,
  originalname,
) {
  try {
    // Convert image to AVIF
    const processedFile = await convertToAvif(
      fileBuffer,
      mimetype,
      originalname,
    );

    // Generate unique filename
    const fileExtension = processedFile.fileExtension;
    const uniqueFileName = `${uuidv4()}.${fileExtension}`;
    const key = `uploads/${userId}/${Date.now()}-${uniqueFileName}`;

    // Prepare S3 upload parameters
    const params = {
      Bucket: process.env.AWS_BUCKET_NAME_MENTORMAHESH,
      Key: key,
      Body: processedFile.fileBuffer,
      ContentType: processedFile.mimetype,
      ACL: "public-read",
      Metadata: {
        userId: String(userId),
        originalFileName: encodeURIComponent(originalname),
        uploadTimestamp: Date.now().toString(),
      },
    };

    // Upload the file using AWS SDK v3
    const command = new PutObjectCommand(params);
    await s3.send(command);

    // Generate public URL
    const fileUrl = `https://${process.env.AWS_BUCKET_NAME_MENTORMAHESH}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    return {
      url: fileUrl,
      key: key,
      originalName: originalname,
      mimetype: processedFile.mimetype,
      uploadedAt: new Date().toISOString(),
      userId: userId,
      fileSize: processedFile.fileBuffer.length,
    };
  } catch (error) {
    console.error("Detailed S3 Upload Error:", {
      message: error.message,
      code: error.name,
      userId: userId,
      originalName: originalname,
    });

    throw new Error(`S3 Upload Failed: ${error.message}`);
  }
}

module.exports = { uploadFile, uploadFileToMentorMahesh };
