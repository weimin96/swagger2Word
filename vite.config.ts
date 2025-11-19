import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  // 开发环境服务器配置
  server: {
    // 是否监听所有地址
    host: true,
    // 端口号
    port: 5173,
    // 端口被占用时，是否直接退出
    strictPort: false,
    // 是否自动打开浏览器
    open: true,
    // 是否允许跨域
    cors: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // 构建配置
  build: {
    // 是否开启 gzip 压缩大小报告，禁用时能略微提高构建性能
    reportCompressedSize: false,
    // 单个 chunk 文件的大小超过 2048kB 时发出警告
    chunkSizeWarningLimit: 2048,
    // 将docs目录中的文件作为静态资源处理
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          // 将docs目录下的文件保持原始路径结构
          if (assetInfo.name?.includes('docs/')) {
            return '[name].[ext]'
          }
          return 'assets/[name].[hash].[ext]'
        },
      },
    },
  },
  // 公共文件配置
  publicDir: 'public',
  // 确保docs目录中的文件被正确处理
  assetsInclude: ['docs/**/*'],
})
