
const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth.middleware.js");

const {
  getDocuments,
  createDocument,
  getDocumentById,
  updateDocument,
  deleteDocument,
} = require("../controllers/document.controller");

router.use(authenticate);

router.get("/", getDocuments);
router.post("/", createDocument);
router.get("/:id", getDocumentById);
router.put("/:id", updateDocument);
router.delete("/:id", deleteDocument);

module.exports = router;
