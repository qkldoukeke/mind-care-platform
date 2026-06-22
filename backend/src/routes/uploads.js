import crypto from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { uploadObject } from "../services/storage.js";
import { ok } from "../utils/response.js";

export const uploadRoutes = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 * 500 }
});

const typeConfig = {
  avatar: { folder: "avatars", maxSize: 5 * 1024 * 1024, mime: /^image\// },
  certificate: { folder: "certificates", maxSize: 20 * 1024 * 1024, mime: /^(image\/|application\/pdf)/ },
  courseCover: { folder: "course-covers", maxSize: 10 * 1024 * 1024, mime: /^image\// },
  courseVideo: { folder: "course-videos", maxSize: 500 * 1024 * 1024, mime: /^video\// },
  attachment: { folder: "attachments", maxSize: 50 * 1024 * 1024, mime: /^.+$/ }
};

uploadRoutes.post("/", auth, upload.single("file"), async (req, res) => {
  const { type } = z.object({
    type: z.enum(["avatar", "certificate", "courseCover", "courseVideo", "attachment"])
  }).parse(req.body);

  const config = typeConfig[type];
  if (!req.file) {
    return res.status(400).json({ code: 400, message: "请上传文件", data: {} });
  }
  if (req.file.size > config.maxSize || !config.mime.test(req.file.mimetype)) {
    return res.status(400).json({ code: 400, message: "文件类型或大小不符合要求", data: {} });
  }

  const ext = req.file.originalname.includes(".") ? req.file.originalname.split(".").pop() : "bin";
  const key = `${config.folder}/${req.user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const url = await uploadObject({
    key,
    buffer: req.file.buffer,
    contentType: req.file.mimetype
  });

  ok(res, {
    url,
    key,
    type,
    filename: req.file.originalname,
    size: req.file.size,
    mimeType: req.file.mimetype
  });
});
