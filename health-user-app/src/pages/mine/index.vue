<template>
  <view class="page">
    <view class="header-wrap">
      <profile-header
        :avatar="avatar"
        :nickname="nickname"
        :continuous-days="stats.currentStreakDays"
        :total-days="stats.totalCheckinDays"
        :total-duration="stats.totalDurationMin"
        :has-notice="hasNotice"
        @setting="goSetting"
        @avatar="onAvatar"
      />
    </view>

    <view class="section">
      <view class="menu-wrap menu-wrap--1">
        <menu-group title="数据与成就" :items="dataMenu" @select="onMenuSelect" />
      </view>
    </view>

    <view v-if="showQuote" class="quote-wrap">
      <quote-card :days="stats.totalCheckinDays" />
    </view>
  </view>
</template>

<script setup>
/**
 * 我的页面（pages/mine/index）。
 * 组件：profile-header / menu-group / quote-card。
 * 定位：只保留内容与数据入口；账号安全、偏好配置、协议与关于统一收进设置页
 * （头卡右上角齿轮 → pages/settings/index），微信绑定与退出登录也已迁到设置页。
 */
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/stores/user'
import { ensureLogin } from '@/utils/guard'
import { getStatisticsOverview } from '@/api/statistics'

const NOTICE_READ_KEY = 'Health-Notice-Read'

const userStore = useUserStore()
const hasNotice = ref(false)
const showQuote = ref(true)
const stats = reactive({
  currentStreakDays: 0,
  totalCheckinDays: 0,
  totalDurationMin: 0
})

const nickname = computed(() => userStore.nickname || '健康用户')
const avatar = computed(() => userStore.user?.avatar || '')

const dataMenu = computed(() => [
  { key: 'achievement', icon: 'medal', label: '我的成就', desc: '查看已点亮的勋章', type: 'arrow' },
  { key: 'statistics', icon: 'chart', label: '打卡数据', desc: '查看历史打卡明细', type: 'arrow' },
  { key: 'goal', icon: 'target', label: '运动目标设置', desc: '设定每周次数或每月时长', type: 'arrow' },
  { key: 'notice', icon: 'notice', label: '系统公告', desc: '查看通知与服务动态', type: 'arrow', badge: hasNotice.value }
])

/** 统计概览：只读接口，失败静默降级，头卡保持 0 值 */
async function loadStats() {
  try {
    const result = await getStatisticsOverview()
    const data = result?.data || {}
    stats.currentStreakDays = Number(data.currentStreakDays) || 0
    stats.totalCheckinDays = Number(data.totalCheckinDays) || 0
    stats.totalDurationMin = Number(data.totalDurationMin) || 0
  } catch (error) {
    // 静默降级：头卡数据保持默认值
  }
}

/** 公告红点：后端无未读字段，用本地已读标记，进入公告列表后清除 */
function loadNoticeFlag() {
  hasNotice.value = !uni.getStorageSync(NOTICE_READ_KEY)
}

function markNoticeRead() {
  uni.setStorageSync(NOTICE_READ_KEY, true)
  hasNotice.value = false
}

function onMenuSelect(item) {
  switch (item.key) {
    case 'achievement':
      uni.navigateTo({ url: '/pages/achievements/achievements' })
      break
    case 'statistics':
      uni.switchTab({ url: '/pages/statistics/index' })
      break
    case 'goal':
      uni.navigateTo({ url: '/pages/goal/goal' })
      break
    case 'notice':
      markNoticeRead()
      uni.navigateTo({ url: '/pages/announcement/list' })
      break
    default:
      break
  }
}

function goSetting() {
  uni.navigateTo({ url: '/pages/settings/index' })
}

function onAvatar() {
  uni.navigateTo({ url: '/pages/settings/profile' })
}

onShow(async () => {
  const ok = await ensureLogin()
  if (!ok) return
  loadNoticeFlag()
  loadStats()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  box-sizing: border-box;
  padding: $space-xs $space-page calc(#{$space-tabbar} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-bg-top 0%, $color-bg-bottom 40%);
}

.header-wrap { margin-bottom: 0; }
.section { margin-top: $space-module; }
.menu-wrap { animation: fadeUp 0.5s ease backwards; }
.menu-wrap--1 { animation-delay: 0.1s; }
.quote-wrap { animation: fadeUp 0.5s ease backwards; animation-delay: 0.2s; }
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
