<template>
  <div class="page" v-if="counselor">
    <section class="panel">
      <div class="toolbar">
        <div>
          <h1 class="section-title">{{ counselor.User?.nickname }}</h1>
          <p class="muted">{{ counselor.title }} · 评分 {{ counselor.rating }}</p>
        </div>
        <strong>¥{{ counselor.price }}/50分钟</strong>
      </div>
      <p>{{ counselor.bio }}</p>
      <el-space wrap>
        <el-tag v-for="tag in counselor.specialties" :key="tag">{{ tag }}</el-tag>
      </el-space>
    </section>
    <section class="panel">
      <h2 class="section-title">预约咨询</h2>
      <el-form label-position="top">
        <el-form-item label="咨询时间">
          <el-select v-model="booking.startsAt" placeholder="选择可预约时段">
            <el-option v-for="slot in counselor.availableSlots" :key="slot" :label="slot" :value="toIso(slot)" />
          </el-select>
        </el-form-item>
        <el-form-item label="咨询方式">
          <el-segmented v-model="booking.method" :options="methods" />
        </el-form-item>
        <el-button type="primary" @click="createBooking">创建预约订单</el-button>
      </el-form>
    </section>
    <section class="panel">
      <h2 class="section-title">用户评价</h2>
      <el-empty v-if="evaluations.length === 0" description="暂无评价" />
      <p v-for="item in evaluations" :key="item.id">{{ item.rating }} 分 · {{ item.content }}</p>
    </section>
  </div>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { http } from "../api/http.js";

const route = useRoute();
const router = useRouter();
const counselor = ref(null);
const evaluations = ref([]);
const booking = reactive({ startsAt: "", method: "video" });
const methods = [
  { label: "文字", value: "text" },
  { label: "语音", value: "voice" },
  { label: "视频", value: "video" }
];

const toIso = (slot) => new Date(slot.replace(" ", "T")).toISOString();

const createBooking = async () => {
  const { data } = await http.post("/appointments", {
    counselorId: Number(route.params.id),
    startsAt: booking.startsAt,
    method: booking.method
  });
  ElMessage.success("预约订单已创建，请完成沙箱支付");
  router.push(`/orders?orderId=${data.order.id}`);
};

onMounted(async () => {
  const { data } = await http.get(`/counselors/${route.params.id}`);
  counselor.value = data.counselor;
  evaluations.value = data.evaluations;
  booking.startsAt = toIso(counselor.value.availableSlots?.[0]);
});
</script>
