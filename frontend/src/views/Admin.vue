<template>
  <div class="page">
    <div class="toolbar">
      <div>
        <h1 class="section-title">审核后台</h1>
        <p class="muted">处理内容上线、咨询师资质和资料维护。</p>
      </div>
      <el-button @click="load">刷新</el-button>
    </div>

    <section class="grid">
      <div v-for="item in cards" :key="item.label" class="panel metric">
        <span class="muted">{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </section>

    <section class="panel">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="待审咨询师" name="reviews-counselors">
          <el-empty v-if="!reviews.counselors.length" description="暂无待审咨询师" />
          <el-table v-else :data="reviews.counselors">
            <el-table-column label="申请人" min-width="170">
              <template #default="{ row }">{{ row.User?.nickname }} · {{ row.User?.email }}</template>
            </el-table-column>
            <el-table-column prop="title" label="资质" min-width="160" />
            <el-table-column prop="licenseNo" label="证书编号" width="160" />
            <el-table-column label="证书" width="100">
              <template #default="{ row }">
                <el-link v-if="row.certificateUrl" :href="row.certificateUrl" target="_blank">查看</el-link>
                <span v-else class="muted">未上传</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="230">
              <template #default="{ row }">
                <el-button size="small" @click="openCounselorEditor(row)">编辑</el-button>
                <el-button size="small" type="success" @click="auditCounselor(row.id, 'approved')">通过</el-button>
                <el-button size="small" type="danger" @click="auditCounselor(row.id, 'rejected')">驳回</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="咨询师管理" name="counselors">
          <el-table :data="counselors">
            <el-table-column label="咨询师" min-width="180">
              <template #default="{ row }">
                <strong>{{ row.User?.nickname || "未命名" }}</strong>
                <div class="muted">{{ row.User?.email }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="资质" min-width="170" show-overflow-tooltip />
            <el-table-column label="擅长领域" min-width="180">
              <template #default="{ row }">{{ (row.specialties || []).join("、") || "未填写" }}</template>
            </el-table-column>
            <el-table-column label="状态" width="110">
              <template #default="{ row }">
                <el-tag :type="statusType(row.auditStatus)">{{ statusLabel(row.auditStatus) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="price" label="费用" width="100" />
            <el-table-column label="操作" width="170">
              <template #default="{ row }">
                <el-button size="small" type="primary" @click="openCounselorEditor(row)">更新资料</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="课程审核" name="courses">
          <el-empty v-if="!reviews.courses.length" description="暂无待审课程" />
          <el-table v-else :data="reviews.courses">
            <el-table-column prop="title" label="课程" min-width="180" />
            <el-table-column label="讲师" min-width="150">
              <template #default="{ row }">{{ row.Instructor?.nickname }} · {{ row.Instructor?.email }}</template>
            </el-table-column>
            <el-table-column prop="category" label="分类" width="120" />
            <el-table-column label="封面/视频" width="140">
              <template #default="{ row }">
                <el-space>
                  <el-link v-if="row.coverUrl" :href="row.coverUrl" target="_blank">封面</el-link>
                  <el-link v-if="row.playbackUrl" :href="row.playbackUrl" target="_blank">视频</el-link>
                </el-space>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="220">
              <template #default="{ row }">
                <el-button size="small" type="success" @click="openAudit('course', row, 'published')">通过</el-button>
                <el-button size="small" type="danger" @click="openAudit('course', row, 'rejected')">驳回</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="文章审核" name="articles">
          <el-empty v-if="!reviews.articles.length" description="暂无待审文章" />
          <el-table v-else :data="reviews.articles">
            <el-table-column prop="title" label="标题" min-width="180" />
            <el-table-column label="作者" min-width="150">
              <template #default="{ row }">{{ row.Author?.nickname }} · {{ row.Author?.email }}</template>
            </el-table-column>
            <el-table-column prop="category" label="分类" width="120" />
            <el-table-column prop="content" label="内容摘要" min-width="220" show-overflow-tooltip />
            <el-table-column label="操作" width="220">
              <template #default="{ row }">
                <el-button size="small" type="success" @click="openAudit('article', row, 'published')">通过</el-button>
                <el-button size="small" type="danger" @click="openAudit('article', row, 'rejected')">驳回</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane v-if="auth.role === 'admin'" label="用户管理" name="users">
          <el-table :data="users">
            <el-table-column prop="email" label="邮箱" min-width="180" />
            <el-table-column prop="nickname" label="昵称" min-width="120" />
            <el-table-column prop="role" label="角色" width="120" />
            <el-table-column prop="status" label="状态" width="120" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </section>

    <el-dialog v-model="auditDialog" title="审核意见" width="520px">
      <el-form label-position="top">
        <el-form-item label="处理结果">
          <el-tag :type="auditForm.status === 'published' ? 'success' : 'danger'">
            {{ auditForm.status === 'published' ? '通过并上线' : '驳回修改' }}
          </el-tag>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input v-model="auditForm.reviewNote" type="textarea" :rows="4" placeholder="通过可填写上线备注，驳回请说明修改原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialog = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="counselorDialog" title="咨询师信息更新" width="760px">
      <el-form label-position="top">
        <div class="grid">
          <el-form-item label="资质头衔">
            <el-input v-model="counselorForm.title" />
          </el-form-item>
          <el-form-item label="证书编号">
            <el-input v-model="counselorForm.licenseNo" />
          </el-form-item>
          <el-form-item label="从业年限">
            <el-input-number v-model="counselorForm.years" :min="0" :max="60" />
          </el-form-item>
          <el-form-item label="咨询费用">
            <el-input-number v-model="counselorForm.price" :min="1" />
          </el-form-item>
        </div>
        <el-form-item label="擅长领域">
          <el-select v-model="counselorForm.specialties" multiple filterable allow-create default-first-option>
            <el-option v-for="item in specialtyOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="咨询风格">
          <el-input v-model="counselorForm.style" />
        </el-form-item>
        <el-form-item label="个人简介">
          <el-input v-model="counselorForm.bio" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item label="可预约时间">
          <el-select v-model="counselorForm.availableSlots" multiple filterable allow-create default-first-option>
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
            <el-button>上传新证书</el-button>
          </el-upload>
          <el-link v-if="counselorForm.certificateUrl" :href="counselorForm.certificateUrl" target="_blank">查看当前证书</el-link>
        </el-form-item>
        <el-form-item label="资料状态">
          <el-select v-model="counselorForm.auditStatus">
            <el-option label="草稿" value="draft" />
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已驳回" value="rejected" />
            <el-option label="已暂停" value="suspended" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="counselorDialog = false">取消</el-button>
        <el-button type="primary" @click="saveCounselor">保存更新</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { onMounted, reactive, ref } from "vue";
import { http } from "../api/http.js";
import { extractUploadUrl, uploadEndpoint, uploadHeaders } from "../api/upload.js";
import { useAuthStore } from "../stores/auth.js";

const auth = useAuthStore();
const activeTab = ref("reviews-counselors");
const cards = ref([]);
const users = ref([]);
const counselors = ref([]);
const reviews = reactive({ counselors: [], courses: [], articles: [] });
const auditDialog = ref(false);
const counselorDialog = ref(false);

const specialtyOptions = ["焦虑", "抑郁情绪", "亲密关系", "青少年成长", "职场压力", "家庭关系", "睡眠问题"];
const slotOptions = ["周一 10:00", "周三 15:00", "周五 20:00", "周六 10:00"];

const auditForm = reactive({
  type: "",
  id: null,
  status: "",
  reviewNote: ""
});

const counselorForm = reactive({
  id: null,
  title: "",
  bio: "",
  specialties: [],
  style: "",
  years: 0,
  price: 299,
  licenseNo: "",
  certificateUrl: "",
  availableSlots: [],
  auditStatus: "pending"
});

const statusLabel = (status) => ({
  draft: "草稿",
  pending: "待审核",
  approved: "已通过",
  rejected: "已驳回",
  suspended: "已暂停"
}[status] || status);

const statusType = (status) => ({
  pending: "warning",
  approved: "success",
  rejected: "danger",
  suspended: "info"
}[status] || "");

const load = async () => {
  const [overview, userRes, reviewRes, counselorRes] = await Promise.all([
    http.get("/admin/overview"),
    auth.role === "admin" ? http.get("/admin/users") : Promise.resolve({ data: { items: [] } }),
    http.get("/admin/reviews"),
    http.get("/admin/counselors")
  ]);
  cards.value = [
    { label: "用户", value: overview.data.users },
    { label: "咨询师", value: overview.data.counselors },
    { label: "预约", value: overview.data.appointments },
    { label: "课程", value: overview.data.courses },
    { label: "待审内容", value: reviewRes.data.courses.length + reviewRes.data.articles.length + reviewRes.data.counselors.length }
  ];
  users.value = userRes.data.items;
  counselors.value = counselorRes.data.items;
  Object.assign(reviews, reviewRes.data);
};

const auditCounselor = async (id, status) => {
  await http.patch(`/admin/counselors/${id}/audit`, { status });
  ElMessage.success(status === "approved" ? "咨询师资质已通过" : "咨询师资质已驳回");
  await load();
};

const openAudit = (type, row, status) => {
  Object.assign(auditForm, {
    type,
    id: row.id,
    status,
    reviewNote: status === "published" ? "内容符合平台规范，准予上线。" : ""
  });
  auditDialog.value = true;
};

const submitAudit = async () => {
  const path = auditForm.type === "course" ? "courses" : "articles";
  await http.patch(`/admin/${path}/${auditForm.id}/audit`, {
    status: auditForm.status,
    reviewNote: auditForm.reviewNote
  });
  ElMessage.success(auditForm.status === "published" ? "内容已上线" : "内容已驳回");
  auditDialog.value = false;
  await load();
};

const openCounselorEditor = (row) => {
  Object.assign(counselorForm, {
    id: row.id,
    title: row.title || "",
    bio: row.bio || "",
    specialties: row.specialties || [],
    style: row.style || "",
    years: Number(row.years || 0),
    price: Number(row.price || 299),
    licenseNo: row.licenseNo || "",
    certificateUrl: row.certificateUrl || "",
    availableSlots: row.availableSlots || [],
    auditStatus: row.auditStatus || "pending"
  });
  counselorDialog.value = true;
};

const onCertificateUploaded = (response) => {
  counselorForm.certificateUrl = extractUploadUrl({ data: response });
  ElMessage.success("证书已上传");
};

const saveCounselor = async () => {
  await http.patch(`/admin/counselors/${counselorForm.id}`, counselorForm);
  ElMessage.success("咨询师资料已更新");
  counselorDialog.value = false;
  await load();
};

onMounted(load);
</script>
