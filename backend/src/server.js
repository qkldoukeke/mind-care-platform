import http from "http";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { sequelize } from "./config/database.js";
import { registerSocket } from "./socket/index.js";
import { logger } from "./utils/logger.js";

const app = createApp();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: env.clientOrigin, credentials: true }
});

registerSocket(io);

try {
  await sequelize.authenticate();
  await sequelize.sync({ alter: env.nodeEnv === "development" });
  server.listen(env.port, () => {
    logger.info(`API listening on http://localhost:${env.port}`);
  });
} catch (error) {
  logger.error(error);
  process.exit(1);
}
