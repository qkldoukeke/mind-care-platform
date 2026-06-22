import axios from "axios";
import { ElMessage } from "element-plus";
import { useAuthStore } from "../stores/auth.js";

export const http = axios.create({
  baseURL: "/api/v1",
  timeout: 15000
});

http.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`;
  return config;
});

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || "请求失败";
    ElMessage.error(message);
    if (error.response?.status === 401) {
      useAuthStore().logout();
    }
    return Promise.reject(error);
  }
);
