require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const swaggerUi = require("swagger-ui-express");
const sequelize = require("./src/config/dbCon");
const swaggerDocument = require("./src/docs/swagger.json");
const logger = require("./src/utils/logger");
const router = require("./src/routes");

require("./src/model");

const app = express();
app.use(
  cors({
    // origin: "https://access.mokhsh.com",
    origin: [
      "https://localhost:5173",
      "https://role-based-access-nsxj.vercel.app",
    ],

    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use("/api/v1", router);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
const PORT = process.env.PORT;

const startServer = async () => {
  try {
    // Check database connection
    await sequelize.authenticate();
    logger.info("Database connected");

    // Sync all models
    await sequelize.sync({ force: false });
    logger.info("Database synced");

    // Start server
    // app.listen(PORT, "127.0.0.1", () => {
    //   logger.info(`Server running on port ${PORT}`);
    // });
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
  }
};

startServer();
