
const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth.middleware");

const {
  shareDocument,
  getDocumentShares,
  removeShare,
} = require("../controllers/sharing.controller");

router.use(authenticate);

router.post("/:documentId", shareDocument);
router.get("/:documentId", getDocumentShares);
router.delete("/:documentId/:userId", removeShare);

module.exports = router;
