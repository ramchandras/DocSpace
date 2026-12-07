
const prisma = require("../config/database");

// Share a document with another registered user
async function shareDocument(req, res, next) {
  try {
    const { documentId } = req.params;
    const { email, permission } = req.body;

    if (!email || !["Viewer", "Editor"].includes(permission)) {
      return res.status(400).json({
        message: "Valid email and permission are required",
      });
    }

    // Only the document owner can share it
    const document = await prisma.document.findFirst({
      where: {
        id: documentId,
        ownerId: req.user.id,
      },
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found or you are not the owner",
      });
    }

    // Find recipient
    const recipient = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!recipient) {
      return res.status(404).json({
        message: "Recipient user not found",
      });
    }

    if (recipient.id === req.user.id) {
      return res.status(400).json({
        message: "You cannot share a document with yourself",
      });
    }

    const share = await prisma.documentShare.upsert({
      where: {
        documentId_userId: {
          documentId,
          userId: recipient.id,
        },
      },
      update: { permission },
      create: {
        documentId,
        userId: recipient.id,
        permission,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({
      message: "Document shared successfully",
      share,
    });
  } catch (error) {
    next(error);
  }
}

// Get document sharing details
async function getDocumentShares(req, res, next) {
  try {
    const { documentId } = req.params;

    const document = await prisma.document.findFirst({
      where: {
        id: documentId,
        ownerId: req.user.id,
      },
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found or you are not the owner",
      });
    }

    const shares = await prisma.documentShare.findMany({
      where: { documentId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json(shares);
  } catch (error) {
    next(error);
  }
}

// Remove sharing access
async function removeShare(req, res, next) {
  try {
    const { documentId, userId } = req.params;

    const document = await prisma.document.findFirst({
      where: {
        id: documentId,
        ownerId: req.user.id,
      },
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found or you are not the owner",
      });
    }

    await prisma.documentShare.deleteMany({
      where: {
        documentId,
        userId,
      },
    });

    res.json({
      message: "Sharing access removed successfully",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  shareDocument,
  getDocumentShares,
  removeShare,
};
