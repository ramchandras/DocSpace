
const prisma = require("../config/database.js");

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file to upload.",
      });
    }

    const document = await prisma.document.create({
      data: {
        title: req.file.originalname,
        content: {
          type: "doc",
          content: [{ type: "paragraph" }],
        },
        ownerId: req.user.id,
        fileName: req.file.originalname,
        filePath: req.file.filename,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
      },
    });

    res.status(201).json({
      success: true,
      message: "File uploaded successfully.",
      document,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadDocument };
