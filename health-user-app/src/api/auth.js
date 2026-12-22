import request from '@/utils/request'

export function getCaptcha() {
  return request({ url: '/captchaImage', method: 'get' })
}

export function register(data) {
  return request({ url: '/register', method: 'post', data })
}

export function login(data) {
  return request({ url: '/login', method: 'post', data })
}

// 小程序账号密码登录：验证码按需触发，失败时 msg 中带 captchaRequired 标记
export function miniLogin(data) {
  return request({ url: '/user/mini/login', method: 'post', data, silentError: true })
}

// 小程序按需验证码：uuid + base64 图片
export function miniCaptcha() {
  return request({ url: '/user/mini/captcha', method: 'get', silentError: true })
}

export function getInfo() {
  return request({ url: '/getInfo', method: 'get' })
}

export function logout() {
  return request({ url: '/logout', method: 'post' })
}

// 微信小程序静默登录：code 换 openid，已绑定直接返回 token，未绑定返回 bindToken
export function wxLogin(code) {
  return request({ url: '/user/wechat/login', method: 'post', data: { code }, silentError: true })
}

// 微信首次绑定：bindToken + 账号密码，成功后返回 token
export function wxBind(bindToken, username, password) {
  return request({ url: '/user/wechat/bind', method: 'post', data: { bindToken, username, password }, silentError: true })
}

// 微信身份验证自主找回：仅允许重置已绑定账号，成功后返回登录页
export function wxResetPassword(data) {
  return request({ url: '/user/wechat/reset-password', method: 'post', data, silentError: true })
}

// 查询当前登录账号是否已绑定微信（我的页展示状态）
export function wxBindStatus() {
  return request({ url: '/user/wechat/status', method: 'get', silentError: true })
}

// 绑定当前登录账号的微信：code 换 openid 后写入
export function wxBindCurrent(code) {
  return request({ url: '/user/wechat/bind-current', method: 'post', data: { code }, silentError: true })
}