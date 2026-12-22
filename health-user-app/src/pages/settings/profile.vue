<template>
  <view class="page">
    <view class="card">
      <view class="field">
        <view class="field__label">登录账号</view>
        <view class="field__readonly">{{ form.userName || '—' }}</view>
        <view class="field__hint">登录账号用于账号密码登录，不可修改</view>
      </view>

      <view class="field">
        <view class="field__label">昵称</view>
        <input
          class="field__input"
          :class="{ 'field__input--focus': focused === 'nickName' }"
          v-model="form.nickName"
          maxlength="20"
          placeholder="请输入昵称"
          placeholder-class="field__placeholder"
          @focus="focused = 'nickName'"
          @blur="focused = ''"
        />
      </view>

      <view class="field">
        <view class="field__label">邮箱</view>
        <input
          class="field__input"
          :class="{ 'field__input--focus': focused === 'email' }"
          v-model="form.email"
          maxlength="50"
          placeholder="选填，用于找回密码"
          placeholder-class="field__placeholder"
          @focus="focused = 'email'"
          @blur="focused = ''"
        />
      </view>

      <view class="field">
        <view class="field__label">手机号</view>
        <input
          class="field__input"
          :class="{ 'field__input--focus': focused === 'phonenumber' }"
          v-model="form.phonenumber"
          type="number"
          maxlength="11"
          placeholder="选填，11 位手机号"
          placeholder-class="field__placeholder"
          @focus="focused = 'phonenumber'"
          @blur="focused = ''"
        />
      </view>

      <view class="field field--last">
        <view class="field__label">性别</view>
        <view class="sex-row">
          <view
            v-for="option in sexOptions"
            :key="option.value"
            class="sex-item"
            :class="{ 'sex-item--active': form.sex === option.value }"
            hover-class="sex-item--hover"
            :hover-stay-time="80"
            @tap="form.sex = option.value"
          >{{ option.label }}</view>
        </view>
      </view>
    </view>

    <view class="tip">昵称会同步展示在个人主页与排行榜，修改后立即生效。</view>

    <view class="submit-wrap">
      <view
        class="btn-primary"
        :class="{ 'btn-primary--disabled': !canSubmit || saving }"
        hover-class="btn-primary--hover"
        :hover-stay-time="80"
        @tap="handleSave"
      >{{ saving ? '保存中…' : '保存' }}</view>
    </view>
  </view>
</template>

<script setup>
/**
 * 个人资料页（pages/settings/profile）。
 * 接口：若依个人中心 GET / PUT /system/user/profile（仅昵称、邮箱、手机号、性别生效）。
 * 头像上传依赖后端静态资源映射与合法域名，联调成本高，本页不提供，避免线上显示异常。
 */
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/stores/user'
import { ensureLogin } from '@/utils/guard'
import { getProfile, updateProfile } from '@/api/profile'

const PHONE_REG = /^1[3-9]\d{9}$/
const EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** 性别取值沿用若依字典：0 男 / 1 女 / 2 未知 */
const sexOptions = [
  { label: '男', value: '0' },
  { label: '女', value: '1' },
  { label: '未知', value: '2' }
]

const userStore = useUserStore()
const saving = ref(false)
const focused = ref('')
const form = reactive({
  userName: '',
  nickName: '',
  email: '',
  phonenumber: '',
  sex: '2'
})

const canSubmit = computed(() => {
  const nickName = form.nickName.trim()
  const email = form.email.trim()
  const phone = form.phonenumber.trim()
  if (!nickName) return false
  if (email && !EMAIL_REG.test(email)) return false
  if (phone && !PHONE_REG.test(phone)) return false
  return true
})

async function loadProfile() {
  try {
    const result = await getProfile()
    const data = result?.data || {}
    form.userName = data.userName || ''
    form.nickName = data.nickName || ''
    form.email = data.email || ''
    form.phonenumber = data.phonenumber || ''
    form.sex = data.sex === '0' || data.sex === '1' ? data.sex : '2'
  } catch (error) {
    // 请求层已提示；保留空表单，用户可重试
  }
}

async function handleSave() {
  if (!canSubmit.value || saving.value) return
  saving.value = true
  try {
    await updateProfile({
      nickName: form.nickName.trim(),
      email: form.email.trim(),
      phonenumber: form.phonenumber.trim(),
      sex: form.sex
    })
    // 刷新本地用户信息，保证我的页昵称同步；失败不影响保存结果
    try {
      await userStore.fetchInfo()
    } catch (error) {
      // 忽略：下次进入我的页会重新拉取
    }
    uni.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 600)
  } catch (error) {
    // 请求层已提示具体原因（如手机号已存在）
  } finally {
    saving.value = false
  }
}

onShow(async () => {
  const ok = await ensureLogin()
  if (!ok) return
  await loadProfile()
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
.field__label {
  margin-bottom: $space-2xs;
  font-size: $font-body;
  font-weight: 500;
  color: $text-1;
}
.field__readonly {
  height: 88rpx;
  box-sizing: border-box;
  padding: 0 $space-sm;
  border: 2rpx solid $divider;
  border-radius: $radius-md;
  background: $color-tag-bg;
  font-size: $font-body;
  line-height: 88rpx;
  color: $text-2;
}
.field__hint {
  margin-top: $space-2xs;
  font-size: $font-cap;
  color: $text-3;
}
.field__input {
  width: 100%;
  height: 88rpx;
  box-sizing: border-box;
  padding: 0 $space-sm;
  border: 2rpx solid $color-input-border;
  border-radius: $radius-md;
  background: $color-input-bg;
  font-size: $font-body;
  color: $text-1;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.field__input--focus {
  border-color: $color-primary;
  background: $color-surface;
  box-shadow: $focus-ring;
}
.field__placeholder { color: $text-3; }

.sex-row { display: flex; gap: $space-xs; }
.sex-item {
  flex: 1;
  padding: $space-xs 0;
  border-radius: $radius-md;
  background: $color-tag-bg;
  font-size: $font-body;
  text-align: center;
  color: $text-2;
  transition: transform 0.15s ease, background 0.2s ease, color 0.2s ease;
}
.sex-item--hover { transform: scale(0.97); }
.sex-item--active {
  background: $color-primary;
  font-weight: 500;
  color: $color-surface;
  box-shadow: $shadow-btn;
}

.tip {
  margin-top: $space-sm;
  padding: 0 $space-2xs;
  font-size: $font-cap;
  line-height: 1.6;
  color: $text-3;
}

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
