<template>
  <div class="page">
    <div class="toolbar">
      <div>
        <h1 class="section-title">{{ pageTitle }}</h1>
        <p class="muted">{{ pageHint }}</p>
      </div>
      <el-tag :type="statusTag.type">{{ statusTag.text }}</el-tag>
    </div>

    <section class="panel">
      <el-form label-position="top">
        <div class="grid">
          <el-form-item label="资质头衔">
            <el-input v-model="form.title" placeholder="如：国家二级心理咨询师" />
          </el-form-item>
          <el-form-item label="证书编号">
            <el-input v-model="form.licenseNo" />
          </el-form-item>
          <el-form-item label="从业年限">
            <el-input-number v-model="form.years" :min="0" :max="60" />
          </el-form-item>
          <el-form-item label="咨询费用">
            <el-input-number v-model="form.price" :min="1" />
          </el-form-item>
        </div>

        <el-form-item label="擅长领域">
          <el-select v-model="form.specialties" multiple filterable allow-create default-first-option>
            <el-option v-for="item in specialtyOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="咨询风格">
          <el-input v-model="form.style" placeholder="认知行为取向 / 家庭治疗 / 支持性咨询" />
        </el-form-item>

        <el-form-item label="个人简介">
          <el-input v-model="form.bio" type="textarea" :rows="5" placeholder="请写明受训经历、服务人群、咨询边界和危机转介经验" />
        </el-form-item>

        <el-form-item label="可预约时间">
          <el-select v-model="form.availableSlots" multiple filterable allow-create default-first-option>
            <el-option v-for="item in slotOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="资格证书">
          <el-upload
            :action="uploadEndpoint"
            :headers="uploadHeaders()"
            :data="{ type: 'certificate' }"
            :show-file-list="false"
            :on-success="onCertificateUploaded"
          >
            <el-button>上传证书或 PDF</el-button>
          </el-upload>
          <el-link v-if="form.certificateUrl" :href="form.certificateUrl" target="_blank">查看已上传证书</el-link>
        </el-form-item>

        <el-alert
          title="平台要求：咨询师主页、资料更新、课程和文章均需通过审核后展示给用户。涉及隐私、诊断承诺或夸大疗效的内容会被驳回修改。"
          type="info"
          show-icon
          :closable="false"
        />

        <el-button type="primary" style="margin-top:16px" @click="submit">
          {{ isCounselor ? "提交资料更新审核" : "提交入驻审核" }}
        </el-button>
      </el-form>
    </section>
  </div>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { computed, onMounted, reactive, ref } from "vue";
import { http } from "../api/http.js";
import { extractUploadUrl, uploadEndpoint, uploadHeaders } from "../api/upload.js";
import { useAuthStore } from "../stores/auth.js";

const auth = useAuthStore();
const currentStatus = ref("draft");
const specialtyOptions = ["焦虑", "抑郁情绪", "亲密关系", "青少年成长", "职场压力", "家庭关系", "睡眠问题"];
const slotOptions = ["周一 10:00", "周三 15:00", "周五 20:00", "周六 10:00"];

const form = reactive({
  title: "",
  bio: "",
  specialties: [],
  style: "",
  years: 0,
  price: 299,
  licenseNo: "",
  certificateUrl: "",
  availableSlots: []
});

const isCounselor = computed(() => auth.role === "counselor");
const pageTitle = computed(() => (isCounselor.value ? "咨询师资料更新" : "咨询师入驻"));
const pageHint = computed(() => (
  isCounselor.value
    ? "更新后的资料会重新进入审核队列，通过后再展示给用户。"
    : "提交后由管理员或审核员审核，通过后开启咨询师身份。"
));
const statusTag = computed(() => ({
  draft: { text: "未提交", type: "info" },
  pending: { text: "待审核", type: "warning" },
  approved: { text: "已通过", type: "success" },
  rejected: { text: "已驳回", type: "danger" },
  suspended: { text: "已暂停", type: "info" }
}[currentStatus.value] || { text: "未提交", type: "info" }));

const fillForm = (counselor) => {
  if (!counselor) return;
  Object.assign(form, {
    title: counselor.title || "",
    bio: counselor.bio || "",
    specialties: counselor.specialties || [],
    style: counselor.style || "",
    years: Number(counselor.years || 0),
    price: Number(counselor.price || 299),
    licenseNo: counselor.licenseNo || "",
    certificateUrl: counselor.certificateUrl || "",
    availableSlots: counselor.availableSlots || []
  });
  currentStatus.value = counselor.auditStatus || "draft";
};

const onCertificateUploaded = (response) => {
  form.certificateUrl = extractUploadUrl({ data: response });
  ElMessage.success("证书已上传");
};

const submit = async () => {
  if (isCounselor.value) {
    await http.put("/counselors/me", form);
    currentStatus.value = "pending";
    ElMessage.success("资料更新已提交，请等待审核");
    return;
  }

  await http.post("/counselors/apply", form);
  currentStatus.value = "pending";
  ElMessage.success("入驻申请已提交，请等待审核");
};

onMounted(async () => {
  const { data } = await http.get("/counselors/me");
  fillForm(data.counselor);
});
</script>
