import { BASE_URL } from '@/config'
import { getToken, removeToken } from './auth'

function toast(message) {
  uni.showToast({ title: message, icon: 'none', duration: 2500 })
}

function businessError(data, statusCode) {
  const message = data?.msg || (statusCode >= 400 ? `请求失败（${statusCode}）` : '操作失败，请稍后重试')
  const error = new Error(message)
  error.code = statusCode === 401 ? 401 : (data?.code ?? statusCode)
  // 透传业务标记（如小程序登录失败后的 captchaRequired），供调用方决定交互
  error.captchaRequired = data?.captchaRequired === true
  error.data = data
  if (error.code === 401) {
    removeToken()
  }
  return error
}

/** silentError=true 时不弹全局错误提示，由调用方自行处理（例如“公告已下架”按空态展示） */
function notify(message, options) {
  if (!options?.silentError) {
    toast(message)
  }
}

/**
 * 与 Web 端 axios 封装保持同一约定：
 * 返回 { code, msg, data, rows, total... }，code===200 为成功，其余按业务错误 reject
 */
let redirectingToLogin = false

function redirectToLogin() {
  if (redirectingToLogin) return
  redirectingToLogin = true
  uni.reLaunch({
    url: '/pages/login/login',
    complete: () => { redirectingToLogin = false }
  })
}

export default function request(options) {
  // 仅对幂等的 GET/HEAD 请求自动重试，避免 POST/PUT 写操作响应超时时重复提交
  const method = (options.method || 'get').toUpperCase()
  const maxRetry = options.retry ?? (method === 'GET' || method === 'HEAD' ? 2 : 0)
  return new Promise((resolve, reject) => {
    const token = getToken()
    const header = { ...(options.header || {}) }
    if (token) {
      header.Authorization = `Bearer ${token}`
    }
    const attempt = (left) => {
      uni.request({
        url: BASE_URL + options.url,
        method,
        data: options.data ?? options.params,
        header,
        timeout: 15000,
        success: res => {
          const data = res.data
          if (res.statusCode >= 200 && res.statusCode < 300 && data?.code === 200) {
            resolve(data)
            return
          }
          const error = businessError(data, res.statusCode)
          notify(error.message, options)
          if (error.code === 401 && token) {
            redirectToLogin()
          }
          reject(error)
        },
        fail: err => {
          const msg = err.errMsg || '网络连接失败'
          const networkFail = !err.statusCode || /request:fail|timeout|ECONN|SSL|handshake/i.test(msg)
          if (left > 0 && networkFail) {
            setTimeout(() => attempt(left - 1), 300)
            return
          }
          const error = businessError({ msg })
          notify(error.message, options)
          reject(error)
        }
      })
    }
    attempt(maxRetry)
  })
}