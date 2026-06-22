<template>
  <div class="page">
    <div class="toolbar">
      <h1 class="section-title">社区文章</h1>
      <el-button type="primary" @click="goPublish">
        {{ auth.role === 'counselor' || auth.role === 'admin' ? '发布文章' : '咨询师投稿' }}
      </el-button>
    </div>

    <el-alert
      title="平台只展示审核通过的文章；咨询师投稿请在创作中心提交审核。"
      type="info"
      show-icon
      :closable="false"
    />

    <el-empty v-if="articles.length === 0" description="暂无已上线文章" />
    <template v-else>
      <section v-for="item in articles" :key="item.id" class="panel">
        <h2>{{ item.title }}</h2>
        <p class="muted">{{ item.category }} · {{ item.Author?.nickname }} · {{ item.likes }} 赞</p>
        <div class="article-content" v-html="item.content" />
      </section>
    </template>
  </div>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { http } from "../api/http.js";
import { useAuthStore } from "../stores/auth.js";

const router = useRouter();
const auth = useAuthStore();
const articles = ref([]);

const goPublish = () => {
  if (auth.role === "counselor" || auth.role === "admin") {
    router.push("/creator");
    return;
  }
  ElMessage.info("普通用户暂不开放文章投稿，请先申请咨询师入驻。");
  router.push("/counselor-apply");
};

onMounted(async () => {
  const { data } = await http.get("/articles");
  articles.value = data.items;
});
</script>

<style scoped>
.article-content {
  line-height: 1.8;
}
</style>
