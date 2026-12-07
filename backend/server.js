require("dotenv").config();

const app = require("./src/app");
const prisma = require("./src/config/database");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await prisma.$connect();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`DocSpace API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
}

startServer();