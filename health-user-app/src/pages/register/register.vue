<template>
  <view class="auth-page">
    <view class="auth-brand">
      <view class="brand-mark">健</view>
      <view class="brand-title">开启你的健康打卡之旅</view>
      <view class="brand-slogan">注册一个账号，从今天开始记录每一次坚持。</view>
    </view>

    <view class="auth-card">
      <view class="card-heading">创建普通用户账号</view>
      <view class="card-sub">注册成功后即可登录并完成每日打卡</view>

      <view class="field">
        <view class="field-label">账号</view>
        <input v-model="form.username" class="field-input" placeholder="2-20 个字符" maxlength="20" />
      </view>
      <view class="field">
        <view class="field-label">昵称</view>
        <input v-model="form.nickname" class="field-input" placeholder="用于页面展示，最多 50 个字符" maxlength="50" />
      </view>
      <view class="field">
        <view class="field-label">密码</view>
        <input
          v-model="form.password"
          class="field-input"
          :password="!showPassword"
          placeholder="6-20 个字符"
          maxlength="20"
        />
        <view class="pwd-toggle" @click="showPassword = !showPassword">
          {{ showPassword ? '隐藏' : '显示' }}
        </view>
        <view v-if="form.password" class="pwd-strength">
          <view class="pwd-bars">
            <view
              v-for="index in 3"
              :key="index"
              class="pwd-bar"
              :class="{ active: index <= passwordLevel }"
              :data-level="passwordLevel"
            />
          </view>
          <text class="pwd-label">{{ passwordLabel }}</text>
        </view>
      </view>
      <view class="field">
        <view class="field-label">确认密码</view>
        <input
          v-model="form.confirmPassword"
          class="field-input"
          :password="!showPassword"
          placeholder="再次输入密码"
          maxlength="20"
          confirm-type="done"
          @confirm="submit"
        />
      </view>
      <view v-if="captchaEnabled" class="field">
        <view class="field-label">验证码</view>
        <view class="captcha-row">
          <input
            v-model="form.code"
            class="field-input captcha-input"
            placeholder="请输入验证码"
            maxlength="5"
            confirm-type="done"
            @confirm="submit"
          />
          <image
            v-if="captchaImage"
            class="captcha-image"
            :src="captchaImage"
            mode="aspectFit"
            @click="loadCaptcha"
          />
        </view>
        <view class="captcha-refresh" @click="loadCaptcha">看不清？换一张</view>
      </view>

      <view class="agreement-row" @click="agreed = !agreed">
        <view class="checkbox" :class="{ checked: agreed }"><text v-if="agreed" class="checkbox-tick">✓</text></view>
        <view class="agreement-text">
          <text>我已阅读并同意</text>
          <text class="auth-link" @click.stop="goAgreement">《用户服务协议》</text>
          <text>和</text>
          <text class="auth-link" @click.stop="goPrivacy">《隐私政策》</text>
        </view>
      </view>

      <wd-button type="primary" size="large" block :disabled="!agreed" :loading="loading" @click="submit">
        注 册
      </wd-button>

      <view class="auth-actions">
        <text>已有账号？</text>
        <text class="auth-link" @click="goLogin">返回登录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { getCaptcha, register } from '@/api/auth'

const loading = ref(false)
const showPassword = ref(false)
const agreed = ref(false)
const captchaEnabled = ref(true)
const captchaImage = ref('')
const form = reactive({ username: '', nickname: '', password: '', confirmPassword: '', code: '', uuid: '' })

const passwordLevel = computed(() => {
  const value = form.password
  if (!value) return 0
  let score = 0
  if (value.length >= 8) score += 1
  if (/[a-zA-Z]/.test(value) && /\d/.test(value)) score += 1
  if (/[^a-zA-Z0-9]/.test(value) || value.length >= 12) score += 1
  return Math.max(1, score)
})

const passwordLabel = computed(() => ['', '弱', '中', '强'][passwordLevel.value] || '')

async function loadCaptcha() {
  try {
    const result = await getCaptcha()
    captchaEnabled.value = result.captchaEnabled !== false
    captchaImage.value = captchaEnabled.value ? `data:image/gif;base64,${result.img}` : ''
    form.uuid = result.uuid
    form.code = ''
  } catch (error) {
    captchaImage.value = ''
  }
}

function validate() {
  if (!agreed.value) return '请先阅读并同意用户协议与隐私政策'
  if (!form.username) return '请输入账号'
  if (form.username.length < 2 || form.username.length > 20) return '账号长度为 2-20 个字符'
  if (!form.nickname) return '请输入昵称'
  if (form.nickname.length > 50) return '昵称不能超过 50 个字符'
  if (!form.password) return '请输入密码'
  if (form.password.length < 6 || form.password.length > 20) return '密码长度为 6-20 个字符'
  if (!form.confirmPassword) return '请再次输入密码'
  if (form.confirmPassword !== form.password) return '两次输入的密码不一致'
  if (captchaEnabled.value && !form.code) return '请输入验证码'
  return ''
}

async function submit() {
  if (loading.value || !agreed.value) return
  const message = validate()
  if (message) {
    uni.showToast({ title: message, icon: 'none' })
    return
  }
  loading.value = true
  try {
    await register({
      username: form.username,
      nickname: form.nickname,
      password: form.password,
      code: form.code,
      uuid: form.uuid
    })
    uni.showToast({ title: '注册成功，请登录', icon: 'success' })
    setTimeout(() => {
      uni.redirectTo({ url: '/pages/login/login' })
    }, 800)
  } catch (error) {
    loadCaptcha()
  } finally {
    loading.value = false
  }
}

function goLogin() {
  uni.navigateBack({
    fail: () => uni.redirectTo({ url: '/pages/login/login' })
  })
}

function goAgreement() {
  uni.navigateTo({ url: '/pages/legal/legal?type=agreement' })
}

function goPrivacy() {
  uni.navigateTo({ url: '/pages/legal/legal?type=privacy' })
}

onMounted(loadCaptcha)
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.auth-page {
  min-height: 100vh;
  padding: 60rpx 40rpx;
  box-sizing: border-box;
  background: linear-gradient(160deg, $color-primary-bg 0%, $color-bg-top 60%);
}

.auth-brand {
  text-align: center;
  margin-bottom: $space-module;
}

.brand-mark {
  width: 112rpx;
  height: 112rpx;
  line-height: 112rpx;
  margin: 0 auto $space-sm;
  border-radius: $radius-lg;
  background: $color-primary;
  color: $color-surface;
  font-size: 56rpx;
  font-weight: 700;
  box-shadow: $shadow-btn;
}

.brand-title {
  font-size: 34rpx;
  font-weight: 700;
  color: $text-1;
}

.brand-slogan {
  margin-top: 12rpx;
  color: $text-3;
  font-size: $font-cap;
}

.auth-card {
  background: $color-surface;
  border-radius: $radius-lg;
  padding: 44rpx 36rpx;
  box-shadow: $shadow-card;
}

.card-heading {
  font-size: 36rpx;
  font-weight: 700;
  color: $text-1;
}

.card-sub {
  color: $text-3;
  font-size: $font-cap;
  margin: $space-2xs 0 36rpx;
}

.field {
  position: relative;
  margin-bottom: $space-card;
}

.field-label {
  font-size: 26rpx;
  color: $text-2;
  margin-bottom: 12rpx;
}

.field-input {
  height: 88rpx;
  background: $color-input-bg;
  border: 1rpx solid $color-input-border;
  border-radius: $radius-md;
  padding: 0 $space-sm;
  font-size: 28rpx;
  color: $text-1;
}

.pwd-toggle {
  position: absolute;
  right: $space-sm;
  top: 58rpx;
  font-size: $font-cap;
  color: $color-primary;
  padding: $space-2xs;
}

.pwd-strength {
  display: flex;
  align-items: center;
  gap: $space-xs;
  margin-top: 12rpx;
}

.pwd-bars {
  display: flex;
  gap: $space-2xs;
}

.pwd-bar {
  width: 64rpx;
  height: 8rpx;
  border-radius: $radius-xs;
  background: $divider;

  &.active[data-level='1'] {
    background: $color-error;
  }

  &.active[data-level='2'] {
    background: $color-accent-deep;
  }

  &.active[data-level='3'] {
    background: $color-primary;
  }
}

.pwd-label {
  font-size: $font-sm;
  color: $text-3;
}

.captcha-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.captcha-input {
  flex: 1;
}

.captcha-image {
  width: 220rpx;
  height: 88rpx;
  border-radius: $radius-md;
  background: $color-input-bg;
}

.captcha-refresh {
  margin-top: 12rpx;
  font-size: $font-cap;
  color: $color-primary;
  text-align: right;
}

.agreement-row {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin: $space-2xs 0 28rpx;
  color: $text-3;
  font-size: 23rpx;
  line-height: 1.6;
}

.checkbox {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 30rpx;
  height: 30rpx;
  margin-top: 2rpx;
  border: 2rpx solid $color-input-border;
  border-radius: 6rpx;
  color: $color-surface;

  &.checked {
    border-color: $color-primary;
    background: $color-primary;
  }
}

.checkbox-tick {
  font-size: $font-sm;
  line-height: 1;
}

.agreement-text {
  flex: 1;
}

.agreement-text .auth-link {
  margin-left: 0;
}

.auth-actions {
  margin-top: $space-card;
  text-align: center;
  font-size: 26rpx;
  color: $text-3;
}

.auth-link {
  color: $color-primary;
  margin-left: $space-2xs;
}
</style>