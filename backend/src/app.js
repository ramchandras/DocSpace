
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const documentRoutes = require("./routes/document.routes");
const sharingRoutes = require("./routes/sharing.routes");
const uploadRoutes = require("./routes/upload.routes.js");

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://doc-space-sage.vercel.app",
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "DocSpace API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/sharing", sharingRoutes);
app.use("/api/upload", uploadRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    message: err.status ? err.message : "Internal server error",
  });
});

module.exports = app;
