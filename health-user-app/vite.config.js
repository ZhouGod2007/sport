import { defineConfig, loadEnv } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// 后端地址：开发默认本机 8080；正式环境用 VITE_API_BASE 指定完整地址（小程序需 HTTPS 备案域名）
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [
      uni(),
      {
        name: 'validate-weixin-api-base',
        configResolved(config) {
          if (config.command !== 'build' || config.mode !== 'production' || process.env.UNI_PLATFORM !== 'mp-weixin') return
          const apiBase = env.VITE_API_BASE?.trim()
          const match = apiBase?.match(/^https:\/\/((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,})(?:\/[^?#]*)?$/i)
          const host = match?.[1]?.toLowerCase()
          if (!host || host === 'example.com' || host.endsWith('.example.com')) {
            throw new Error('微信小程序生产构建需要 VITE_API_BASE，例如 https://api.example.com')
          }
        }
      }
    ],
    server: {
      host: '127.0.0.1',
      port: 5174,
      proxy: {
        '/user-api': {
          target: process.env.VITE_API_TARGET || 'http://localhost:8080',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/user-api/, '')
        }
      }
    }
  }
})
