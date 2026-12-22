<template>
  <view class="auth-page">
    <!-- 顶部品牌：线性心率 Logo + 标题 + slogan -->
    <view class="auth-brand">
      <view class="brand-mark">
        <view class="brand-ecg">
          <view class="ecg-bar ecg-bar--1"></view>
          <view class="ecg-bar ecg-bar--2"></view>
          <view class="ecg-bar ecg-bar--3"></view>
          <view class="ecg-bar ecg-bar--4"></view>
          <view class="ecg-bar ecg-bar--5"></view>
        </view>
        <view class="brand-check"><view class="brand-check__tick"></view></view>
      </view>
      <view class="brand-title">个人健康打卡与运动记录系统</view>
      <view class="brand-slogan">每日打卡，记录你的健康与运动轨迹</view>
    </view>

    <view class="auth-card">
      <!-- 微信一键登录（首要入口，仅小程序） -->
      <!-- #ifdef MP-WEIXIN -->
      <view
        v-if="!wxLoading"
        class="btn btn--wx"
        :class="{ 'btn--disabled': !agreed }"
        hover-class="btn--press"
        :hover-stay-time="80"
        @click="wxLogin"
      >
        <view class="icon-wx">
          <view class="icon-wx__bubble"><view class="icon-wx__dots"></view></view>
          <view class="icon-wx__tail"></view>
        </view>
        <text>微信一键登录</text>
      </view>
      <view v-else class="btn btn--wx btn--busy">
        <view class="spinner"></view>
        <text>正在登录...</text>
      </view>
      <view class="wx-register-hint">没有注册的账户会自动注册</view>
      <!-- #endif -->

      <!-- 协议勾选：始终可见（微信登录同样需要先同意）；未勾选时所有登录按钮为禁用态 -->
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

      <!-- 其他登录方式：默认收起，点击展开账号密码（过渡只用 transform/opacity + max-height） -->
      <view class="expand-toggle" hover-class="expand-toggle--hover" :hover-stay-time="80" @tap="accountExpanded = !accountExpanded">
        <view class="expand-line"></view>
        <text class="expand-label">{{ accountExpanded ? '收起账号密码登录' : '其他登录方式（账号密码）' }}</text>
        <view class="expand-arrow" :class="{ 'expand-arrow--open': accountExpanded }"></view>
        <view class="expand-line"></view>
      </view>

      <!-- 展开区：常驻 DOM，用 max-height + opacity 做平滑展开/收起 -->
      <view class="account-collapse" :class="{ 'account-collapse--open': accountExpanded }">
        <view class="card-heading">欢迎回来</view>
        <view class="card-sub">登录后继续你的每日健康打卡</view>

        <!-- 账号 -->
        <view class="field" :class="{ 'field--focus': focusField === 'username', 'field--invalid': fieldErrors.username }">
          <view class="field-label">账号</view>
          <view class="field-input-wrap">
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
          <view class="field-label">密码</view>
          <view class="field-input-wrap">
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
          <view class="field-label">验证码</view>
          <view class="captcha-row">
            <view class="field-input-wrap field-input-wrap--flex">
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
          <view class="captcha-hint" @tap="loadCaptcha">看不清？点击图片换一张</view>
          <text v-if="fieldErrors.code" class="field-error">{{ fieldErrors.code }}</text>
        </view>

        <!-- 忘记密码入口：辅助层级 -->
        <view class="forgot-row">
          <text class="link link--aux" hover-class="link--hover" :hover-stay-time="80" @tap="goForgot">忘记密码？</text>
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
          <text>{{ loading ? '登录中...' : '登 录' }}</text>
        </view>
      </view>

      <view class="auth-actions">
        <text class="auth-actions__tip">还没有账号？</text>
        <text class="link link--strong" hover-class="link--hover" :hover-stay-time="80" @tap="goRegister">立即注册</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  getCaptcha, miniLogin, miniCaptcha, wxLogin as wxLoginApi,
  register as registerApi
} from '@/api/auth'
import { useUserStore } from '@/stores/user'
import {
  getToken, getLoginRedirect, removeLoginRedirect, isTabPage
} from '@/utils/auth'

const userStore = useUserStore()
const loading = ref(false)
const showPassword = ref(false)
const focusField = ref('')
const accountExpanded = ref(false)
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

/* ===== 页面：与内部四页同一套纵向渐变背景 ===== */
.auth-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: $space-module $space-page calc(#{$space-module} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-bg-top 0%, $color-bg-bottom 40%);
}

/* ===== 品牌区 ===== */
.auth-brand {
  margin-bottom: $space-module;
  text-align: center;
  animation: authFadeIn 0.5s ease backwards;
}

/* Logo：主色渐变圆角方块 + 柔光纹理（与「我的」「今日打卡」头卡同源） */
.brand-mark {
  position: relative;
  width: 132rpx;
  height: 132rpx;
  margin: 0 auto $space-sm;
  border-radius: $radius-lg;
  background: $gradient-header;
  box-shadow: $shadow-header;
  overflow: hidden;
}
.brand-mark::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 86% 14%, $header-glow 0%, transparent 56%);
}

/* 心率折线：5 段 2px 圆角描边，线性风格 */
.brand-ecg {
  position: absolute;
  left: 18rpx;
  top: 38rpx;
  width: 96rpx;
  height: 56rpx;
}
.ecg-bar {
  position: absolute;
  height: 4rpx;
  border-radius: $radius-xs;
  background: $color-surface;
  transform-origin: left center;
}
.ecg-bar--1 { left: 0; top: 26rpx; width: 22rpx; }
.ecg-bar--2 { left: 22rpx; top: 26rpx; width: 22.4rpx; transform: rotate(-63.4deg); }
.ecg-bar--3 { left: 32rpx; top: 6rpx; width: 39.9rpx; transform: rotate(72.5deg); }
.ecg-bar--4 { left: 44rpx; top: 44rpx; width: 20.6rpx; transform: rotate(-60.9deg); }
.ecg-bar--5 { left: 54rpx; top: 26rpx; width: 42rpx; }

/* 打卡对勾徽章 */
.brand-check {
  position: absolute;
  right: $space-xs;
  bottom: $space-xs;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36rpx;
  height: 36rpx;
  border-radius: $radius-round;
  background: $color-surface;
}
.brand-check__tick {
  width: 16rpx;
  height: 8rpx;
  margin-top: -4rpx;
  box-sizing: border-box;
  border-left: 4rpx solid $color-primary;
  border-bottom: 4rpx solid $color-primary;
  border-bottom-left-radius: 2rpx;
  transform: rotate(-45deg);
}

.brand-title {
  font-size: $font-h1;
  font-weight: 600;
  line-height: 1.35;
  color: $text-1;
}
.brand-slogan {
  margin-top: $space-2xs;
  font-size: $font-tag;
  color: $text-2;
  letter-spacing: 1rpx;
}

/* ===== 卡片：与内部页面一致的轻悬浮 + 白色内描边 ===== */
.auth-card {
  padding: $space-card;
  border: 2rpx solid $color-surface-border;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
  animation: authFadeIn 0.5s ease 0.08s backwards;
}
@keyframes authFadeIn {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}

/* ===== 按钮 ===== */
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-xs;
  height: 92rpx;
  box-sizing: border-box;
  border-radius: $radius-md;
  font-size: $font-h2;
  font-weight: 600;
  color: $color-surface;
  transition: transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}
.btn--wx,
.btn--primary {
  background: $gradient-btn;
  box-shadow: $shadow-btn-strong;
}
/* 点击态：仅 transform，不触发重排 */
.btn--press { transform: scale(0.98); }
/* 禁用态：未勾选协议 / 表单未填完 */
.btn--disabled {
  background: $color-btn-disabled;
  box-shadow: none;
  color: $text-disabled;
}
.btn--disabled.btn--press { transform: none; }
/* 提交中：不可点 */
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
@keyframes authSpin { to { transform: rotate(360deg); } }

/* 微信线性图标：2px 描边气泡 + 双点 + 尾巴 */
.icon-wx {
  position: relative;
  width: 44rpx;
  height: 40rpx;
}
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

.wx-register-hint {
  margin-top: $space-xs;
  text-align: center;
  font-size: $font-cap;
  color: $text-3;
}

/* ===== 协议勾选：放大勾选框，选中/未选中状态明确 ===== */
.agreement-row {
  display: flex;
  align-items: flex-start;
  gap: $space-xs;
  margin-top: $space-module;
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
  width: 44rpx;
  height: 44rpx;
  box-sizing: border-box;
  border: 2rpx solid $text-3;
  border-radius: $radius-sm;
  background: $color-surface;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.checkbox--checked {
  border-color: $color-primary;
  background: $color-primary;
}
.checkbox-tick {
  width: 20rpx;
  height: 10rpx;
  margin-top: -4rpx;
  box-sizing: border-box;
  border-left: 4rpx solid $color-surface;
  border-bottom: 4rpx solid $color-surface;
  border-bottom-left-radius: 2rpx;
  transform: rotate(-45deg);
}
.agreement-text {
  flex: 1;
  padding-top: 6rpx;
  font-size: $font-cap;
  line-height: 1.7;
  color: $text-2;
}

/* 链接：主色标注，可点击 */
.link {
  color: $color-primary;
  border-radius: $radius-2xs;
  transition: background 0.2s ease;
}
.link--hover { background: $color-primary-bg; }
.link--aux { font-size: $font-cap; }
.link--strong { font-weight: 600; }

/* ===== 展开/收起 ===== */
.expand-toggle {
  display: flex;
  align-items: center;
  gap: $space-xs;
  margin-top: $space-sm;
  padding: $space-2xs 0;
  border-radius: $radius-sm;
  transition: background 0.2s ease;
}
.expand-toggle--hover { background: $color-bg-top; }
.expand-line {
  flex: 1;
  height: 2rpx;
  background: $divider;
}
.expand-label {
  font-size: $font-cap;
  color: $text-3;
}
.expand-arrow {
  width: 12rpx;
  height: 12rpx;
  box-sizing: border-box;
  border-right: 4rpx solid $text-3;
  border-bottom: 4rpx solid $text-3;
  border-bottom-right-radius: 2rpx;
  transform: translateY(-4rpx) rotate(45deg);
  transition: transform 0.25s ease;
}
.expand-arrow--open { transform: translateY(4rpx) rotate(-135deg); }

/* 折叠容器：max-height + opacity 过渡，收起后不可见、不可点 */
.account-collapse {
  max-height: 0;
  opacity: 0;
  overflow: hidden;
  visibility: hidden;
  transition: max-height 0.3s ease, opacity 0.22s ease, visibility 0s linear 0.3s;
}
.account-collapse--open {
  max-height: 1400rpx;
  opacity: 1;
  visibility: visible;
  transition: max-height 0.3s ease, opacity 0.22s ease, visibility 0s linear 0s;
}

.card-heading {
  margin-top: $space-sm;
  font-size: $font-h2;
  font-weight: 500;
  color: $text-1;
}
.card-sub {
  margin: $space-3xs 0 $space-sm;
  font-size: $font-cap;
  color: $text-3;
}

/* ===== 表单 ===== */
.field { margin-bottom: $space-sm; }
.field-label {
  margin-bottom: $space-2xs;
  font-size: $font-body;
  font-weight: 500;
  color: $text-2;
}
.field-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.field-input-wrap--flex { flex: 1; min-width: 0; }
.field-input {
  width: 100%;
  height: 90rpx;
  padding: 0 $space-sm;
  box-sizing: border-box;
  border: 2rpx solid $color-input-border;
  border-radius: $radius-md;
  background: $color-input-bg;
  font-size: $font-body;
  color: $text-1;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.field-input--pwd { padding-right: 88rpx; }
.input-placeholder { color: $text-3; }

/* 聚焦态：主色描边 + 白底 + 内发光 */
.field--focus .field-input {
  border-color: $color-primary;
  background: $color-surface;
  box-shadow: $focus-ring;
}
/* 错误态 */
.field--invalid .field-input {
  border-color: $color-error;
  background: $color-error-bg;
}
.field-error {
  display: block;
  margin-top: $space-2xs;
  font-size: $font-sm;
  color: $color-error;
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
  border-radius: $radius-sm;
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
.captcha-row {
  display: flex;
  align-items: center;
  gap: $space-xs;
}
.captcha-image {
  flex: none;
  width: 210rpx;
  height: 90rpx;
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
.captcha-hint {
  margin-top: $space-2xs;
  text-align: right;
  font-size: $font-sm;
  color: $color-primary;
}

.forgot-row {
  display: flex;
  justify-content: flex-end;
  margin: -$space-2xs 0 $space-sm;
}

/* ===== 底部注册入口：辅助层级，主色强调 ===== */
.auth-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-2xs;
  margin-top: $space-module;
  padding-top: $space-sm;
  border-top: 2rpx solid $divider;
  font-size: $font-body;
}
.auth-actions__tip { color: $text-3; }
</style>
