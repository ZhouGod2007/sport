const TOKEN_KEY = 'Health-User-Token'
const REDIRECT_KEY = 'Health-Login-Redirect'

export function getToken() {
  return uni.getStorageSync(TOKEN_KEY) || ''
}

export function setToken(token) {
  uni.setStorageSync(TOKEN_KEY, token)
}

export function removeToken() {
  uni.removeStorageSync(TOKEN_KEY)
}

/** 记录触发登录的来源页，登录成功后跳回 */
export function setLoginRedirect(route) {
  if (route) {
    uni.setStorageSync(REDIRECT_KEY, route)
  }
}

export function getLoginRedirect() {
  return uni.getStorageSync(REDIRECT_KEY) || ''
}

export function removeLoginRedirect() {
  uni.removeStorageSync(REDIRECT_KEY)
}

/** tabBar 页必须用 switchTab，普通页用 redirectTo */
const TAB_PAGES = [
  'pages/checkin/index',
  'pages/record/index',
  'pages/statistics/index',
  'pages/mine/index'
]

export function isTabPage(route) {
  return TAB_PAGES.indexOf(route) !== -1
}

export { TOKEN_KEY, REDIRECT_KEY }