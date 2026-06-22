import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth.js";

const routes = [
  { path: "/login", component: () => import("../views/Login.vue") },
  {
    path: "/",
    component: () => import("../components/AppLayout.vue"),
    meta: { auth: true },
    children: [
      { path: "", redirect: "/dashboard" },
      { path: "dashboard", component: () => import("../views/Dashboard.vue") },
      { path: "profile", component: () => import("../views/Profile.vue") },
      { path: "counselor-apply", component: () => import("../views/CounselorApply.vue"), meta: { roles: ["user", "counselor"] } },
      { path: "counselors", component: () => import("../views/Counselors.vue") },
      { path: "counselors/:id", component: () => import("../views/CounselorDetail.vue") },
      { path: "appointments", component: () => import("../views/Appointments.vue") },
      { path: "chat/:id", component: () => import("../views/ConsultationRoom.vue") },
      { path: "courses", component: () => import("../views/Courses.vue") },
      { path: "courses/:id", component: () => import("../views/CourseDetail.vue") },
      { path: "tests", component: () => import("../views/Tests.vue") },
      { path: "community", component: () => import("../views/Community.vue") },
      { path: "creator", component: () => import("../views/CreatorCenter.vue"), meta: { roles: ["counselor", "admin"] } },
      { path: "orders", component: () => import("../views/Orders.vue") },
      { path: "admin", component: () => import("../views/Admin.vue"), meta: { roles: ["admin", "auditor"] } }
    ]
  }
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.auth && !auth.isAuthed) return "/login";
  if (to.meta.roles && !to.meta.roles.includes(auth.role)) return "/dashboard";
});

export default router;
