
const prisma = require("../config/database");

// GET: Fetch all documents accessible to the logged-in user
async function getDocuments(req, res, next) {
  try {
    const documents = await prisma.document.findMany({
      where: {
        OR: [
          { ownerId: req.user.id },
          {
            shares: {
              some: { userId: req.user.id },
            },
          },
        ],
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        shares: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    res.json(documents);
  } catch (error) {
    next(error);
  }
}

// POST: Create a new document
async function createDocument(req, res, next) {
  try {
    const { title, content } = req.body;

    const document = await prisma.document.create({
      data: {
        title: title?.trim() || "Untitled Document",
        content: content || {
          type: "doc",
          content: [{ type: "paragraph" }],
        },
        ownerId: req.user.id,
      },
    });

    res.status(201).json(document);
  } catch (error) {
    next(error);
  }
}

// GET: Fetch one document
async function getDocumentById(req, res, next) {
  try {
    const { id } = req.params;

    const document = await prisma.document.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user.id },
          {
            shares: {
              some: { userId: req.user.id },
            },
          },
        ],
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        shares: true,
      },
    });

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    res.json(document);
  } catch (error) {
    next(error);
  }
}

// PUT: Update a document
async function updateDocument(req, res, next) {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    const document = await prisma.document.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user.id },
          {
            shares: {
              some: {
                userId: req.user.id,
                permission: "Editor",
              },
            },
          },
        ],
      },
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found or you don't have edit permission",
      });
    }

    const updatedDocument = await prisma.document.update({
      where: { id },
      data: {
        ...(typeof title === "string" && { title: title.trim() }),
        ...(content !== undefined && { content }),
      },
    });

    res.json(updatedDocument);
  } catch (error) {
    next(error);
  }
}

// DELETE: Only the owner can delete a document
async function deleteDocument(req, res, next) {
  try {
    const { id } = req.params;

    const document = await prisma.document.findFirst({
      where: {
        id,
        ownerId: req.user.id,
      },
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found or you are not the owner",
      });
    }

    await prisma.document.delete({ where: { id } });

    res.json({ message: "Document deleted successfully" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDocuments,
  createDocument,
  getDocumentById,
  updateDocument,
  deleteDocument,
};
