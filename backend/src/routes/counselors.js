import { Router } from "express";
import { Op } from "sequelize";
import { z } from "zod";
import { allowRoles, auth } from "../middleware/auth.js";
import { Counselor, Evaluation, User } from "../models/index.js";
import { ok } from "../utils/response.js";

export const counselorRoutes = Router();

const counselorSchema = z.object({
  title: z.string().min(2),
  bio: z.string().min(10),
  specialties: z.array(z.string()).default([]),
  style: z.string().optional(),
  years: z.number().int().min(0).default(0),
  price: z.number().positive(),
  licenseNo: z.string().min(2),
  certificateUrl: z.string().optional(),
  availableSlots: z.array(z.string()).default([])
});

counselorRoutes.get("/", async (req, res) => {
  const { specialty, minPrice, maxPrice, page = 1, pageSize = 12 } = req.query;
  const where = { auditStatus: "approved" };
  if (specialty) where.specialties = { [Op.like]: `%${specialty}%` };
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price[Op.gte] = Number(minPrice);
    if (maxPrice) where.price[Op.lte] = Number(maxPrice);
  }

  const result = await Counselor.findAndCountAll({
    where,
    include: [{ model: User, attributes: ["id", "nickname", "avatar", "gender"] }],
    limit: Number(pageSize),
    offset: (Number(page) - 1) * Number(pageSize),
    order: [["rating", "DESC"]]
  });
  ok(res, { items: result.rows, total: result.count });
});

counselorRoutes.get("/me", auth, allowRoles("user", "counselor"), async (req, res) => {
  const counselor = await Counselor.findOne({
    where: { userId: req.user.id },
    include: [{ model: User, attributes: ["id", "nickname", "avatar", "gender"] }]
  });
  ok(res, { counselor });
});

counselorRoutes.get("/:id", async (req, res) => {
  const counselor = await Counselor.findByPk(req.params.id, {
    include: [{ model: User, attributes: ["id", "nickname", "avatar", "gender"] }]
  });
  const evaluations = await Evaluation.findAll({
    where: { targetType: "counselor", targetId: req.params.id },
    limit: 10,
    order: [["createdAt", "DESC"]]
  });
  ok(res, { counselor, evaluations });
});

counselorRoutes.post("/apply", auth, allowRoles("user", "counselor"), async (req, res) => {
  const input = counselorSchema.parse(req.body);
  const existing = await Counselor.findOne({ where: { userId: req.user.id } });

  if (existing) {
    await existing.update({ ...input, auditStatus: "pending" });
    return ok(res, { counselor: existing }, "咨询师资料已更新，等待审核");
  }

  const counselor = await Counselor.create({ ...input, userId: req.user.id, auditStatus: "pending" });
  ok(res, { counselor }, "入驻申请已提交");
});

counselorRoutes.put("/me", auth, allowRoles("counselor"), async (req, res) => {
  const input = counselorSchema.parse(req.body);
  const counselor = await Counselor.findOne({ where: { userId: req.user.id } });
  if (!counselor) return ok(res, { counselor: null }, "未找到咨询师资料");

  await counselor.update({ ...input, auditStatus: "pending" });
  ok(res, { counselor }, "咨询师资料已更新，等待审核");
});

counselorRoutes.put("/me/schedule", auth, allowRoles("counselor"), async (req, res) => {
  const input = z.object({ availableSlots: z.array(z.string()) }).parse(req.body);
  const counselor = await Counselor.findOne({ where: { userId: req.user.id } });
  counselor.availableSlots = input.availableSlots;
  await counselor.save();
  ok(res, { counselor });
});
