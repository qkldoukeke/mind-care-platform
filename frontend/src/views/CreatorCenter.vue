<template>
  <div class="page">
    <div class="toolbar">
      <h1 class="section-title">创作中心</h1>
      <el-space>
        <el-button type="primary" @click="courseDialog = true">新建课程</el-button>
        <el-button @click="articleDialog = true">发布文章</el-button>
      </el-space>
    </div>

    <el-alert
      title="咨询师发布的文章和课程会先进入待审核状态，管理员或审核员通过后才会在用户端上线。"
      type="info"
      show-icon
      :closable="false"
    />

    <section class="panel">
      <h2 class="section-title">我的课程</h2>
      <el-table :data="courses">
        <el-table-column prop="title" label="课程标题" min-width="180" />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="price" label="价格" width="100" />
        <el-table-column label="状态" width="130">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reviewNote" label="审核意见" min-width="180" />
      </el-table>
    </section>

    <section class="panel">
      <h2 class="section-title">我的文章</h2>
      <el-table :data="articles">
        <el-table-column prop="title" label="文章标题" min-width="180" />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column label="状态" width="130">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reviewNote" label="审核意见" min-width="180" />
      </el-table>
    </section>

    <el-dialog v-model="courseDialog" title="新建视频课程" width="760px">
      <el-form label-position="top">
        <div class="grid">
          <el-form-item label="课程标题"><el-input v-model="courseForm.title" /></el-form-item>
          <el-form-item label="分类"><el-input v-model="courseForm.category" placeholder="情绪管理 / 亲密关系" /></el-form-item>
          <el-form-item label="难度">
            <el-select v-model="courseForm.difficulty">
              <el-option label="入门" value="beginner" />
              <el-option label="进阶" value="intermediate" />
              <el-option label="专业" value="advanced" />
            </el-select>
          </el-form-item>
          <el-form-item label="价格"><el-input-number v-model="courseForm.price" :min="0" /></el-form-item>
        </div>
        <el-form-item label="课程简介"><el-input v-model="courseForm.summary" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="课程封面">
          <el-upload
            :action="uploadEndpoint"
            :headers="uploadHeaders()"
            :data="{ type: 'courseCover' }"
            :show-file-list="false"
            :on-success="(res) => courseForm.coverUrl = res.data.url"
          >
            <el-button>上传封面</el-button>
          </el-upload>
          <img v-if="courseForm.coverUrl" class="upload-preview" :src="courseForm.coverUrl" alt="课程封面">
        </el-form-item>
        <el-form-item label="课程视频">
          <el-upload
            :action="uploadEndpoint"
            :headers="uploadHeaders()"
            :data="{ type: 'courseVideo' }"
            :show-file-list="true"
            :limit="1"
            :on-success="(res) => setVideoUrl(res.data.url)"
          >
            <el-button>上传视频</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="courseDialog = false">取消</el-button>
        <el-button @click="submitCourse('draft')">保存草稿</el-button>
        <el-button type="primary" @click="submitCourse('pending')">提交审核</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="articleDialog" title="发布文章" width="720px">
      <el-form label-position="top">
        <el-form-item label="标题"><el-input v-model="articleForm.title" /></el-form-item>
        <el-form-item label="分类"><el-input v-model="articleForm.category" /></el-form-item>
        <el-form-item label="内容"><el-input v-model="articleForm.content" type="textarea" :rows="8" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="articleDialog = false">取消</el-button>
        <el-button @click="submitArticle('draft')">保存草稿</el-button>
        <el-button type="primary" @click="submitArticle('pending')">提交审核</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { onMounted, reactive, ref } from "vue";
import { http } from "../api/http.js";
import { uploadEndpoint, uploadHeaders } from "../api/upload.js";

const courses = ref([]);
const articles = ref([]);
const courseDialog = ref(false);
const articleDialog = ref(false);

const courseForm = reactive({
  title: "",
  coverUrl: "",
  summary: "",
  category: "",
  difficulty: "beginner",
  price: 0,
  playbackUrl: "",
  chapters: []
});

const articleForm = reactive({
  title: "",
  content: "",
  category: "",
  tags: []
});

const statusLabel = (status) => ({
  draft: "草稿",
  pending: "待审核",
  published: "已上线",
  rejected: "已驳回"
}[status] || status);

const statusType = (status) => ({
  draft: "info",
  pending: "warning",
  published: "success",
  rejected: "danger"
}[status] || "info");

const setVideoUrl = (url) => {
  courseForm.playbackUrl = url;
  courseForm.chapters = [{
    title: courseForm.title || "课程正片",
    videoUrl: url,
    durationMinutes: 30,
    freePreview: true
  }];
};

const resetCourse = () => {
  Object.assign(courseForm, {
    title: "",
    coverUrl: "",
    summary: "",
    category: "",
    difficulty: "beginner",
    price: 0,
    playbackUrl: "",
    chapters: []
  });
};

const resetArticle = () => {
  Object.assign(articleForm, { title: "", content: "", category: "", tags: [] });
};

const load = async () => {
  const [courseRes, articleRes] = await Promise.all([
    http.get("/courses/creator/me"),
    http.get("/articles/creator/me")
  ]);
  courses.value = courseRes.data.items;
  articles.value = articleRes.data.items;
};

const submitCourse = async (status) => {
  await http.post("/courses", { ...courseForm, status });
  ElMessage.success(status === "draft" ? "课程草稿已保存" : "课程已提交审核");
  courseDialog.value = false;
  resetCourse();
  await load();
};

const submitArticle = async (status) => {
  await http.post("/articles", { ...articleForm, status });
  ElMessage.success(status === "draft" ? "文章草稿已保存" : "文章已提交审核");
  articleDialog.value = false;
  resetArticle();
  await load();
};

onMounted(load);
</script>

<style scoped>
.upload-preview {
  display: block;
  width: 220px;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 8px;
  margin-top: 10px;
}
</style>
