import { useUserStore } from '@/stores/user'
import { getToken, setLoginRedirect } from './auth'

let fetchingInfo = null

/**
 * 替代 Web 端路由守卫：业务页 onShow 时调用。
 * 未登录跳登录页；已登录但未拉取用户信息时补拉，失败则重置并跳登录。
 * 返回 true 表示可继续加载页面数据。
 */
export async function ensureLogin() {
  const token = getToken()
  if (!token) {
    // 记录来源页，登录成功后跳回原业务页（排除登录页自身）
    const pages = getCurrentPages()
    const current = pages.length ? pages[pages.length - 1].route : ''
    if (current && current !== 'pages/login/login') {
      setLoginRedirect(current)
    }
    uni.reLaunch({ url: '/pages/login/login' })
    return false
  }
  const userStore = useUserStore()
  if (!userStore.user) {
    try {
      if (!fetchingInfo) {
        fetchingInfo = userStore.fetchInfo().finally(() => {
          fetchingInfo = null
        })
      }
      await fetchingInfo
    } catch (error) {
      userStore.reset()
      uni.reLaunch({ url: '/pages/login/login' })
      return false
    }
  }
  return true
}