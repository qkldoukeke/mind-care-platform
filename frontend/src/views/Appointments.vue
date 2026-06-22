<template>
  <div class="page">
    <div class="toolbar">
      <h1 class="section-title">我的预约</h1>
      <el-button type="primary" @click="$router.push('/counselors')">新增预约</el-button>
    </div>
    <el-table :data="items" class="panel">
      <el-table-column label="咨询师" min-width="130">
        <template #default="{ row }">{{ row.Counselor?.User?.nickname }}</template>
      </el-table-column>
      <el-table-column prop="startsAt" label="开始时间" min-width="190" />
      <el-table-column prop="method" label="方式" width="100" />
      <el-table-column prop="status" label="状态" width="150" />
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button size="small" type="primary" :disabled="row.status !== 'scheduled'" @click="$router.push(`/chat/${row.id}`)">进入咨询室</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { http } from "../api/http.js";

const items = ref([]);
onMounted(async () => {
  const { data } = await http.get("/appointments");
  items.value = data.items;
});
</script>
