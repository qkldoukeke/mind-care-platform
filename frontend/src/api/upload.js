import { useAuthStore } from "../stores/auth.js";

export const uploadEndpoint = "/api/v1/uploads";

export const uploadHeaders = () => {
  const auth = useAuthStore();
  return auth.token ? { Authorization: `Bearer ${auth.token}` } : {};
};

export const extractUploadUrl = (response) => response.data?.data?.url || "";
