import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const User = sequelize.define("User", {
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  phone: { type: DataTypes.STRING, unique: true },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  nickname: { type: DataTypes.STRING, allowNull: false },
  avatar: DataTypes.STRING,
  gender: DataTypes.ENUM("unknown", "female", "male", "other"),
  age: DataTypes.INTEGER,
  role: {
    type: DataTypes.ENUM("user", "counselor", "admin", "auditor", "support"),
    allowNull: false,
    defaultValue: "user"
  },
  status: {
    type: DataTypes.ENUM("active", "disabled", "pending"),
    allowNull: false,
    defaultValue: "active"
  },
  realNameStatus: {
    type: DataTypes.ENUM("none", "pending", "approved", "rejected"),
    allowNull: false,
    defaultValue: "none"
  },
  privacyAcceptedAt: DataTypes.DATE,
  encryptedIdentity: DataTypes.TEXT
});

export const Counselor = sequelize.define("Counselor", {
  title: DataTypes.STRING,
  bio: DataTypes.TEXT,
  specialties: DataTypes.JSON,
  style: DataTypes.STRING,
  years: { type: DataTypes.INTEGER, defaultValue: 0 },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 299 },
  rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 5 },
  consultationCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  licenseNo: DataTypes.STRING,
  certificateUrl: DataTypes.STRING,
  availableSlots: DataTypes.JSON,
  auditStatus: {
    type: DataTypes.ENUM("draft", "pending", "approved", "rejected", "suspended"),
    defaultValue: "draft"
  }
});

export const Appointment = sequelize.define("Appointment", {
  startsAt: { type: DataTypes.DATE, allowNull: false },
  endsAt: DataTypes.DATE,
  method: { type: DataTypes.ENUM("text", "voice", "video"), allowNull: false },
  status: {
    type: DataTypes.ENUM("pending_payment", "scheduled", "in_progress", "completed", "cancelled", "refunded"),
    defaultValue: "pending_payment"
  },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  riskFlag: { type: DataTypes.ENUM("none", "attention", "crisis"), defaultValue: "none" }
});

export const ConsultationRecord = sequelize.define("ConsultationRecord", {
  encryptedTranscript: DataTypes.TEXT("long"),
  notes: DataTypes.TEXT,
  attachments: DataTypes.JSON,
  durationMinutes: DataTypes.INTEGER,
  endedAt: DataTypes.DATE
});

export const Course = sequelize.define("Course", {
  title: { type: DataTypes.STRING, allowNull: false },
  coverUrl: DataTypes.STRING,
  summary: DataTypes.TEXT,
  category: DataTypes.STRING,
  difficulty: { type: DataTypes.ENUM("beginner", "intermediate", "advanced"), defaultValue: "beginner" },
  price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  status: { type: DataTypes.ENUM("draft", "pending", "published", "rejected"), defaultValue: "draft" },
  reviewNote: DataTypes.TEXT,
  reviewedAt: DataTypes.DATE,
  playbackUrl: DataTypes.STRING,
  durationMinutes: DataTypes.INTEGER,
  tags: DataTypes.JSON
});

export const CourseChapter = sequelize.define("CourseChapter", {
  title: { type: DataTypes.STRING, allowNull: false },
  sort: { type: DataTypes.INTEGER, defaultValue: 0 },
  videoUrl: DataTypes.STRING,
  durationMinutes: DataTypes.INTEGER,
  freePreview: { type: DataTypes.BOOLEAN, defaultValue: false }
});

export const LiveStream = sequelize.define("LiveStream", {
  title: { type: DataTypes.STRING, allowNull: false },
  startsAt: DataTypes.DATE,
  price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  intro: DataTypes.TEXT,
  provider: { type: DataTypes.STRING, defaultValue: "aliyun" },
  pushUrl: DataTypes.STRING,
  playUrl: DataTypes.STRING,
  replayUrl: DataTypes.STRING,
  status: { type: DataTypes.ENUM("scheduled", "live", "ended", "cancelled"), defaultValue: "scheduled" }
});

export const Order = sequelize.define("Order", {
  orderNo: { type: DataTypes.STRING, unique: true, allowNull: false },
  type: { type: DataTypes.ENUM("appointment", "course", "live"), allowNull: false },
  targetId: DataTypes.INTEGER,
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  status: { type: DataTypes.ENUM("created", "paid", "cancelled", "refunding", "refunded"), defaultValue: "created" },
  couponCode: DataTypes.STRING,
  invoiceStatus: { type: DataTypes.ENUM("none", "requested", "issued"), defaultValue: "none" }
});

export const Payment = sequelize.define("Payment", {
  provider: { type: DataTypes.ENUM("alipay", "wechat", "sandbox"), defaultValue: "sandbox" },
  tradeNo: DataTypes.STRING,
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  status: { type: DataTypes.ENUM("pending", "success", "failed", "refunded"), defaultValue: "pending" },
  paidAt: DataTypes.DATE,
  payload: DataTypes.JSON
});

export const Evaluation = sequelize.define("Evaluation", {
  targetType: { type: DataTypes.ENUM("counselor", "course", "appointment"), allowNull: false },
  targetId: { type: DataTypes.INTEGER, allowNull: false },
  rating: { type: DataTypes.INTEGER, allowNull: false },
  content: DataTypes.TEXT,
  anonymous: { type: DataTypes.BOOLEAN, defaultValue: false }
});

export const PsychologicalTest = sequelize.define("PsychologicalTest", {
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: DataTypes.TEXT,
  questions: { type: DataTypes.JSON, allowNull: false },
  scoringRules: { type: DataTypes.JSON, allowNull: false }
});

export const TestResult = sequelize.define("TestResult", {
  answers: { type: DataTypes.JSON, allowNull: false },
  score: { type: DataTypes.INTEGER, allowNull: false },
  level: DataTypes.STRING,
  interpretation: DataTypes.TEXT,
  encryptedRawReport: DataTypes.TEXT
});

export const Article = sequelize.define("Article", {
  title: { type: DataTypes.STRING, allowNull: false },
  content: DataTypes.TEXT("long"),
  category: DataTypes.STRING,
  tags: DataTypes.JSON,
  status: { type: DataTypes.ENUM("draft", "pending", "published", "rejected"), defaultValue: "draft" },
  reviewNote: DataTypes.TEXT,
  reviewedAt: DataTypes.DATE,
  likes: { type: DataTypes.INTEGER, defaultValue: 0 }
});

export const Comment = sequelize.define("Comment", {
  content: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.ENUM("visible", "hidden"), defaultValue: "visible" }
});

export const Notification = sequelize.define("Notification", {
  title: { type: DataTypes.STRING, allowNull: false },
  content: DataTypes.TEXT,
  type: { type: DataTypes.ENUM("system", "appointment", "course", "payment", "risk"), defaultValue: "system" },
  readAt: DataTypes.DATE
});

User.hasOne(Counselor, { foreignKey: "userId" });
Counselor.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Appointment, { as: "ClientAppointments", foreignKey: "userId" });
Appointment.belongsTo(User, { as: "Client", foreignKey: "userId" });
Counselor.hasMany(Appointment, { foreignKey: "counselorId" });
Appointment.belongsTo(Counselor, { foreignKey: "counselorId" });

Appointment.hasOne(ConsultationRecord, { foreignKey: "appointmentId" });
ConsultationRecord.belongsTo(Appointment, { foreignKey: "appointmentId" });

User.hasMany(Course, { as: "TeachingCourses", foreignKey: "instructorId" });
Course.belongsTo(User, { as: "Instructor", foreignKey: "instructorId" });
Course.hasMany(CourseChapter, { foreignKey: "courseId" });
CourseChapter.belongsTo(Course, { foreignKey: "courseId" });
Course.belongsTo(User, { as: "Reviewer", foreignKey: "reviewerId" });

User.hasMany(LiveStream, { as: "LiveStreams", foreignKey: "instructorId" });
LiveStream.belongsTo(User, { as: "Instructor", foreignKey: "instructorId" });

User.hasMany(Order, { foreignKey: "userId" });
Order.belongsTo(User, { foreignKey: "userId" });
Order.hasOne(Payment, { foreignKey: "orderId" });
Payment.belongsTo(Order, { foreignKey: "orderId" });

User.hasMany(Evaluation, { foreignKey: "userId" });
Evaluation.belongsTo(User, { foreignKey: "userId" });

User.hasMany(TestResult, { foreignKey: "userId" });
TestResult.belongsTo(User, { foreignKey: "userId" });
PsychologicalTest.hasMany(TestResult, { foreignKey: "testId" });
TestResult.belongsTo(PsychologicalTest, { foreignKey: "testId" });

User.hasMany(Article, { foreignKey: "authorId" });
Article.belongsTo(User, { as: "Author", foreignKey: "authorId" });
Article.hasMany(Comment, { foreignKey: "articleId" });
Comment.belongsTo(Article, { foreignKey: "articleId" });
Article.belongsTo(User, { as: "Reviewer", foreignKey: "reviewerId" });
User.hasMany(Comment, { foreignKey: "userId" });
Comment.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Notification, { foreignKey: "userId" });
Notification.belongsTo(User, { foreignKey: "userId" });

export const models = {
  User,
  Counselor,
  Appointment,
  ConsultationRecord,
  Course,
  CourseChapter,
  LiveStream,
  Order,
  Payment,
  Evaluation,
  PsychologicalTest,
  TestResult,
  Article,
  Comment,
  Notification
};
