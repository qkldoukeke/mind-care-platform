<template>
  <div class="page" v-if="course">
    <section class="panel">
      <div class="toolbar">
        <div>
          <h1 class="section-title">{{ course.title }}</h1>
          <p class="muted">{{ course.category }} · {{ course.Instructor?.nickname }}</p>
        </div>
        <el-button type="primary" @click="buy">购买课程</el-button>
      </div>
      <video ref="playerRef" class="video-js vjs-big-play-centered cover" controls preload="auto" />
      <p>{{ course.summary }}</p>
    </section>
    <section class="panel">
      <h2 class="section-title">课程目录</h2>
      <el-timeline>
        <el-timeline-item v-for="chapter in course.CourseChapters" :key="chapter.id" :timestamp="`${chapter.durationMinutes || 0} 分钟`">
          {{ chapter.title }}
          <el-tag v-if="chapter.freePreview" size="small">试看</el-tag>
        </el-timeline-item>
      </el-timeline>
    </section>
  </div>
</template>

<script setup>
import { ElMessage } from "element-plus";
import videojs from "video.js";
import { nextTick, onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { http } from "../api/http.js";

const route = useRoute();
const router = useRouter();
const course = ref(null);
const playerRef = ref(null);
let player;

const buy = async () => {
  const { data } = await http.post(`/courses/${route.params.id}/buy`);
  ElMessage.success("课程订单已创建");
  router.push(`/orders?orderId=${data.order.id}`);
};

onMounted(async () => {
  const { data } = await http.get(`/courses/${route.params.id}`);
  course.value = data.course;
  await nextTick();
  player = videojs(playerRef.value, {
    sources: [{ src: course.value.playbackUrl, type: "video/mp4" }],
    playbackRates: [0.75, 1, 1.25, 1.5, 2]
  });
});

onUnmounted(() => player?.dispose());
</script>
