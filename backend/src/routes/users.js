import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { Evaluation, Notification, User } from "../models/index.js";
import { ok } from "../utils/response.js";

export const userRoutes = Router();

userRoutes.get("/profile", auth, async (req, res) => {
  ok(res, { user: req.user });
});

userRoutes.put("/profile", auth, async (req, res) => {
  const input = z.object({
    nickname: z.string().min(2).optional(),
    avatar: z.string().url().optional(),
    gender: z.enum(["unknown", "female", "male", "other"]).optional(),
    age: z.number().int().min(1).max(120).optional(),
    phone: z.string().optional()
  }).parse(req.body);

  await User.update(input, { where: { id: req.user.id } });
  ok(res, { user: await User.findByPk(req.user.id, { attributes: { exclude: ["passwordHash"] } }) });
});

userRoutes.put("/password", auth, async (req, res) => {
  const input = z.object({
    oldPassword: z.string(),
    newPassword: z.string().min(8)
  }).parse(req.body);
  const user = await User.findByPk(req.user.id);
  if (!(await bcrypt.compare(input.oldPassword, user.passwordHash))) {
    return res.status(400).json({ code: 400, message: "原密码错误", data: {} });
  }
  user.passwordHash = await bcrypt.hash(input.newPassword, 12);
  await user.save();
  ok(res);
});

userRoutes.get("/notifications", auth, async (req, res) => {
  ok(res, { items: await Notification.findAll({ where: { userId: req.user.id }, order: [["createdAt", "DESC"]] }) });
});

userRoutes.get("/evaluations", auth, async (req, res) => {
  ok(res, { items: await Evaluation.findAll({ where: { userId: req.user.id }, order: [["createdAt", "DESC"]] }) });
});
