import { defineStore } from "pinia";
import { http } from "../api/http.js";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    token: localStorage.getItem("token") || "",
    user: JSON.parse(localStorage.getItem("user") || "null")
  }),
  getters: {
    isAuthed: (state) => Boolean(state.token),
    role: (state) => state.user?.role || "guest"
  },
  actions: {
    async login(payload) {
      const { data } = await http.post("/auth/login", payload);
      this.setSession(data.token, data.user);
    },
    async register(payload) {
      const { data } = await http.post("/auth/register", payload);
      this.setSession(data.token, data.user);
    },
    setSession(token, user) {
      this.token = token;
      this.user = user;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
    },
    logout() {
      this.token = "";
      this.user = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  }
});
