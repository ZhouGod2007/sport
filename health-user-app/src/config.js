/**
 * 接口基础地址：
 * - H5 开发环境走 Vite 代理 /user-api（与 Web 端一致，避免跨域）
 * - 小程序没有代理，直连后端完整地址；本地联调需在微信开发者工具勾选“不校验合法域名”
 * - 正式环境统一用 VITE_API_BASE 指定 HTTPS 备案域名
 */
const configuredApiBase = import.meta.env.VITE_API_BASE?.trim()
let baseUrl = configuredApiBase || 'http://localhost:8080'
// #ifdef H5
if (!configuredApiBase) {
  baseUrl = '/user-api'
}
// #endif

// #ifdef MP-WEIXIN
if (import.meta.env.PROD) {
  const match = configuredApiBase?.match(/^https:\/\/((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,})(?:\/[^?#]*)?$/i)
  const host = match?.[1]?.toLowerCase()
  if (!host || host === 'example.com' || host.endsWith('.example.com')) {
    throw new Error('微信小程序正式版必须配置真实的 HTTPS 后端域名')
  }
}
// #endif

export const BASE_URL = baseUrl.replace(/\/+$/, '')
