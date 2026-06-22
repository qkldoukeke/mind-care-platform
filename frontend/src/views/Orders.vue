<template>
  <div class="page">
    <h1 class="section-title">订单支付</h1>
    <el-table :data="items" class="panel">
      <el-table-column prop="orderNo" label="订单号" min-width="180" />
      <el-table-column prop="type" label="类型" width="120" />
      <el-table-column prop="amount" label="金额" width="120" />
      <el-table-column prop="status" label="状态" width="130" />
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button size="small" type="primary" :disabled="row.status !== 'created'" @click="pay(row.id)">沙箱支付</el-button>
          <el-button size="small" :disabled="row.status !== 'paid'" @click="refund(row.id)">退款</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { onMounted, ref } from "vue";
import { http } from "../api/http.js";

const items = ref([]);
const load = async () => {
  const { data } = await http.get("/orders");
  items.value = data.items;
};
const pay = async (id) => {
  await http.post(`/orders/${id}/pay`);
  ElMessage.success("支付成功");
  await load();
};
const refund = async (id) => {
  await http.post(`/orders/${id}/refund`);
  ElMessage.success("退款申请已提交");
  await load();
};
onMounted(load);
</script>
