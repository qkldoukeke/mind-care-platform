<template>
  <div class="page">
    <h1 class="section-title">心理测评</h1>
    <section class="grid">
      <article v-for="item in tests" :key="item.id" class="panel">
        <h2>{{ item.name }}</h2>
        <p>{{ item.description }}</p>
        <el-button type="primary" @click="open(item.id)">开始测评</el-button>
      </article>
    </section>
    <el-dialog v-model="visible" title="在线答题" width="720px">
      <div v-if="activeTest">
        <div v-for="(question, index) in activeTest.questions" :key="question" class="question">
          <p>{{ index + 1 }}. {{ question }}</p>
          <el-slider v-model="answers[index]" :min="0" :max="4" :marks="marks" />
        </div>
        <el-alert v-if="result" :title="`${result.level}：${result.interpretation}`" type="success" show-icon />
      </div>
      <template #footer>
        <el-button @click="visible = false">关闭</el-button>
        <el-button type="primary" @click="submit">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { http } from "../api/http.js";

const tests = ref([]);
const visible = ref(false);
const activeTest = ref(null);
const answers = ref([]);
const result = ref(null);
const marks = { 0: "没有", 2: "有时", 4: "总是" };

const open = async (id) => {
  const { data } = await http.get(`/tests/${id}`);
  activeTest.value = data.test;
  answers.value = activeTest.value.questions.map(() => 0);
  result.value = null;
  visible.value = true;
};

const submit = async () => {
  const { data } = await http.post(`/tests/${activeTest.value.id}/submit`, { answers: answers.value });
  result.value = data.result;
};

onMounted(async () => {
  const { data } = await http.get("/tests");
  tests.value = data.items;
});
</script>

<style scoped>
.question {
  margin-bottom: 24px;
}
</style>
