<template>
  <view class="forgot-page">
    <view class="forgot-card">
      <view class="forgot-icon">?</view>
      <view class="forgot-title">忘记密码</view>
      <view class="forgot-sub">别担心，有几种方式可以找回你的账号</view>

      <view class="option-list">
        <!-- #ifdef MP-WEIXIN -->
        <view class="option-item" @tap="resetExpanded = !resetExpanded">
          <view class="option-badge wx">微</view>
          <view class="option-copy">
            <text class="option-title">微信身份验证找回（推荐）</text>
            <text class="option-hint">已绑定微信的账号，验证本人身份后即可设置新密码</text>
          </view>
          <text class="option-arrow">{{ resetExpanded ? '⌃' : '›' }}</text>
        </view>
        <view v-if="resetExpanded" class="reset-panel">
          <view class="field-label">新密码</view>
          <input v-model="newPassword" class="field-input" password maxlength="20" placeholder="6-20 个字符" />
          <view class="field-label">确认新密码</view>
          <input v-model="confirmPassword" class="field-input" password maxlength="20" placeholder="再次输入新密码" />
          <wd-button type="primary" size="large" block :loading="submitting" :disabled="!canSubmit" @click="handleWxReset">
            微信验证并重置密码
          </wd-button>
        </view>
        <!-- #endif -->
        <view class="option-item" @tap="showAdminTip">
          <view class="option-badge">管</view>
          <view class="option-copy">
            <text class="option-title">联系管理员重置</text>
            <text class="option-hint">未绑定微信或无法完成身份验证时，由管理员协助处理</text>
          </view>
          <text class="option-arrow">›</text>
        </view>
      </view>

      <view class="tip-card">
        <text class="tip-title">温馨提示</text>
        <text class="tip-text">微信身份验证只用于找回已绑定账号，不会自动注册新账号。重置成功后请使用新密码或微信一键登录。</text>
      </view>

      <view class="back-login" @tap="backLogin">返回登录</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { wxResetPassword } from '@/api/auth'

const resetExpanded = ref(true)
const newPassword = ref('')
const confirmPassword = ref('')
const submitting = ref(false)

const canSubmit = computed(() => !submitting.value && !!newPassword.value && !!confirmPassword.value)

async function handleWxReset() {
  if (!canSubmit.value) return
  if (newPassword.value.length < 6 || newPassword.value.length > 20) {
    uni.showToast({ title: '新密码长度必须为 6-20 个字符', icon: 'none' })
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    uni.showToast({ title: '两次输入的新密码不一致', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    const loginRes = await new Promise((resolve, reject) => {
      uni.login({
        provider: 'weixin',
        success: resolve,
        fail: () => reject(new Error('微信身份验证初始化失败'))
      })
    })
    if (!loginRes.code) throw new Error('微信身份验证失败，请重试')
    await wxResetPassword({ code: loginRes.code, newPassword: newPassword.value })
    newPassword.value = ''
    confirmPassword.value = ''
    uni.showToast({ title: '密码重置成功，请重新登录', icon: 'success' })
    setTimeout(() => uni.reLaunch({ url: '/pages/login/login' }), 800)
  } catch (error) {
    uni.showToast({ title: error?.message || '密码重置失败，请重试', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

function showAdminTip() {
  uni.showModal({
    title: '联系管理员',
    content: '请联系系统管理员，提供你的账号（用户名）核验身份后重置密码。',
    showCancel: false,
    confirmText: '我知道了'
  })
}

function backLogin() {
  uni.navigateBack({
    fail: () => uni.redirectTo({ url: '/pages/login/login' })
  })
}
</script>

<style scoped lang="scss">
.forgot-page {
  min-height: 100vh;
  padding: 48rpx 40rpx;
  box-sizing: border-box;
  background: linear-gradient(165deg, #e6f7ef 0%, #f4f7f5 100%);
}
.forgot-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 48rpx 36rpx;
  box-shadow: 0 10rpx 34rpx rgba(38, 48, 62, 0.07);
}
.forgot-icon {
  width: 96rpx;
  height: 96rpx;
  line-height: 96rpx;
  text-align: center;
  border-radius: 28rpx;
  background: linear-gradient(145deg, #1fd483, #0faa6a);
  color: #ffffff;
  font-size: 52rpx;
  font-weight: 700;
  margin-bottom: 24rpx;
}
.forgot-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #263a3d;
}
.forgot-sub {
  margin-top: 10rpx;
  color: #8a94a6;
  font-size: 24rpx;
}
.option-list {
  margin-top: 36rpx;
}
.option-item {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 26rpx 0;
  border-bottom: 1rpx solid #edf1ef;
}
.option-item:last-child {
  border-bottom: none;
}
.option-badge {
  flex: none;
  width: 60rpx;
  height: 60rpx;
  line-height: 60rpx;
  text-align: center;
  border-radius: 16rpx;
  background: #eaf2ed;
  color: #0f9d62;
  font-size: 26rpx;
  font-weight: 700;
}
.option-badge.wx {
  background: #e7f8ee;
  color: #07c160;
}
.option-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}
.option-title {
  font-size: 27rpx;
  font-weight: 600;
  color: #2b3f3c;
}
.option-hint {
  font-size: 21rpx;
  color: #9aa5ad;
  line-height: 1.5;
}
.option-arrow {
  flex: none;
  font-size: 36rpx;
  color: #b7c0bd;
}
.reset-panel {
  padding: 12rpx 0 28rpx;
  border-bottom: 1rpx solid #edf1ef;
}
.field-label {
  margin: 18rpx 0 10rpx;
  color: #4a5568;
  font-size: 24rpx;
}
.field-input {
  height: 82rpx;
  padding: 0 22rpx;
  border-radius: 14rpx;
  background: #f4f6f9;
  font-size: 27rpx;
}
.reset-panel .wd-button {
  margin-top: 26rpx;
}
.tip-card {
  margin-top: 24rpx;
  padding: 24rpx;
  border-radius: 18rpx;
  background: #f4f8f5;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}
.tip-title {
  font-size: 24rpx;
  font-weight: 600;
  color: #0f9d62;
}
.tip-text {
  font-size: 22rpx;
  color: #6f8c80;
  line-height: 1.6;
}
.back-login {
  margin-top: 36rpx;
  padding: 24rpx 0;
  text-align: center;
  border-radius: 18rpx;
  border: 1rpx solid #e5ebe6;
  color: #0f9d62;
  font-size: 26rpx;
  font-weight: 600;
}
</style>
