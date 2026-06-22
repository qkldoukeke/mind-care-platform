import bcrypt from "bcryptjs";
import { sequelize } from "./config/database.js";
import {
  Article,
  Counselor,
  Course,
  CourseChapter,
  PsychologicalTest,
  User
} from "./models/index.js";

await sequelize.sync({ force: true });

const passwordHash = await bcrypt.hash("Password123", 12);

const [, , , counselorUser] = await Promise.all([
  User.create({ email: "admin@mindcare.local", nickname: "平台管理员", role: "admin", passwordHash, privacyAcceptedAt: new Date() }),
  User.create({ email: "audit@mindcare.local", nickname: "审核专员", role: "auditor", passwordHash, privacyAcceptedAt: new Date() }),
  User.create({ email: "user@mindcare.local", nickname: "普通用户", role: "user", passwordHash, privacyAcceptedAt: new Date() }),
  User.create({ email: "counselor@mindcare.local", nickname: "林咨询师", role: "counselor", passwordHash, privacyAcceptedAt: new Date() })
]);

await Counselor.create({
  userId: counselorUser.id,
  title: "国家二级心理咨询师",
  bio: "擅长焦虑、亲密关系和职场压力议题，重视安全、稳定、合作的咨询关系。",
  specialties: ["焦虑", "亲密关系", "职场压力"],
  style: "认知行为取向 / 支持性咨询",
  years: 8,
  price: 299,
  rating: 4.9,
  consultationCount: 1260,
  licenseNo: "PSY-2026-0001",
  availableSlots: ["2026-06-03 10:00", "2026-06-03 15:00", "2026-06-04 20:00"],
  auditStatus: "approved"
});

const course = await Course.create({
  instructorId: counselorUser.id,
  title: "焦虑自助与情绪稳定训练",
  coverUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80",
  summary: "用 6 节短课学习焦虑识别、呼吸放松、认知重评和日常复盘。",
  category: "情绪管理",
  difficulty: "beginner",
  price: 99,
  status: "published",
  playbackUrl: "https://vjs.zencdn.net/v/oceans.mp4",
  durationMinutes: 96,
  tags: ["焦虑", "自助", "CBT"]
});

await CourseChapter.bulkCreate([
  { courseId: course.id, title: "识别焦虑的身体信号", sort: 1, durationMinutes: 16, freePreview: true, videoUrl: "https://vjs.zencdn.net/v/oceans.mp4" },
  { courseId: course.id, title: "三分钟呼吸空间", sort: 2, durationMinutes: 14, freePreview: true, videoUrl: "https://vjs.zencdn.net/v/oceans.mp4" },
  { courseId: course.id, title: "自动化想法记录", sort: 3, durationMinutes: 22, videoUrl: "https://vjs.zencdn.net/v/oceans.mp4" }
]);

await PsychologicalTest.bulkCreate([
  {
    code: "SDS",
    name: "抑郁自评量表 SDS 简版",
    description: "用于初步了解近两周情绪低落、兴趣下降、精力变化等状态。",
    questions: ["我感到情绪低落", "我觉得做事没有兴趣", "我容易疲惫", "我睡眠质量下降", "我对未来感到悲观"],
    scoringRules: { medium: 8, high: 14 }
  },
  {
    code: "SAS",
    name: "焦虑自评量表 SAS 简版",
    description: "用于初步了解紧张、担忧、坐立不安和躯体化焦虑程度。",
    questions: ["我感到紧张或着急", "我无缘无故感到害怕", "我容易心慌", "我难以放松", "我担心糟糕事情发生"],
    scoringRules: { medium: 8, high: 14 }
  }
]);

await Article.create({
  authorId: counselorUser.id,
  title: "什么时候应该寻求心理咨询？",
  content: "<p>当情绪困扰持续影响睡眠、工作、人际关系，或你独自支撑得很辛苦时，咨询可以成为一个稳定的支持空间。</p>",
  category: "咨询科普",
  tags: ["科普", "求助"],
  status: "published",
  likes: 42
});

console.log("Seed completed");
console.log("Accounts: admin@mindcare.local / user@mindcare.local / counselor@mindcare.local");
console.log("Password: Password123");

await sequelize.close();
