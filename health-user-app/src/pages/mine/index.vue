<template>
  <view class="mine-page">
    <!-- 插画头卡：森林水彩满幅 + 深绿罩层 + 头像/昵称/签名 + 齿轮设置 + 毛玻璃三栏 -->
    <view class="hero-card">
      <image class="hero-bg" src="/static/illustrations/mine-header.png" mode="aspectFill" />
      <view class="hero-shade"></view>

      <view class="hero-setting" hover-class="hero-setting--hover" :hover-stay-time="80" @tap="goSetting">
        <view class="gear"><view class="gear__bar"></view></view>
        <text class="hero-setting__label">设置</text>
        <view v-if="hasNotice" class="hero-setting__dot"></view>
      </view>

      <view class="hero-body" @tap="goProfile">
        <view class="hero-avatar">
          <image v-if="avatar" class="hero-avatar__img" :src="avatar" mode="aspectFill" />
          <view v-else class="hero-avatar__placeholder">
            <view class="ph-head"></view>
            <view class="ph-body"></view>
          </view>
        </view>
        <view class="hero-info">
          <text class="hero-name">{{ nickname }}</text>
          <text class="hero-sign">享受运动，享受生活 🧡</text>
        </view>
      </view>

      <view class="hero-stats">
        <view class="hero-stat">
          <text class="hero-stat__label">累计</text>
          <view class="hero-stat__value">{{ stats.totalCheckinDays }}<text class="hero-stat__unit">天</text></view>
        </view>
        <view class="hero-stat">
          <text class="hero-stat__label">最长连续</text>
          <view class="hero-stat__value">{{ longestStreak }}<text class="hero-stat__unit">天</text></view>
        </view>
        <view class="hero-stat">
          <text class="hero-stat__label">本月</text>
          <view class="hero-stat__value">{{ monthRate }}<text class="hero-stat__unit">%</text></view>
        </view>
      </view>
    </view>

    <!-- 菜单卡 1：内容与成长 -->
    <view class="menu-wrap">
      <menu-group :items="growMenu" @select="onMenuSelect" />
    </view>

    <!-- 菜单卡 2：账号与偏好 -->
    <view class="menu-wrap menu-wrap--2">
      <menu-group :items="accountMenu" @select="onMenuSelect" />
    </view>

    <!-- 页底水彩叶装饰 -->
    <image class="page-leaf page-leaf--left" src="/static/illustrations/streak-leaves.png" mode="aspectFit" />
    <image class="page-leaf page-leaf--right" src="/static/illustrations/streak-leaves.png" mode="aspectFit" />

    <!-- 悬浮胶囊底部导航 -->
    <tab-bar current="mine" />
  </view>
</template>

<script setup>
/**
 * 我的页面（pages/mine/index）：效果图版式 —— 满幅水彩头卡 + 毛玻璃三栏 + 两组菜单。
 * 三栏均由真实接口派生：累计打卡（overview）/ 最长连续（近一年热力图扫描）/ 本月打卡率（本月历史明细）。
 */
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/stores/user'
import { ensureLogin } from '@/utils/guard'
import { getCheckinHeatmap, getStatisticsOverview } from '@/api/statistics'
import { getCheckinHistory } from '@/api/checkin'
import { calcLongestStreak } from '@/utils/statistics'
import { todayStr } from '@/utils/date'

const NOTICE_READ_KEY = 'Health-Notice-Read'
const ACHIEVEMENT_BADGE_KEY = 'Health-Achievement-Badge'

const userStore = useUserStore()
const hasNotice = ref(false)
const hasAchievementBadge = ref(false)
const stats = reactive({
  totalCheckinDays: 0
})
const longestStreak = ref(0)
const monthCheckinDays = ref(0)

const nickname = computed(() => userStore.nickname || '健康用户')
const avatar = computed(() => userStore.user?.avatar || '')

const monthDaysTotal = computed(() => Number(todayStr().slice(8, 10)) || 1)
const monthRate = computed(() => Math.min(100, Math.round((monthCheckinDays.value / monthDaysTotal.value) * 100)))

const growMenu = computed(() => [
  { key: 'achievement', icon: 'medal', label: '我的成就', desc: '查看我的勋章与荣誉', type: 'arrow', badge: hasAchievementBadge.value },
  { key: 'annual', icon: 'calendar', label: '年度回顾', desc: '回顾一年的健康时光', type: 'arrow' },
  { key: 'goal', icon: 'target', label: '运动目标', desc: '设定我的运动目标', type: 'arrow' },
  { key: 'notice', icon: 'horn', label: '系统公告', desc: '查看最新通知消息', type: 'arrow', badge: hasNotice.value }
])

const accountMenu = [
  { key: 'profile', icon: 'user', label: '个人资料', desc: '编辑我的基本信息', type: 'arrow' },
  { key: 'password', icon: 'lock', label: '修改密码', desc: '定期更新更安全', type: 'arrow' },
  { key: 'types', icon: 'shoe', label: '运动类型管理', desc: '自定义我的运动项目', type: 'arrow' }
]

/** 统计概览：只读接口，失败静默降级 */
async function loadStats() {
  try {
    const result = await getStatisticsOverview()
    const data = result?.data || {}
    stats.totalCheckinDays = Number(data.totalCheckinDays) || 0
  } catch (error) {
    // 静默降级
  }
}

async function loadLongestStreak() {
  try {
    const result = await getCheckinHeatmap()
    longestStreak.value = calcLongestStreak(result?.data?.items || [])
  } catch (error) {
    longestStreak.value = 0
  }
}

async function loadMonthRate() {
  const month = todayStr().slice(0, 7)
  try {
    const dates = new Set()
    let pageNum = 1
    const pageSize = 100
    for (;;) {
      const result = await getCheckinHistory({ month, pageNum, pageSize })
      const rows = result.rows || []
      rows.forEach(row => { if (row.checkinDate) dates.add(row.checkinDate) })
      const total = Number(result.total) || 0
      if (rows.length < pageSize || pageNum * pageSize >= total) break
      pageNum += 1
    }
    monthCheckinDays.value = dates.size
  } catch (error) {
    monthCheckinDays.value = 0
  }
}

/** 红点：公告用本地已读标记；成就用解锁时写入的待查看标记 */
function loadFlags() {
  hasNotice.value = !uni.getStorageSync(NOTICE_READ_KEY)
  hasAchievementBadge.value = Boolean(uni.getStorageSync(ACHIEVEMENT_BADGE_KEY))
}
function markNoticeRead() {
  uni.setStorageSync(NOTICE_READ_KEY, true)
  hasNotice.value = false
}

function onMenuSelect(item) {
  switch (item.key) {
    case 'achievement':
      uni.removeStorageSync(ACHIEVEMENT_BADGE_KEY)
      hasAchievementBadge.value = false
      uni.navigateTo({ url: '/pages/achievements/achievements' })
      break
    case 'annual':
      uni.navigateTo({ url: '/pages/annual/annual' })
      break
    case 'goal':
      uni.navigateTo({ url: '/pages/goal/goal' })
      break
    case 'notice':
      markNoticeRead()
      uni.navigateTo({ url: '/pages/announcement/list' })
      break
    case 'profile':
      uni.navigateTo({ url: '/pages/settings/profile' })
      break
    case 'password':
      uni.navigateTo({ url: '/pages/settings/password' })
      break
    case 'types':
      uni.navigateTo({ url: '/pages/settings/types' })
      break
    default:
      break
  }
}

function goSetting() {
  uni.navigateTo({ url: '/pages/settings/index' })
}
function goProfile() {
  uni.navigateTo({ url: '/pages/settings/profile' })
}

onShow(async () => {
  uni.hideTabBar({ animation: false, fail: () => {} })
  const ok = await ensureLogin()
  if (!ok) return
  loadFlags()
  loadStats()
  loadLongestStreak()
  loadMonthRate()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.mine-page {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  padding: $space-sm $space-page calc(#{$space-tabbar} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, #EDF5EE 0%, $color-bg-top 30%, $color-bg-bottom 100%);
  overflow: hidden;
}

/* ===== 满幅水彩头卡 ===== */
.hero-card {
  position: relative;
  overflow: hidden;
  height: 560rpx;
  margin-top: $space-xs;
  border-radius: $radius-lg;
  box-shadow: $shadow-header;
  animation: fadeUp 0.5s ease backwards;
}
.hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.hero-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, rgba(28, 74, 52, 0.78) 0%, rgba(28, 74, 52, 0.42) 46%, rgba(28, 74, 52, 0.08) 78%);
}

.hero-setting {
  position: absolute;
  top: $space-sm;
  right: $space-sm;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  color: $color-surface;
}
.hero-setting--hover { opacity: 0.85; transform: scale(0.96); }
.hero-setting__label { font-size: $font-sm; color: $color-surface; }
.hero-setting__dot {
  position: absolute;
  top: -4rpx;
  right: -4rpx;
  width: 14rpx;
  height: 14rpx;
  border-radius: $radius-round;
  background: $color-accent;
}
.gear { position: relative; width: 40rpx; height: 40rpx; }
.gear::before {
  content: '';
  position: absolute;
  inset: 7rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
}
.gear::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  width: 4rpx;
  height: 40rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: translateX(-50%);
}
.gear__bar {
  position: absolute;
  left: 0;
  top: 50%;
  width: 40rpx;
  height: 4rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: translateY(-50%);
}

.hero-body {
  position: absolute;
  left: $space-card;
  top: 88rpx;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: $space-sm;
  max-width: 70%;
}
.hero-avatar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  width: 160rpx;
  height: 160rpx;
  box-sizing: border-box;
  border: 6rpx solid rgba(255, 255, 255, 0.9);
  border-radius: $radius-round;
  background: #F2F3F5;
  box-shadow: 0 8rpx 24rpx rgba(20, 45, 33, 0.25);
}
.hero-avatar__img { width: 100%; height: 100%; }
.hero-avatar__placeholder { position: relative; width: 96rpx; height: 96rpx; }
.ph-head {
  position: absolute;
  left: 50%;
  top: 8rpx;
  width: 40rpx;
  height: 40rpx;
  border-radius: $radius-round;
  background: #C9CED4;
  transform: translateX(-50%);
}
.ph-body {
  position: absolute;
  left: 50%;
  bottom: 4rpx;
  width: 76rpx;
  height: 40rpx;
  border-radius: 40rpx 40rpx 0 0;
  background: #C9CED4;
  transform: translateX(-50%);
}
.hero-info { display: flex; flex-direction: column; min-width: 0; gap: $space-2xs; }
.hero-name {
  overflow: hidden;
  font-size: 48rpx;
  font-weight: 800;
  color: $color-surface;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-shadow: 0 2rpx 10rpx rgba(20, 45, 33, 0.35);
}
.hero-sign {
  font-size: $font-cap;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 2rpx 8rpx rgba(20, 45, 33, 0.3);
}

/* 毛玻璃三栏：标签在上、数值在下 */
.hero-stats {
  position: absolute;
  left: $space-sm;
  right: $space-sm;
  bottom: $space-sm;
  z-index: 1;
  display: flex;
  padding: $space-sm 0;
  border-radius: $radius-md;
  background: rgba(255, 255, 255, 0.18);
  border: 2rpx solid rgba(255, 255, 255, 0.22);
}
.hero-stat {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}
.hero-stat + .hero-stat::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8rpx;
  bottom: 8rpx;
  width: 2rpx;
  background: rgba(255, 255, 255, 0.28);
}
.hero-stat__label { font-size: $font-cap; color: rgba(255, 255, 255, 0.88); }
.hero-stat__value {
  font-size: 48rpx;
  font-weight: 800;
  line-height: 1.1;
  color: $color-surface;
  font-family: 'DIN Alternate', -apple-system, monospace;
}
.hero-stat__unit { margin-left: 6rpx; font-size: $font-cap; font-weight: 500; font-family: inherit; }

/* 卡片层级低于前景草丛（草丛 z-index:10），滚动时从草丛下方穿过 */
.menu-wrap { position: relative; z-index: 1; margin-top: $space-sm; animation: fadeUp 0.5s ease backwards; animation-delay: 0.08s; }
.menu-wrap--2 { animation-delay: 0.16s; }

/* 页底叶装饰：固定悬浮在底部导航上方，且置于最上层作前景装饰 */
.page-leaf {
  position: fixed;
  bottom: calc(210rpx + env(safe-area-inset-bottom));
  z-index: 10;
  width: 260rpx;
  height: 260rpx;
  opacity: 0.35;
  pointer-events: none;
}
.page-leaf--left { left: -80rpx; transform: scaleX(-1) rotate(12deg); }
.page-leaf--right { right: -80rpx; transform: rotate(-16deg); }

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}
</style>