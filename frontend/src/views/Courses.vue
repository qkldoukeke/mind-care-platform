<template>
  <div class="page">
    <div class="toolbar">
      <h1 class="section-title">视频课程</h1>
      <el-space wrap>
        <el-select v-model="category" placeholder="按分类筛选" clearable style="width:220px" @change="load">
          <el-option label="情绪管理" value="情绪管理" />
          <el-option label="亲密关系" value="亲密关系" />
          <el-option label="职场压力" value="职场压力" />
        </el-select>
        <el-button v-if="auth.role === 'counselor' || auth.role === 'admin'" type="primary" @click="$router.push('/creator')">
          发布课程
        </el-button>
      </el-space>
    </div>

    <el-empty v-if="courses.length === 0" description="暂无已上线课程" />
    <section v-else class="grid">
      <article v-for="item in courses" :key="item.id" class="panel">
        <img class="cover" :src="item.coverUrl" :alt="item.title">
        <h2>{{ item.title }}</h2>
        <p class="muted">{{ item.category }} · {{ difficultyLabel(item.difficulty) }} · {{ item.durationMinutes || 0 }} 分钟</p>
        <p>{{ item.summary }}</p>
        <div class="toolbar">
          <strong>¥{{ item.price }}</strong>
          <el-button type="primary" @click="$router.push(`/courses/${item.id}`)">查看课程</el-button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { http } from "../api/http.js";
import { useAuthStore } from "../stores/auth.js";

const auth = useAuthStore();
const courses = ref([]);
const category = ref("");
const difficultyLabel = (value) => ({ beginner: "入门", intermediate: "进阶", advanced: "专业" }[value] || value);

const load = async () => {
  const { data } = await http.get("/courses", { params: { category: category.value } });
  courses.value = data.items;
};

onMounted(load);
</script>
