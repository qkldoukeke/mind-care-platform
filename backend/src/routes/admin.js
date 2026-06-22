import { Router } from "express";
import { allowRoles, auth } from "../middleware/auth.js";
import { Appointment, Article, Counselor, Course, Order, User } from "../models/index.js";
import { ok } from "../utils/response.js";

export const adminRoutes = Router();

adminRoutes.use(auth, allowRoles("admin", "auditor"));

adminRoutes.get("/overview", async (_req, res) => {
  const [users, counselors, appointments, courses, orders] = await Promise.all([
    User.count(),
    Counselor.count(),
    Appointment.count(),
    Course.count(),
    Order.count()
  ]);
  ok(res, { users, counselors, appointments, courses, orders });
});

adminRoutes.get("/users", async (_req, res) => {
  ok(res, { items: await User.findAll({ attributes: { exclude: ["passwordHash"] }, order: [["createdAt", "DESC"]] }) });
});

adminRoutes.get("/counselors", async (_req, res) => {
  const items = await Counselor.findAll({
    include: [{ model: User, attributes: ["id", "nickname", "email", "avatar", "status"] }],
    order: [["updatedAt", "DESC"]]
  });
  ok(res, { items });
});

adminRoutes.patch("/counselors/:id", async (req, res) => {
  const payload = {
    title: req.body.title,
    bio: req.body.bio,
    specialties: Array.isArray(req.body.specialties) ? req.body.specialties : [],
    style: req.body.style || "",
    years: Number(req.body.years || 0),
    price: Number(req.body.price || 0),
    licenseNo: req.body.licenseNo || "",
    certificateUrl: req.body.certificateUrl || "",
    availableSlots: Array.isArray(req.body.availableSlots) ? req.body.availableSlots : [],
    auditStatus: req.body.auditStatus
  };
  Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

  await Counselor.update(payload, { where: { id: req.params.id } });
  const counselor = await Counselor.findByPk(req.params.id, {
    include: [{ model: User, attributes: ["id", "nickname", "email", "avatar", "status"] }]
  });
  if (payload.auditStatus === "approved") {
    await User.update({ status: "active", role: "counselor" }, { where: { id: counselor.userId } });
  }
  ok(res, { counselor });
});

adminRoutes.patch("/users/:id/status", allowRoles("admin"), async (req, res) => {
  await User.update({ status: req.body.status }, { where: { id: req.params.id } });
  ok(res);
});

adminRoutes.get("/reviews", async (_req, res) => {
  const [counselors, courses, articles] = await Promise.all([
    Counselor.findAll({ where: { auditStatus: "pending" }, include: [{ model: User, attributes: ["id", "nickname", "email"] }] }),
    Course.findAll({ where: { status: "pending" }, include: [{ model: User, as: "Instructor", attributes: ["id", "nickname", "email"] }] }),
    Article.findAll({ where: { status: "pending" }, include: [{ model: User, as: "Author", attributes: ["id", "nickname", "email", "role"] }] })
  ]);
  ok(res, { counselors, courses, articles });
});

adminRoutes.patch("/counselors/:id/audit", async (req, res) => {
  await Counselor.update({ auditStatus: req.body.status }, { where: { id: req.params.id } });
  if (req.body.status === "approved") {
    const counselor = await Counselor.findByPk(req.params.id);
    await User.update({ status: "active", role: "counselor" }, { where: { id: counselor.userId } });
  } else if (req.body.status === "rejected") {
    const counselor = await Counselor.findByPk(req.params.id);
    await User.update({ status: "active" }, { where: { id: counselor.userId } });
  }
  ok(res);
});

adminRoutes.patch("/courses/:id/audit", async (req, res) => {
  await Course.update({
    status: req.body.status,
    reviewNote: req.body.reviewNote || "",
    reviewedAt: new Date(),
    reviewerId: req.user.id
  }, { where: { id: req.params.id } });
  ok(res);
});

adminRoutes.patch("/articles/:id/audit", async (req, res) => {
  await Article.update({
    status: req.body.status,
    reviewNote: req.body.reviewNote || "",
    reviewedAt: new Date(),
    reviewerId: req.user.id
  }, { where: { id: req.params.id } });
  ok(res);
});
