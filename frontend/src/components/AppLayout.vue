<template>
  <el-container class="app-shell">
    <el-aside width="238px" class="sidebar">
      <div class="logo">
        <span class="logo-mark">心</span>
        <span>安心咨询平台</span>
      </div>
      <el-menu
        router
        :default-active="$route.path"
        background-color="#1746a2"
        text-color="#dce8ff"
        active-text-color="#ffffff"
      >
        <el-menu-item v-for="item in menu" :key="item.path" :index="item.path">
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="toolbar topbar">
        <div>
          <strong>{{ auth.user?.nickname }}</strong>
          <span class="muted"> · {{ roleLabel }}</span>
        </div>
        <el-space>
          <el-button @click="$router.push('/profile')">个人资料</el-button>
          <el-button @click="auth.logout">退出登录</el-button>
        </el-space>
      </el-header>
      <el-main>
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import {
  Calendar,
  DataBoard,
  Document,
  EditPen,
  FirstAidKit,
  Notebook,
  Reading,
  Setting,
  Tickets,
  User
} from "@element-plus/icons-vue";
import { computed } from "vue";
import { useAuthStore } from "../stores/auth.js";

const auth = useAuthStore();

const baseMenu = [
  { path: "/dashboard", label: "工作台", icon: DataBoard },
  { path: "/profile", label: "个人资料", icon: User },
  { path: "/counselor-apply", label: "咨询师入驻", icon: EditPen, roles: ["user"] },
  { path: "/counselor-apply", label: "咨询师资料更新", icon: EditPen, roles: ["counselor"] },
  { path: "/counselors", label: "找咨询师", icon: FirstAidKit },
  { path: "/appointments", label: "我的预约", icon: Calendar },
  { path: "/courses", label: "视频课程", icon: Reading },
  { path: "/tests", label: "心理测评", icon: Notebook },
  { path: "/community", label: "社区文章", icon: Document },
  { path: "/creator", label: "创作中心", icon: EditPen, roles: ["counselor", "admin"] },
  { path: "/orders", label: "订单支付", icon: Tickets },
  { path: "/admin", label: "审核后台", icon: Setting, roles: ["admin", "auditor"] }
];

const menu = computed(() => baseMenu.filter((item) => !item.roles || item.roles.includes(auth.role)));
const roleLabel = computed(() => ({
  user: "普通用户",
  counselor: "心理咨询师",
  admin: "管理员",
  auditor: "审核员",
  support: "客服"
}[auth.role] || "访客"));
</script>

<style scoped>
.sidebar {
  background: #1746a2;
}

.el-menu {
  min-height: calc(100vh - 60px);
  border-right: 0;
}

.topbar {
  background: #fff;
  border-bottom: 1px solid var(--line);
}
</style>
