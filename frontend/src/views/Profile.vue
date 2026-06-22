<template>
  <div class="page">
    <div class="toolbar">
      <h1 class="section-title">个人资料</h1>
      <el-tag type="info">{{ roleLabel }}</el-tag>
    </div>

    <section class="panel profile-grid">
      <div class="avatar-box">
        <el-avatar :src="form.avatar" :size="92">{{ form.nickname?.slice(0, 1) }}</el-avatar>
        <el-upload
          :action="uploadEndpoint"
          :headers="uploadHeaders()"
          :data="{ type: 'avatar' }"
          :show-file-list="false"
          :on-success="onAvatarUploaded"
        >
          <el-button>上传头像</el-button>
        </el-upload>
      </div>

      <el-form label-position="top">
        <div class="grid">
          <el-form-item label="昵称">
            <el-input v-model="form.nickname" />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="form.phone" />
          </el-form-item>
          <el-form-item label="性别">
            <el-select v-model="form.gender">
              <el-option label="不透露" value="unknown" />
              <el-option label="女" value="female" />
              <el-option label="男" value="male" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
          <el-form-item label="年龄">
            <el-input-number v-model="form.age" :min="1" :max="120" />
          </el-form-item>
        </div>
        <el-alert
          title="隐私提示：咨询记录、测评结果和实名资料属于敏感信息，正式上线前应接入密钥管理、访问审计和数据留存策略。"
          type="warning"
          show-icon
          :closable="false"
        />
        <el-button type="primary" style="margin-top:16px" @click="save">保存资料</el-button>
      </el-form>
    </section>
  </div>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { computed, onMounted, reactive } from "vue";
import { http } from "../api/http.js";
import { extractUploadUrl, uploadEndpoint, uploadHeaders } from "../api/upload.js";
import { useAuthStore } from "../stores/auth.js";

const auth = useAuthStore();
const form = reactive({
  nickname: "",
  avatar: "",
  gender: "unknown",
  age: 18,
  phone: ""
});

const roleLabel = computed(() => ({
  user: "普通用户",
  counselor: "心理咨询师",
  admin: "管理员",
  auditor: "审核员",
  support: "客服"
}[auth.role] || "访客"));

const onAvatarUploaded = (response) => {
  form.avatar = extractUploadUrl({ data: response });
  ElMessage.success("头像已上传");
};

const save = async () => {
  const { data } = await http.put("/users/profile", form);
  auth.user = {
    ...auth.user,
    nickname: data.user.nickname,
    avatar: data.user.avatar
  };
  localStorage.setItem("user", JSON.stringify(auth.user));
  ElMessage.success("资料已保存");
};

onMounted(async () => {
  const { data } = await http.get("/users/profile");
  Object.assign(form, {
    nickname: data.user.nickname || "",
    avatar: data.user.avatar || "",
    gender: data.user.gender || "unknown",
    age: data.user.age || 18,
    phone: data.user.phone || ""
  });
});
</script>

<style scoped>
.profile-grid {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 24px;
}

.avatar-box {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 14px;
}

@media (max-width: 760px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}
</style>
