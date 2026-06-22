import { Router } from "express";
import { z } from "zod";
import xss from "xss";
import { allowRoles, auth } from "../middleware/auth.js";
import { Article, Comment, User } from "../models/index.js";
import { ok } from "../utils/response.js";

export const articleRoutes = Router();

articleRoutes.get("/", async (req, res) => {
  const { category } = req.query;
  const where = { status: "published" };
  if (category) where.category = category;
  const items = await Article.findAll({
    where,
    include: [{ model: User, as: "Author", attributes: ["nickname", "avatar", "role"] }],
    order: [["createdAt", "DESC"]]
  });
  ok(res, { items });
});

articleRoutes.get("/creator/me", auth, allowRoles("counselor", "admin"), async (req, res) => {
  const items = await Article.findAll({
    where: { authorId: req.user.id },
    order: [["createdAt", "DESC"]]
  });
  ok(res, { items });
});

articleRoutes.post("/", auth, async (req, res) => {
  const input = z.object({
    title: z.string(),
    content: z.string(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    status: z.enum(["draft", "pending"]).default("pending")
  }).parse(req.body);
  const article = await Article.create({
    ...input,
    content: xss(input.content),
    authorId: req.user.id,
    status: req.user.role === "admin" && input.status === "pending" ? "published" : input.status,
    reviewedAt: req.user.role === "admin" ? new Date() : null,
    reviewerId: req.user.role === "admin" ? req.user.id : null
  });
  ok(res, { article });
});

articleRoutes.post("/:id/comments", auth, async (req, res) => {
  const input = z.object({ content: z.string().min(1) }).parse(req.body);
  const comment = await Comment.create({
    articleId: req.params.id,
    userId: req.user.id,
    content: xss(input.content)
  });
  ok(res, { comment });
});
