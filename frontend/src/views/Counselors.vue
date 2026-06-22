<template>
  <div class="page">
    <div class="toolbar">
      <h1 class="section-title">找咨询师</h1>
      <el-input v-model="specialty" placeholder="按擅长领域筛选" style="max-width:260px" clearable @change="load" />
    </div>
    <section class="grid">
      <article v-for="item in counselors" :key="item.id" class="panel">
        <el-avatar :src="item.User?.avatar" :size="54">{{ item.User?.nickname?.slice(0, 1) }}</el-avatar>
        <h2>{{ item.User?.nickname }}</h2>
        <p class="muted">{{ item.title }} · {{ item.years }} 年经验</p>
        <el-space wrap>
          <el-tag v-for="tag in item.specialties" :key="tag">{{ tag }}</el-tag>
        </el-space>
        <p>{{ item.bio }}</p>
        <div class="toolbar">
          <strong>¥{{ item.price }}/50分钟</strong>
          <el-button type="primary" @click="$router.push(`/counselors/${item.id}`)">查看并预约</el-button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { http } from "../api/http.js";

const counselors = ref([]);
const specialty = ref("");

const load = async () => {
  const { data } = await http.get("/counselors", { params: { specialty: specialty.value } });
  counselors.value = data.items;
};

onMounted(load);
</script>
