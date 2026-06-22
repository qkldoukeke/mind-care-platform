import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { User } from "../models/index.js";
import { signToken } from "../services/tokens.js";
import { fail, ok } from "../utils/response.js";

export const authRoutes = Router();

const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const registerSchema = z.object({
  email: z.string().email("请输入正确的邮箱"),
  password: z.string().min(8, "密码至少 8 位"),
  nickname: z.string().min(2, "昵称至少 2 个字符"),
  role: z.enum(["user", "counselor"]).default("user"),
  phone: z.string().optional()
});

authRoutes.post("/register", asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const exists = await User.findOne({ where: { email: input.email } });
  if (exists) return fail(400, "邮箱已注册", 400);

  const user = await User.create({
    ...input,
    passwordHash: await bcrypt.hash(input.password, 12),
    privacyAcceptedAt: new Date()
  });

  ok(res, {
    token: signToken(user),
    user: { id: user.id, email: user.email, nickname: user.nickname, role: user.role }
  });
}));

authRoutes.post("/login", asyncHandler(async (req, res) => {
  const input = z.object({
    email: z.string().email("请输入正确的邮箱"),
    password: z.string().min(1, "请输入密码")
  }).parse(req.body);
  const user = await User.findOne({ where: { email: input.email } });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    return fail(400, "邮箱或密码错误", 400);
  }
  if (user.status !== "active") return fail(403, "账号不可用", 403);

  ok(res, {
    token: signToken(user),
    user: { id: user.id, email: user.email, nickname: user.nickname, role: user.role }
  });
}));

authRoutes.get("/me", auth, asyncHandler(async (req, res) => {
  ok(res, { user: req.user });
}));
