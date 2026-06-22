import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import "video.js/dist/video-js.css";
import { createPinia } from "pinia";
import { createApp } from "vue";
import App from "./App.vue";
import router from "./router/index.js";
import "./assets/styles.css";

createApp(App).use(createPinia()).use(router).use(ElementPlus).mount("#app");
