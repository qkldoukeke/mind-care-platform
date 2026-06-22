import { AppError } from "../utils/response.js";
import { logger } from "../utils/logger.js";

export const notFound = (req, _res, next) => {
  next(new AppError(404, "资源不存在", 404));
};

export const errorHandler = (err, _req, res, _next) => {
  if (err.name === "ZodError") {
    return res.status(400).json({
      code: 400,
      message: err.issues?.[0]?.message || "参数错误",
      data: { issues: err.issues || [] }
    });
  }

  const status = err.status || 500;
  const code = err.code || 500;
  if (status >= 500) {
    logger.error(err);
  }
  res.status(status).json({
    code,
    message: err.message || "服务器错误",
    data: {}
  });
};
