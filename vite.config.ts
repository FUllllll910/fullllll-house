import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
// 注意：不使用 kimi-plugin-inspect-react 的 inspectAttr —— 它会给所有 JSX 元素
// （包括 React Three Fiber 的 mesh/geometry 等 three.js 元素）注入 code-path 属性，
// 导致 R3F 渲染崩溃。
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
