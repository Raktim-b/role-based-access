require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./src/config/dbCon");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./src/docs/swagger.json");
const logger = require("./src/utils/logger");
const router = require("./src/routes");

require("./src/model");

const app = express();
app.use(cors());
app.use(express.json());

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
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
  }
};

startServer();
