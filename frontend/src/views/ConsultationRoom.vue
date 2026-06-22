<template>
  <div class="page">
    <div class="toolbar">
      <h1 class="section-title">咨询室 #{{ route.params.id }}</h1>
      <el-space>
        <el-button @click="startLocalVideo">开启本地视频</el-button>
        <el-button type="danger" @click="endSession">结束咨询</el-button>
      </el-space>
    </div>
    <section class="grid">
      <div class="panel">
        <video ref="localVideo" class="cover" autoplay muted playsinline />
        <p class="muted">WebRTC 信令已接入 Socket.io，可继续扩展真实音视频协商。</p>
      </div>
      <div class="panel">
        <div class="chat-log">
          <div v-for="(item, index) in messages" :key="index" :class="['message', { mine: item.userId === auth.user.id }]">
            {{ item.message }}
          </div>
        </div>
        <el-input v-model="text" placeholder="输入咨询消息，咨询记录会在结束时保存" @keyup.enter="send">
          <template #append><el-button @click="send">发送</el-button></template>
        </el-input>
      </div>
    </section>
  </div>
</template>

<script setup>
import { io } from "socket.io-client";
import { onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const text = ref("");
const messages = ref([]);
const localVideo = ref(null);
let socket;

const send = () => {
  if (!text.value.trim()) return;
  socket.emit("consultation:message", { appointmentId: route.params.id, message: text.value });
  text.value = "";
};

const startLocalVideo = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  localVideo.value.srcObject = stream;
};

const endSession = () => {
  socket.emit("consultation:end", { appointmentId: route.params.id, transcript: messages.value });
  router.push("/appointments");
};

onMounted(() => {
  socket = io("/", { auth: { token: auth.token } });
  socket.emit("consultation:join", { appointmentId: route.params.id });
  socket.on("consultation:message", (payload) => messages.value.push(payload));
});

onUnmounted(() => {
  socket?.disconnect();
});
</script>
