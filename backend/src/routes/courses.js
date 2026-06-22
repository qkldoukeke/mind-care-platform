import { Router } from "express";
import { z } from "zod";
import { allowRoles, auth } from "../middleware/auth.js";
import { Course, CourseChapter, Evaluation, Order, User } from "../models/index.js";
import { fail, ok } from "../utils/response.js";

export const courseRoutes = Router();

courseRoutes.get("/", async (req, res) => {
  const { category, page = 1, pageSize = 12 } = req.query;
  const where = { status: "published" };
  if (category) where.category = category;
  const result = await Course.findAndCountAll({
    where,
    include: [{ model: User, as: "Instructor", attributes: ["id", "nickname", "avatar"] }],
    limit: Number(pageSize),
    offset: (Number(page) - 1) * Number(pageSize),
    order: [["createdAt", "DESC"]]
  });
  ok(res, { items: result.rows, total: result.count });
});

courseRoutes.get("/creator/me", auth, allowRoles("counselor", "admin"), async (req, res) => {
  const items = await Course.findAll({
    where: { instructorId: req.user.id },
    include: [CourseChapter],
    order: [["createdAt", "DESC"]]
  });
  ok(res, { items });
});

courseRoutes.get("/:id", async (req, res) => {
  const course = await Course.findByPk(req.params.id, {
    include: [
      { model: CourseChapter, order: [["sort", "ASC"]] },
      { model: User, as: "Instructor", attributes: ["id", "nickname", "avatar"] }
    ]
  });
  if (!course || course.status !== "published") return fail(404, "课程未上线或不存在", 404);
  const evaluations = await Evaluation.findAll({ where: { targetType: "course", targetId: req.params.id } });
  ok(res, { course, evaluations });
});

courseRoutes.post("/", auth, allowRoles("counselor", "admin"), async (req, res) => {
  const input = z.object({
    title: z.string(),
    coverUrl: z.string().optional(),
    summary: z.string(),
    category: z.string(),
    difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
    price: z.number().nonnegative(),
    playbackUrl: z.string().optional(),
    status: z.enum(["draft", "pending"]).default("pending"),
    chapters: z.array(z.object({
      title: z.string(),
      videoUrl: z.string().optional(),
      durationMinutes: z.number().int().optional(),
      freePreview: z.boolean().optional()
    })).default([])
  }).parse(req.body);
  const course = await Course.create({
    ...input,
    instructorId: req.user.id,
    status: req.user.role === "admin" && input.status === "pending" ? "published" : input.status,
    reviewedAt: req.user.role === "admin" ? new Date() : null,
    reviewerId: req.user.role === "admin" ? req.user.id : null
  });
  await CourseChapter.bulkCreate(input.chapters.map((chapter, index) => ({
    ...chapter,
    courseId: course.id,
    sort: index + 1
  })));
  ok(res, { course }, course.status === "published" ? "课程已发布" : "课程已提交审核");
});

courseRoutes.post("/:id/buy", auth, async (req, res) => {
  const course = await Course.findByPk(req.params.id);
  if (!course || course.status !== "published") return fail(404, "课程未上线或不存在", 404);
  const order = await Order.create({
    orderNo: `C${Date.now()}${course.id}`,
    userId: req.user.id,
    type: "course",
    targetId: course.id,
    amount: course.price
  });
  ok(res, { order });
});
