import compression from "compression";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { routes } from "./routes/index.js";

const swaggerDocument = {
  openapi: "3.0.0",
  info: { title: "心理咨询平台 API", version: "1.0.0" },
  servers: [{ url: "http://localhost:8080/api/v1" }],
  paths: {
    "/auth/login": { post: { summary: "邮箱密码登录" } },
    "/counselors": { get: { summary: "咨询师列表" } },
    "/appointments": { post: { summary: "创建咨询预约" } },
    "/courses": { get: { summary: "视频课程列表" } },
    "/tests": { get: { summary: "心理测评列表" } }
  }
};

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(compression());
  app.use(cors({ origin: env.clientOrigin, credentials: true }));
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan("combined"));
  app.use(rateLimit({ windowMs: 60_000, max: 180 }));

  app.get("/api/health", (_req, res) => {
    res.json({ code: 200, message: "success", data: { status: "ok" } });
  });

  app.use("/api/v1", routes);
  app.use("/api", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.use(notFound);
  app.use(errorHandler);

  return app;
};
