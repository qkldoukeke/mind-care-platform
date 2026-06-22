<template>
  <div class="page">
    <section class="hero-band">
      <h1>安心咨询平台</h1>
      <p>预约专业咨询、学习心理课程、完成自助测评，在一个稳定的空间里管理你的心理健康服务。</p>
    </section>

    <section class="grid">
      <div v-for="item in metrics" :key="item.label" class="panel metric">
        <span class="muted">{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </section>

    <section class="panel">
      <div class="toolbar">
        <h2 class="section-title">常用流程</h2>
      </div>
      <div class="grid">
        <article v-for="item in actions" :key="item.title" class="action-item">
          <h3>{{ item.title }}</h3>
          <p class="muted">{{ item.desc }}</p>
          <el-button type="primary" plain @click="$router.push(item.path)">{{ item.button }}</el-button>
        </article>
      </div>
    </section>

    <section class="panel" v-if="auth.role === 'counselor'">
      <h2 class="section-title">咨询师提醒</h2>
      <el-alert
        title="课程和文章提交后会进入审核队列，通过后才会展示给普通用户。证书和头像等文件现在会上传到 MinIO。"
        type="info"
        show-icon
        :closable="false"
      />
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { http } from "../api/http.js";
import { useAuthStore } from "../stores/auth.js";

const auth = useAuthStore();
const metrics = ref([
  { label: "咨询师", value: "-" },
  { label: "视频课程", value: "-" },
  { label: "我的预约", value: "-" },
  { label: "我的订单", value: "-" }
]);

const actions = [
  { title: "预约 1 对 1 咨询", desc: "筛选咨询师、选择时段和咨询方式，支付后进入咨询室。", path: "/counselors", button: "找咨询师" },
  { title: "学习视频课程", desc: "查看已审核上线的课程，支持视频播放和课程购买。", path: "/courses", button: "看课程" },
  { title: "完成心理测评", desc: "通过简版量表了解近期情绪状态，并获得建议。", path: "/tests", button: "去测评" },
  { title: "管理个人资料", desc: "上传头像、完善手机号、年龄等基础资料。", path: "/profile", button: "完善资料" }
];

onMounted(async () => {
  const [counselors, courses, appointments, orders] = await Promise.all([
    http.get("/counselors"),
    http.get("/courses"),
    http.get("/appointments"),
    http.get("/orders")
  ]);
  metrics.value = [
    { label: "可预约咨询师", value: counselors.data.total },
    { label: "已上线课程", value: courses.data.total },
    { label: "我的预约", value: appointments.data.items.length },
    { label: "我的订单", value: orders.data.items.length }
  ];
});
</script>

<style scoped>
.action-item {
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 16px;
  min-height: 150px;
  display: grid;
  align-content: space-between;
}
</style>
