<template>
  <view class="auth-page">
    <view class="page-glow"></view>

    <!-- 品牌区：叶子水彩 logo + 健康打卡 + slogan -->
    <view class="auth-brand">
      <image class="brand-leaf" src="/static/illustrations/login-leaf.png" mode="aspectFit" />
      <view class="brand-title">健康打卡</view>
      <view class="brand-slogan">记录每一天的坚持</view>
    </view>

    <!-- 账号登录卡 -->
    <view class="auth-card">
      <view class="card-heading"><text class="heading-leaf">🌿</text>账号登录<text class="heading-leaf">🌿</text></view>

      <!-- 账号 -->
      <view class="field" :class="{ 'field--focus': focusField === 'username', 'field--invalid': fieldErrors.username }">
        <view class="field-input-wrap">
          <view class="field-icon">
            <view class="icon-user"><view class="icon-user__head"></view></view>
          </view>
          <input
            v-model="form.username"
            class="field-input"
            placeholder="请输入账号"
            placeholder-class="input-placeholder"
            maxlength="20"
            confirm-type="next"
            @focus="focusField = 'username'"
            @blur="focusField = ''"
          />
        </view>
        <text v-if="fieldErrors.username" class="field-error">{{ fieldErrors.username }}</text>
      </view>

      <!-- 密码 + 眼睛图标 -->
      <view class="field" :class="{ 'field--focus': focusField === 'password', 'field--invalid': fieldErrors.password }">
        <view class="field-input-wrap">
          <view class="field-icon">
            <view class="icon-lock"><view class="icon-lock__shackle"></view></view>
          </view>
          <input
            v-model="form.password"
            class="field-input field-input--pwd"
            :password="!showPassword"
            placeholder="请输入密码"
            placeholder-class="input-placeholder"
            maxlength="20"
            confirm-type="done"
            @focus="focusField = 'password'"
            @blur="focusField = ''"
            @confirm="submit"
          />
          <view class="pwd-eye" hover-class="pwd-eye--hover" :hover-stay-time="80" @tap="showPassword = !showPassword">
            <view class="eye" :class="{ 'eye--on': showPassword }">
              <view class="eye__outline"></view>
              <view class="eye__dot"></view>
              <view v-if="!showPassword" class="eye__slash"></view>
            </view>
          </view>
        </view>
        <text v-if="fieldErrors.password" class="field-error">{{ fieldErrors.password }}</text>
      </view>

      <!-- 验证码：正常不展示，连续输错后才出现 -->
      <view v-if="captchaRequired" class="field" :class="{ 'field--focus': focusField === 'code', 'field--invalid': fieldErrors.code }">
        <view class="captcha-row">
          <view class="field-input-wrap field-input-wrap--flex">
            <view class="field-icon">
              <view class="icon-shield"><view class="icon-shield__tick"></view></view>
            </view>
            <input
              v-model="form.code"
              class="field-input"
              placeholder="请输入验证码"
              placeholder-class="input-placeholder"
              maxlength="6"
              confirm-type="done"
              @focus="focusField = 'code'"
              @blur="focusField = ''"
              @confirm="submit"
            />
          </view>
          <image
            v-if="captchaImage"
            class="captcha-image"
            :src="captchaImage"
            mode="aspectFill"
            @tap="loadCaptcha"
          />
          <view v-else class="captcha-image captcha-image--loading" @tap="loadCaptcha">点击加载</view>
        </view>
        <view class="captcha-hint" @tap="loadCaptcha">看不清？点图换一张</view>
        <text v-if="fieldErrors.code" class="field-error">{{ fieldErrors.code }}</text>
      </view>

      <!-- 找回密码入口 -->
      <view class="forgot-row">
        <text class="link link--aux" hover-class="link--hover" :hover-stay-time="80" @tap="goForgot">找回密码？</text>
      </view>

      <!-- 其他登录方式：仅小程序展示微信圆形图标（Apple / QQ 不适配微信小程序，不展示） -->
      <!-- #ifdef MP-WEIXIN -->
      <view class="other-login">
        <view class="other-divider">
          <view class="other-line"></view>
          <text class="other-label">其他登录方式</text>
          <view class="other-line"></view>
        </view>
        <view
          class="wx-circle"
          :class="{ 'wx-circle--disabled': !agreed }"
          hover-class="wx-circle--hover"
          :hover-stay-time="80"
          @click="wxLogin"
        >
          <view v-if="wxLoading" class="spinner"></view>
          <view v-else class="icon-wx icon-wx--white">
            <view class="icon-wx__bubble"><view class="icon-wx__dots"></view></view>
            <view class="icon-wx__tail"></view>
          </view>
        </view>
        <view class="wx-register-hint">未注册的微信将自动创建账号</view>
      </view>
      <!-- #endif -->
    </view>

    <!-- 协议勾选：未勾选时登录按钮为禁用态 -->
    <view class="agreement-row" hover-class="agreement-row--hover" :hover-stay-time="80" @tap="agreed = !agreed">
      <view class="checkbox" :class="{ 'checkbox--checked': agreed }">
        <view v-if="agreed" class="checkbox-tick"></view>
      </view>
      <view class="agreement-text">
        <text>我已阅读并同意</text>
        <text class="link" hover-class="link--hover" :hover-stay-time="80" @tap.stop="goAgreement">《用户服务协议》</text>
        <text>和</text>
        <text class="link" hover-class="link--hover" :hover-stay-time="80" @tap.stop="goPrivacy">《隐私政策》</text>
      </view>
    </view>

    <!-- 登录按钮：表单未填完或未勾选协议时为禁用态 -->
    <view
      class="btn btn--primary"
      :class="{ 'btn--disabled': !canSubmit, 'btn--busy': loading }"
      hover-class="btn--press"
      :hover-stay-time="80"
      @click="submit"
    >
      <view v-if="loading" class="spinner"></view>
      <text>{{ loading ? '登录中...' : '登 录 →' }}</text>
    </view>

    <view class="auth-actions">
      <text class="auth-actions__tip">还没有账号？</text>
      <text class="link link--strong" hover-class="link--hover" :hover-stay-time="80" @tap="goRegister">立即注册</text>
    </view>

    <view class="auth-footer">健康生活 · 从打卡开始</view>
  </view>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  miniLogin, miniCaptcha, wxLogin as wxLoginApi
} from '@/api/auth'
import { useUserStore } from '@/stores/user'
import {
  getToken, getLoginRedirect, removeLoginRedirect, isTabPage
} from '@/utils/auth'

const userStore = useUserStore()
const loading = ref(false)
const showPassword = ref(false)
const focusField = ref('')
const agreed = ref(false)
const fieldErrors = reactive({ username: '', password: '', code: '' })
const form = reactive({ username: '', password: '', code: '', uuid: '' })

// 验证码按需：正常登录不展示，连续输错后由后端标记触发
const captchaRequired = ref(false)
const captchaImage = ref('')
const captchaLoading = ref(false)

// 微信一键登录
const wxLoading = ref(false)

// 表单联动：账号、密码、验证码（若需要）、协议全部满足才可提交
const canSubmit = computed(() => {
  const base = !!form.username.trim() && !!form.password && agreed.value
  if (!base) return false
  if (captchaRequired.value && !form.code.trim()) return false
  return true
})

function clearFieldErrors() {
  fieldErrors.username = ''
  fieldErrors.password = ''
  fieldErrors.code = ''
}

async function loadCaptcha() {
  if (captchaLoading.value) return
  captchaLoading.value = true
  try {
    const result = await miniCaptcha()
    captchaImage.value = result.img ? `data:image/jpeg;base64,${result.img}` : ''
    form.uuid = result.uuid || ''
    form.code = ''
  } catch (error) {
    captchaImage.value = ''
    fieldErrors.code = error?.message || '验证码加载失败，点击重试'
  } finally {
    captchaLoading.value = false
  }
}

function validate() {
  clearFieldErrors()
  if (!agreed.value) {
    uni.showToast({ title: '请先阅读并同意用户协议与隐私政策', icon: 'none' })
    return false
  }
  if (!form.username.trim()) {
    fieldErrors.username = '请输入账号'
    return false
  }
  if (!form.password) {
    fieldErrors.password = '请输入密码'
    return false
  }
  if (captchaRequired.value && !form.code.trim()) {
    fieldErrors.code = '请输入验证码'
    return false
  }
  return true
}

// 登录成功后跳回来源页；未记录则进首页。tabBar 页必须用 switchTab。
function navigateAfterLogin() {
  const redirect = getLoginRedirect()
  removeLoginRedirect()
  let path = redirect || 'pages/checkin/index'
  const url = '/' + path
  if (isTabPage(path)) {
    uni.switchTab({ url, fail: () => uni.switchTab({ url: '/pages/checkin/index' }) })
  } else {
    uni.redirectTo({ url, fail: () => uni.switchTab({ url: '/pages/checkin/index' }) })
  }
}

async function submit() {
  if (loading.value || !canSubmit.value) return
  if (!validate()) return
  clearFieldErrors()
  loading.value = true
  try {
    const result = await miniLogin({
      username: form.username.trim(),
      password: form.password,
      code: form.code.trim(),
      uuid: form.uuid
    })
    // 成功：result = { code:200, msg, data: token }
    const token = result.data || result.token
    if (!token) throw new Error('登录失败，请重试')
    await userStore.loginWithToken(token)
    uni.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(navigateAfterLogin, 500)
  } catch (error) {
    // 连续输错触发验证码：展示验证码区并加载图片
    if (error.captchaRequired) {
      captchaRequired.value = true
      loadCaptcha()
    }
    const message = error?.message || '登录失败，请重试'
    if (message.includes('验证码')) fieldErrors.code = message
    else if (message.includes('锁定')) fieldErrors.password = message
    else fieldErrors.password = message
  } finally {
    loading.value = false
  }
}

// #ifdef MP-WEIXIN
async function wxLogin() {
  if (wxLoading.value) return
  if (!agreed.value) {
    uni.showToast({ title: '请先阅读并同意用户协议与隐私政策', icon: 'none' })
    return
  }
  wxLoading.value = true
  try {
    const loginRes = await new Promise((resolve, reject) => {
      uni.login({
        provider: 'weixin',
        success: resolve,
        fail: () => reject(new Error('微信登录初始化失败'))
      })
    })
    if (!loginRes.code) throw new Error('微信登录失败，请重试')
    const result = await wxLoginApi(loginRes.code)
    if (!result.token) throw new Error('微信登录失败，请重试')
    await userStore.loginWithToken(result.token)
    uni.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(navigateAfterLogin, 500)
  } catch (error) {
    uni.showToast({ title: error?.message || '微信登录失败', icon: 'none' })
  } finally {
    wxLoading.value = false
  }
}
// #endif

function goRegister() {
  uni.navigateTo({ url: '/pages/register/register' })
}
function goForgot() {
  uni.navigateTo({ url: '/pages/forgot/forgot' })
}
function goAgreement() {
  uni.navigateTo({ url: '/pages/legal/legal?type=agreement' })
}
function goPrivacy() {
  uni.navigateTo({ url: '/pages/legal/legal?type=privacy' })
}

onMounted(() => {
  // 已登录：直接跳回来源页或首页
  if (getToken()) {
    navigateAfterLogin()
  }
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.auth-page {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
  padding: 64rpx $space-page calc(#{$space-module} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-primary-bg 0%, $color-bg-top 34%, $color-bg-bottom 100%);
}
.page-glow {
  position: absolute;
  top: -260rpx;
  left: 50%;
  width: 760rpx;
  height: 760rpx;
  margin-left: -380rpx;
  border-radius: $radius-round;
  background: radial-gradient(circle, rgba(92, 179, 137, 0.24) 0%, transparent 66%);
  pointer-events: none;
}

/* ===== 品牌区：叶子 logo + 健康打卡 ===== */
.auth-brand {
  position: relative;
  margin-bottom: $space-module;
  text-align: center;
  animation: authFadeIn 0.5s ease backwards;
}
.brand-leaf {
  width: 152rpx;
  height: 152rpx;
  margin: 0 auto $space-2xs;
  display: block;
}
.brand-title {
  font-size: 52rpx;
  font-weight: 800;
  letter-spacing: 4rpx;
  line-height: 1.3;
  color: $text-1;
}
.brand-slogan {
  margin-top: $space-2xs;
  font-size: $font-tag;
  color: $text-2;
  letter-spacing: 2rpx;
}

/* ===== 账号登录卡 ===== */
.auth-card {
  position: relative;
  padding: $space-card $space-sm;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
  animation: authFadeIn 0.5s ease 0.08s backwards;
}
@keyframes authFadeIn {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}
.card-heading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-xs;
  font-size: $font-h1;
  font-weight: 700;
  color: $text-1;
  text-align: center;
  margin-bottom: $space-sm;
}
.heading-leaf { font-size: $font-body; }

/* ===== 表单 ===== */
.field { margin-bottom: $space-sm; }
.field-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 2rpx solid $color-input-border;
  border-radius: $radius-pill;
  background: $color-input-bg;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.field-input-wrap--flex { flex: 1; min-width: 0; }
.field-icon {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84rpx;
  height: 88rpx;
  color: $text-3;
}
.field-input {
  flex: 1;
  min-width: 0;
  height: 88rpx;
  padding: 0 $space-sm 0 0;
  box-sizing: border-box;
  font-size: $font-body;
  color: $text-1;
  background: transparent;
}
.field-input--pwd { padding-right: 88rpx; }
.input-placeholder { color: $text-3; }

.field--focus .field-input-wrap {
  border-color: $color-primary;
  background: $color-surface;
  box-shadow: $focus-ring;
}
.field--invalid .field-input-wrap {
  border-color: $color-error;
  background: $color-error-bg;
}
.field-error {
  display: block;
  margin-top: $space-2xs;
  padding-left: $space-sm;
  font-size: $font-sm;
  color: $color-error;
}

/* 线性小图标（纯 CSS） */
.icon-user {
  position: relative;
  width: 30rpx;
  height: 32rpx;
  box-sizing: border-box;
}
.icon-user::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  width: 14rpx;
  height: 14rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
  transform: translateX(-50%);
}
.icon-user::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 30rpx;
  height: 14rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-bottom: none;
  border-radius: 16rpx 16rpx 0 0;
  transform: translateX(-50%);
}
.icon-user__head { display: none; }

.icon-lock {
  position: relative;
  width: 30rpx;
  height: 32rpx;
}
.icon-lock::before {
  content: '';
  position: absolute;
  left: 2rpx;
  bottom: 0;
  width: 26rpx;
  height: 19rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-2xs;
}
.icon-lock::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  width: 16rpx;
  height: 15rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-bottom: none;
  border-radius: 10rpx 10rpx 0 0;
  transform: translateX(-50%);
}
.icon-lock__shackle { display: none; }

.icon-shield {
  position: relative;
  width: 30rpx;
  height: 32rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: 6rpx 6rpx 14rpx 14rpx;
}
.icon-shield__tick {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 12rpx;
  height: 6rpx;
  box-sizing: border-box;
  border-left: 4rpx solid currentColor;
  border-bottom: 4rpx solid currentColor;
  transform: translate(-50%, -70%) rotate(-45deg);
}

/* 密码显隐：2px 线性眼睛，状态色区分 */
.pwd-eye {
  position: absolute;
  right: $space-2xs;
  top: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  margin-top: -32rpx;
  border-radius: $radius-round;
  transition: background 0.2s ease;
}
.pwd-eye--hover { background: $color-primary-bg; }
.eye {
  position: relative;
  width: 40rpx;
  height: 28rpx;
  color: $text-3;
  transition: color 0.2s ease;
}
.eye--on { color: $color-primary; }
.eye__outline {
  position: absolute;
  left: 0;
  top: 0;
  width: 40rpx;
  height: 28rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
}
.eye__dot {
  position: absolute;
  left: 14rpx;
  top: 8rpx;
  width: 12rpx;
  height: 12rpx;
  border-radius: $radius-round;
  background: currentColor;
}
.eye__slash {
  position: absolute;
  left: -4rpx;
  top: 12rpx;
  width: 48rpx;
  height: 4rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: rotate(-28deg);
}

/* 验证码 */
.captcha-row { display: flex; align-items: center; gap: $space-xs; }
.captcha-image {
  flex: none;
  width: 210rpx;
  height: 88rpx;
  box-sizing: border-box;
  border: 2rpx solid $color-input-border;
  border-radius: $radius-md;
  background: $color-input-bg;
}
.captcha-image--loading {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $font-sm;
  color: $text-3;
}
.captcha-hint { margin-top: $space-2xs; text-align: right; font-size: $font-sm; color: $color-primary; }

.forgot-row { display: flex; justify-content: flex-end; margin: -8rpx 0 $space-sm; }

/* ===== 按钮 ===== */
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-xs;
  height: 92rpx;
  box-sizing: border-box;
  border-radius: $radius-pill;
  font-size: $font-h2;
  font-weight: 600;
  transition: transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}
.btn--primary {
  margin-top: $space-sm;
  background: $gradient-btn;
  box-shadow: $shadow-btn-strong;
  color: $color-surface;
  letter-spacing: 2rpx;
}
.btn--press { transform: scale(0.98); }
.btn--disabled {
  background: $color-btn-disabled;
  border-color: $color-btn-disabled;
  box-shadow: none;
  color: $text-disabled;
}
.btn--disabled.btn--press { transform: none; }
.btn--busy { opacity: 0.85; }
.btn--busy.btn--press { transform: none; }

.spinner {
  width: 32rpx;
  height: 32rpx;
  box-sizing: border-box;
  border: 4rpx solid rgba(255, 255, 255, 0.35);
  border-top-color: $color-surface;
  border-radius: $radius-round;
  animation: authSpin 0.8s linear infinite;
}
.spinner--green {
  border-color: $color-primary-soft;
  border-top-color: $color-primary;
}
@keyframes authSpin { to { transform: rotate(360deg); } }

/* 微信圆形入口：微信品牌绿（第三方品牌色，不入 tokens） */
.wx-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  margin: 0 auto;
  border-radius: $radius-round;
  background: #07C160;
  box-shadow: 0 6rpx 16rpx rgba(7, 193, 96, 0.28);
  transition: transform 0.15s ease, opacity 0.2s ease;
}
.wx-circle--hover { transform: scale(0.94); }
.wx-circle--disabled { opacity: 0.45; }

/* 微信线性图标 */
.icon-wx { position: relative; width: 44rpx; height: 40rpx; color: $color-primary; }
.icon-wx--white { color: #FFFFFF; }
.icon-wx__bubble {
  position: absolute;
  left: 0;
  top: 0;
  width: 44rpx;
  height: 32rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: 14rpx;
}
.icon-wx__dots {
  position: absolute;
  left: 9rpx;
  top: 9rpx;
  width: 6rpx;
  height: 6rpx;
  border-radius: $radius-round;
  background: currentColor;
  box-shadow: 12rpx 0 0 currentColor;
}
.icon-wx__tail {
  position: absolute;
  left: 12rpx;
  top: 24rpx;
  width: 12rpx;
  height: 12rpx;
  box-sizing: border-box;
  border-left: 4rpx solid currentColor;
  border-bottom: 4rpx solid currentColor;
  border-bottom-left-radius: 4rpx;
  transform: rotate(-45deg);
}

/* 协议勾选 */
.agreement-row {
  display: flex;
  align-items: flex-start;
  gap: $space-xs;
  margin-top: $space-sm;
  padding: $space-2xs 0;
  border-radius: $radius-sm;
  transition: background 0.2s ease;
}
.agreement-row--hover { background: $color-bg-top; }
.checkbox {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40rpx;
  height: 40rpx;
  box-sizing: border-box;
  border: 2rpx solid $text-3;
  border-radius: $radius-round;
  background: $color-surface;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.checkbox--checked { border-color: $color-primary; background: $color-primary; }
.checkbox-tick {
  width: 18rpx;
  height: 9rpx;
  margin-top: -4rpx;
  box-sizing: border-box;
  border-left: 4rpx solid $color-surface;
  border-bottom: 4rpx solid $color-surface;
  border-bottom-left-radius: 2rpx;
  transform: rotate(-45deg);
}
.agreement-text {
  flex: 1;
  padding-top: 4rpx;
  font-size: $font-sm;
  line-height: 1.6;
  color: $text-2;
}

.link { color: $color-primary; border-radius: $radius-2xs; transition: background 0.2s ease; }
.link--hover { background: $color-primary-bg; }
.link--aux { font-size: $font-sm; }
.link--strong { font-weight: 600; }

/* ===== 其他登录方式（卡片内） ===== */
.other-login { margin-top: $space-xs; }
.other-divider { display: flex; align-items: center; gap: $space-xs; margin-bottom: $space-sm; }
.other-line { flex: 1; height: 2rpx; background: rgba(58, 143, 104, 0.14); }
.other-label { font-size: $font-sm; color: $text-3; }
.wx-register-hint { margin-top: $space-2xs; text-align: center; font-size: $font-sm; color: $text-3; }

/* ===== 底部注册入口 + 页脚 ===== */
.auth-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-2xs;
  margin-top: $space-module;
  font-size: $font-cap;
}
.auth-actions__tip { color: $text-3; }
.auth-footer {
  margin-top: $space-module;
  text-align: center;
  font-size: $font-sm;
  color: $text-3;
  letter-spacing: 2rpx;
  opacity: 0.8;
}
</style>