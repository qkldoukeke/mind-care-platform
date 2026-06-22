import { Router } from "express";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { PsychologicalTest, TestResult } from "../models/index.js";
import { ok } from "../utils/response.js";

export const testRoutes = Router();

testRoutes.get("/", async (_req, res) => {
  ok(res, { items: await PsychologicalTest.findAll({ attributes: ["id", "code", "name", "description"] }) });
});

testRoutes.get("/me/results", auth, async (req, res) => {
  ok(res, { items: await TestResult.findAll({ where: { userId: req.user.id }, order: [["createdAt", "DESC"]] }) });
});

testRoutes.get("/:id", async (req, res) => {
  ok(res, { test: await PsychologicalTest.findByPk(req.params.id) });
});

testRoutes.post("/:id/submit", auth, async (req, res) => {
  const input = z.object({ answers: z.array(z.number().min(0).max(4)) }).parse(req.body);
  const test = await PsychologicalTest.findByPk(req.params.id);
  const score = input.answers.reduce((sum, value) => sum + value, 0);
  const high = test.scoringRules?.high || 45;
  const medium = test.scoringRules?.medium || 25;
  const level = score >= high ? "高风险" : score >= medium ? "需要关注" : "状态平稳";
  const interpretation = score >= high
    ? "建议尽快预约咨询师进行深入评估；若出现自伤念头，请立即联系身边可信任的人或当地急救资源。"
    : score >= medium
      ? "建议保持规律作息，并考虑预约一次专业咨询。"
      : "当前结果整体平稳，可继续关注压力来源和情绪变化。";

  const result = await TestResult.create({
    userId: req.user.id,
    testId: test.id,
    answers: input.answers,
    score,
    level,
    interpretation,
    encryptedRawReport: JSON.stringify({ score, level, interpretation })
  });
  ok(res, { result });
});
