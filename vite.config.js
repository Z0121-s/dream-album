import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 配置 - 用于开发和生产构建
export default defineConfig({
  // GitHub Pages 部署路径：https://z0121-s.github.io/dream-album/
  base: '/dream-album/',
  plugins: [react()],
  server: {
    port: 3000,        // 开发服务器端口
    open: true,        // 自动打开浏览器
  },
  build: {
    outDir: 'dist',    // 构建输出目录
  },
});
