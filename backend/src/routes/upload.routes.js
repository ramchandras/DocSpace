
const express = require("express");
const { uploadDocument } = require("../controllers/upload.controller.js");
const authMiddleware = require("../middleware/auth.middleware.js");
const upload = require("../middleware/upload.middleware.js");
const router = express.Router();

router.post(
  "/",
  authMiddleware,
  upload.single("file"),
  uploadDocument
);

module.exports = router;
