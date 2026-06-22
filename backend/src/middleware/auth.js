import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/index.js";
import { fail } from "../utils/response.js";

export const auth = async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return fail(401, "未授权", 401);

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findByPk(payload.id, {
      attributes: { exclude: ["passwordHash"] }
    });
    if (!user || user.status !== "active") return fail(401, "账号不可用或未登录", 401);
    req.user = user;
    next();
  } catch {
    fail(401, "登录已过期", 401);
  }
};

export const allowRoles = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return fail(403, "禁止访问", 403);
  }
  next();
};
