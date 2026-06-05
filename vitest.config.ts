import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'happy-dom', // 模拟浏览器环境（提供 localStorage）
    globals: true,
  },
});
