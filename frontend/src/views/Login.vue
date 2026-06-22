<template>
  <main class="login-page">
    <section class="login-art">
      <h1>安心咨询平台</h1>
      <p>连接来访者、咨询师与课程服务，让心理支持更专业、更可及。</p>
    </section>
    <section class="login-form panel">
      <el-tabs v-model="mode">
        <el-tab-pane label="登录" name="login" />
        <el-tab-pane label="注册" name="register" />
      </el-tabs>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="邮箱">
          <el-input v-model.trim="form.email" placeholder="user@mindcare.local" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" show-password placeholder="至少 8 位" />
        </el-form-item>
        <el-form-item v-if="mode === 'register'" label="昵称">
          <el-input v-model.trim="form.nickname" placeholder="至少 2 个字符" />
        </el-form-item>
        <el-form-item v-if="mode === 'register'" label="角色">
          <el-segmented v-model="form.role" :options="roleOptions" />
        </el-form-item>
        <el-checkbox v-if="mode === 'register'" v-model="accepted">我已阅读并同意用户协议和隐私政策</el-checkbox>
        <el-button type="primary" size="large" style="width:100%;margin-top:18px" @click="submit">
          {{ mode === 'login' ? '登录' : '注册并进入' }}
        </el-button>
      </el-form>
      <p class="muted">演示账号：admin@mindcare.local / user@mindcare.local / counselor@mindcare.local / audit@mindcare.local，密码 Password123</p>
    </section>
  </main>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";

const auth = useAuthStore();
const router = useRouter();
const mode = ref("login");
const accepted = ref(false);
const roleOptions = [
  { label: "普通用户", value: "user" },
  { label: "咨询师", value: "counselor" }
];
const form = reactive({
  email: "user@mindcare.local",
  password: "Password123",
  nickname: "",
  role: "user"
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = () => {
  if (!emailPattern.test(form.email)) {
    ElMessage.warning("请输入正确的邮箱");
    return false;
  }
  if (form.password.length < 8) {
    ElMessage.warning("密码至少 8 位");
    return false;
  }
  if (mode.value === "register" && form.nickname.length < 2) {
    ElMessage.warning("昵称至少 2 个字符");
    return false;
  }
  if (mode.value === "register" && !accepted.value) {
    ElMessage.warning("请先确认用户协议和隐私政策");
    return false;
  }
  return true;
};

const submit = async () => {
  if (!validate()) return;

  if (mode.value === "login") {
    await auth.login({ email: form.email, password: form.password });
  } else {
    await auth.register({
      email: form.email,
      password: form.password,
      nickname: form.nickname,
      role: form.role
    });
  }
  router.push("/dashboard");
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
  gap: 28px;
  align-items: center;
  padding: 40px;
  background:
    linear-gradient(90deg, rgba(16, 64, 153, 0.82), rgba(31, 143, 126, 0.68)),
    url("https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=1800&q=80");
  background-size: cover;
  background-position: center;
}

.login-art {
  color: #fff;
  max-width: 680px;
}

.login-art h1 {
  font-size: 52px;
  margin: 0 0 16px;
}

.login-art p {
  font-size: 20px;
  line-height: 1.8;
}

.login-form {
  background: rgba(255, 255, 255, 0.96);
}

@media (max-width: 900px) {
  .login-page {
    grid-template-columns: 1fr;
    padding: 18px;
  }

  .login-art h1 {
    font-size: 34px;
  }
}
</style>
