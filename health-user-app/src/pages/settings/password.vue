<template>
  <view class="page">
    <view class="card">
      <view class="field" :class="{ 'field--focus': focusField === 'oldPassword' }">
        <view class="field-label">当前密码</view>
        <view class="field-input-wrap">
          <input
            v-model="form.oldPassword"
            class="field-input field-input--pwd"
            :password="!showOld"
            placeholder="请输入当前密码"
            placeholder-class="input-placeholder"
            maxlength="20"
            @focus="focusField = 'oldPassword'"
            @blur="focusField = ''"
          />
          <view class="pwd-eye" hover-class="pwd-eye--hover" :hover-stay-time="80" @tap="showOld = !showOld">
            <view class="eye" :class="{ 'eye--on': showOld }">
              <view class="eye__outline"></view>
              <view class="eye__dot"></view>
              <view v-if="!showOld" class="eye__slash"></view>
            </view>
          </view>
        </view>
      </view>

      <view class="field" :class="{ 'field--focus': focusField === 'newPassword' }">
        <view class="field-label">新密码</view>
        <view class="field-input-wrap">
          <input
            v-model="form.newPassword"
            class="field-input field-input--pwd"
            :password="!showNew"
            placeholder="6-20 个字符"
            placeholder-class="input-placeholder"
            maxlength="20"
            @focus="focusField = 'newPassword'"
            @blur="focusField = ''"
          />
          <view class="pwd-eye" hover-class="pwd-eye--hover" :hover-stay-time="80" @tap="showNew = !showNew">
            <view class="eye" :class="{ 'eye--on': showNew }">
              <view class="eye__outline"></view>
              <view class="eye__dot"></view>
              <view v-if="!showNew" class="eye__slash"></view>
            </view>
          </view>
        </view>
      </view>

      <view class="field field--last" :class="{ 'field--focus': focusField === 'confirmPassword' }">
        <view class="field-label">确认新密码</view>
        <view class="field-input-wrap">
          <input
            v-model="form.confirmPassword"
            class="field-input field-input--pwd"
            :password="!showConfirm"
            placeholder="再次输入新密码"
            placeholder-class="input-placeholder"
            maxlength="20"
            confirm-type="done"
            @focus="focusField = 'confirmPassword'"
            @blur="focusField = ''"
            @confirm="submit"
          />
          <view class="pwd-eye" hover-class="pwd-eye--hover" :hover-stay-time="80" @tap="showConfirm = !showConfirm">
            <view class="eye" :class="{ 'eye--on': showConfirm }">
              <view class="eye__outline"></view>
              <view class="eye__dot"></view>
              <view v-if="!showConfirm" class="eye__slash"></view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 微信一键登录自动建号的账号没有已知密码，必须给出可走通的路径 -->
    <view class="guide">
      <view class="guide__title">不记得当前密码？</view>
      <view class="guide__text">如果账号是微信一键登录自动创建的，你可能没有设置过密码。可通过微信身份验证重置密码。</view>
      <view class="guide__link" hover-class="guide__link--hover" :hover-stay-time="80" @tap="goForgot">去重置密码 ›</view>
    </view>

    <view class="submit-wrap">
      <view
        class="btn-primary"
        :class="{ 'btn-primary--disabled': !canSubmit || submitting }"
        hover-class="btn-primary--hover"
        :hover-stay-time="80"
        @tap="submit"
      >{{ submitting ? '提交中…' : '确认修改' }}</view>
    </view>
  </view>
</template>

<script setup>
/**
 * 修改密码页（pages/settings/password）。
 * 接口：若依个人中心 PUT /system/user/profile/updatePwd（{ oldPassword, newPassword }）。
 * 密码规则与注册、找回密码页保持一致：6-20 个字符。
 */
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { ensureLogin } from '@/utils/guard'
import { updatePassword } from '@/api/profile'

const form = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const focusField = ref('')
const showOld = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)
const submitting = ref(false)

const canSubmit = computed(() => {
  if (!form.oldPassword) return false
  if (form.newPassword.length < 6 || form.newPassword.length > 20) return false
  if (form.confirmPassword !== form.newPassword) return false
  return true
})

function goForgot() {
  uni.navigateTo({ url: '/pages/forgot/forgot' })
}

async function submit() {
  if (!canSubmit.value || submitting.value) return
  if (form.newPassword === form.oldPassword) {
    uni.showToast({ title: '新密码不能与当前密码相同', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    await updatePassword({
      oldPassword: form.oldPassword,
      newPassword: form.newPassword
    })
    uni.showToast({ title: '密码修改成功', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 600)
  } catch (error) {
    // 请求层已提示具体原因（如旧密码错误）
  } finally {
    submitting.value = false
  }
}

onShow(async () => {
  await ensureLogin()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  box-sizing: border-box;
  padding: $space-sm $space-page calc(#{$space-module} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-bg-top 0%, $color-bg-bottom 40%);
}

.card {
  padding: $space-card;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
  animation: fadeUp 0.5s ease backwards;
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}

.field { margin-bottom: $space-sm; }
.field--last { margin-bottom: 0; }
.field-label {
  margin-bottom: $space-2xs;
  font-size: $font-body;
  font-weight: 500;
  color: $text-1;
}
.field-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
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

/* 聚焦态：主色描边 + 白底 + 内发光（与登录页一致） */
.field--focus .field-input {
  border-color: $color-primary;
  background: $color-surface;
  box-shadow: $focus-ring;
}

/* 密码显隐：2px 线性眼睛，状态色区分（与登录页一致） */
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

/* 引导卡：浅奶绿底 + 主色链接 */
.guide {
  margin-top: $space-module;
  padding: $space-card;
  border: 2rpx solid $color-surface-border;
  border-radius: $radius-lg;
  background: $color-primary-bg;
  box-shadow: $shadow-card;
}
.guide__title {
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.guide__text {
  margin-top: $space-2xs;
  font-size: $font-cap;
  line-height: 1.7;
  color: $text-2;
}
.guide__link {
  display: inline-block;
  margin-top: $space-xs;
  font-size: $font-body;
  font-weight: 500;
  color: $color-primary;
  transition: opacity 0.15s ease;
}
.guide__link--hover { opacity: 0.7; }

.submit-wrap { margin-top: $space-module; }
.btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 96rpx;
  border-radius: $radius-md;
  background: $gradient-btn;
  box-shadow: $shadow-btn-strong;
  font-size: $font-h2;
  font-weight: 600;
  color: $color-surface;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.btn-primary--hover { transform: scale(0.98); }
.btn-primary--disabled {
  background: $color-btn-disabled;
  box-shadow: none;
  color: $text-3;
}
</style>
