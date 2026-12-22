<template>
  <view class="page">
    <view class="section section--1">
      <menu-group title="账号与安全" :items="accountItems" @select="onSelect" />
    </view>

    <view class="section section--2">
      <menu-group title="运动偏好" :items="sportItems" @select="onSelect" />
    </view>

    <view class="section section--3">
      <menu-group title="隐私与数据" :items="privacyItems" @select="onSelect" />
    </view>

    <view class="section section--4">
      <menu-group title="关于与支持" :items="aboutItems" @select="onSelect" />
    </view>

    <!-- 退出登录：底部安全区之上 -->
    <view class="logout-wrap">
      <danger-button text="退出登录" @press="handleLogout" />
    </view>
  </view>
</template>

<script setup>
/**
 * 设置页（pages/settings/index）。
 * 组件：menu-group / danger-button（均为全局复用，零新组件）。
 * 只做「每一项都能真的用」：无后端支撑的能力（打卡提醒、深色模式、账号注销）一律不做假开关。
 * 入口：我的页头卡右上角齿轮。
 */
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/stores/user'
import { ensureLogin } from '@/utils/guard'
import { wxBindCurrent, wxBindStatus } from '@/api/auth'
import { getMyExerciseTypes } from '@/api/exercise'
import { getCurrentGoalSilent } from '@/api/goal'
import { BRAND_PRIMARY, DANGER_CONFIRM } from '@/utils/theme'

const APP_VERSION = 'V1.0.0'
/** 目标类型短标签与单位，与 pages/goal/goal 的 GOAL_TYPES 保持一致 */
const GOAL_SHORT = {
  WEEKLY_COUNT: { label: '每周', unit: '次' },
  MONTHLY_DURATION: { label: '每月', unit: '分钟' }
}

const userStore = useUserStore()
const wxBound = ref(false)
const customTypeCount = ref(0)
const goalText = ref('')

const nickname = computed(() => userStore.nickname || '健康用户')

const accountItems = computed(() => {
  const items = [
    { key: 'profile', icon: 'user', label: '个人资料', desc: '昵称、邮箱、手机号', type: 'arrow', extra: nickname.value },
    { key: 'password', icon: 'lock', label: '修改密码', desc: '定期更新密码更安全', type: 'arrow' }
  ]
  // #ifdef MP-WEIXIN
  items.push({
    key: 'bind',
    icon: 'wechat',
    label: '微信绑定',
    desc: '绑定后可用微信一键登录',
    type: 'tag',
    tagText: wxBound.value ? '已绑定' : '未绑定',
    tagType: wxBound.value ? 'green' : 'gray'
  })
  // #endif
  return items
})

const sportItems = computed(() => [
  { key: 'goal', icon: 'target', label: '运动目标', desc: '每周次数或每月时长', type: 'arrow', extra: goalText.value },
  {
    key: 'types',
    icon: 'list',
    label: '运动类型管理',
    desc: '新增、改名、停用自定义类型',
    type: 'arrow',
    extra: customTypeCount.value ? `自定义 ${customTypeCount.value} 个` : ''
  }
])

const privacyItems = [
  { key: 'agreement', icon: 'doc', label: '用户服务协议', desc: '了解你的权利与义务', type: 'arrow' },
  { key: 'privacy', icon: 'shield', label: '隐私政策', desc: '我们如何保护你的信息', type: 'arrow' }
]

const aboutItems = [
  { key: 'feedback', icon: 'edit', label: '意见反馈', desc: '帮助我们做得更好', type: 'tag', tagText: '即将上线', tagType: 'gray' },
  { key: 'about', icon: 'info', label: '关于我们', desc: '个人健康打卡', type: 'arrow', extra: APP_VERSION },
  { key: 'update', icon: 'refresh', label: '检查更新', desc: `当前版本 ${APP_VERSION}`, type: 'arrow' }
]

/** 自定义类型数量：只读接口，失败静默降级（不显示 extra，不阻塞首屏） */
async function loadTypeCount() {
  try {
    const result = await getMyExerciseTypes({ silentError: true })
    const list = Array.isArray(result?.data) ? result.data : []
    customTypeCount.value = list.length
  } catch (error) {
    customTypeCount.value = 0
  }
}

/** 当前目标摘要：没有进行中目标时显示「未设置」 */
async function loadGoalText() {
  try {
    const result = await getCurrentGoalSilent()
    const goal = result?.data
    if (!goal) {
      goalText.value = '未设置'
      return
    }
    const meta = GOAL_SHORT[goal.goalType]
    const value = Number(goal.targetValue) || 0
    goalText.value = meta ? `${meta.label} ${value} ${meta.unit}` : `${value}`
  } catch (error) {
    goalText.value = ''
  }
}

async function loadWxBindStatus() {
  // #ifdef MP-WEIXIN
  try {
    const result = await wxBindStatus()
    wxBound.value = result.data === true
  } catch (error) {
    wxBound.value = false
  }
  // #endif
}

// 未绑定点击后用 wx.login 拿 code，交给后端绑定到当前账号
function handleBindWechat() {
  // #ifdef MP-WEIXIN
  if (wxBound.value) {
    uni.showToast({ title: '当前账号已绑定微信', icon: 'none' })
    return
  }
  uni.showModal({
    title: '绑定微信',
    content: '绑定后即可使用微信一键登录当前账号，是否继续？',
    confirmColor: BRAND_PRIMARY,
    success: async res => {
      if (!res.confirm) return
      uni.login({
        provider: 'weixin',
        success: async loginRes => {
          if (!loginRes.code) {
            uni.showToast({ title: '微信登录初始化失败', icon: 'none' })
            return
          }
          try {
            await wxBindCurrent(loginRes.code)
            wxBound.value = true
            uni.showToast({ title: '绑定成功', icon: 'success' })
          } catch (error) {
            uni.showToast({ title: error?.message || '绑定失败', icon: 'none' })
          }
        },
        fail: () => uni.showToast({ title: '微信登录初始化失败', icon: 'none' })
      })
    }
  })
  // #endif
}

/** 检查更新：仅小程序端有更新管理器，其余端直接提示已是最新 */
function checkUpdate() {
  // #ifdef MP-WEIXIN
  const manager = typeof uni.getUpdateManager === 'function' ? uni.getUpdateManager() : null
  if (!manager) {
    uni.showToast({ title: '当前已是最新版本', icon: 'none' })
    return
  }
  manager.onCheckForUpdate(res => {
    if (!res?.hasUpdate) {
      uni.showToast({ title: '当前已是最新版本', icon: 'none' })
    }
  })
  manager.onUpdateReady(() => {
    uni.showModal({
      title: '更新提示',
      content: '新版本已准备好，是否立即重启应用？',
      confirmColor: BRAND_PRIMARY,
      success: res => {
        if (res.confirm) manager.applyUpdate()
      }
    })
  })
  manager.onUpdateFailed(() => {
    uni.showToast({ title: '新版本下载失败，请稍后重试', icon: 'none' })
  })
  if (typeof manager.checkForUpdate === 'function') {
    manager.checkForUpdate()
  }
  // #endif
  // #ifndef MP-WEIXIN
  uni.showToast({ title: '当前已是最新版本', icon: 'none' })
  // #endif
}

function onSelect(item) {
  switch (item.key) {
    case 'profile':
      uni.navigateTo({ url: '/pages/settings/profile' })
      break
    case 'password':
      uni.navigateTo({ url: '/pages/settings/password' })
      break
    case 'bind':
      handleBindWechat()
      break
    case 'goal':
      uni.navigateTo({ url: '/pages/goal/goal' })
      break
    case 'types':
      uni.navigateTo({ url: '/pages/settings/types' })
      break
    case 'agreement':
      uni.navigateTo({ url: '/pages/legal/legal?type=agreement' })
      break
    case 'privacy':
      uni.navigateTo({ url: '/pages/legal/legal?type=privacy' })
      break
    case 'feedback':
      uni.showToast({ title: '意见反馈功能即将上线', icon: 'none' })
      break
    case 'about':
      uni.showModal({
        title: '关于我们',
        content: `个人健康打卡 ${APP_VERSION}\n坚持打卡，遇见更好的自己`,
        showCancel: false,
        confirmColor: BRAND_PRIMARY
      })
      break
    case 'update':
      checkUpdate()
      break
    default:
      break
  }
}

function handleLogout() {
  uni.showModal({
    title: '确认退出登录',
    content: '退出后需重新登录才能查看打卡记录',
    confirmText: '退出',
    confirmColor: DANGER_CONFIRM,
    success: async res => {
      if (!res.confirm) return
      try {
        await userStore.logout()
      } catch (error) {
        // 本地状态已由 Store 清理，失败提示由请求层给出
      } finally {
        uni.reLaunch({ url: '/pages/login/login' })
      }
    }
  })
}

onShow(async () => {
  const ok = await ensureLogin()
  if (!ok) return
  loadTypeCount()
  loadGoalText()
  await loadWxBindStatus()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

/* 设置页不在 tabBar 中，底部用安全区而非 $space-tabbar */
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  box-sizing: border-box;
  padding: $space-xs $space-page calc(#{$space-module} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-bg-top 0%, $color-bg-bottom 40%);
}

.section { animation: fadeUp 0.5s ease backwards; }
.section--1 { animation-delay: 0.05s; }
.section--2 { animation-delay: 0.12s; }
.section--3 { animation-delay: 0.19s; }
.section--4 { animation-delay: 0.26s; }
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}

/* 退出登录下移至页面底部 */
.logout-wrap {
  margin-top: auto;
  padding-top: $space-module;
}
</style>
