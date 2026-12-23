<template>
  <view class="achievement-page">
    <view class="page-glow"></view>
    <view class="page-intro">坚持打卡、运动和完成目标，逐步点亮属于你的健康勋章。</view>

    <view v-if="loading" class="state-card">成就加载中…</view>
    <view v-else-if="errorMessage" class="state-card error-state">
      <text>{{ errorMessage }}</text>
      <text class="retry" @tap="loadAchievements">重试</text>
    </view>
    <view v-else-if="!overview" class="state-card">暂无成就数据，稍后再来看看</view>
    <template v-else>
      <view class="overview-card glass-card">
        <view class="overview-head">
          <view>
            <view class="overview-title">我的成就</view>
            <view class="overview-sub">累计点亮 {{ overview.unlockedCount }} / {{ overview.totalAchievements }} 枚勋章</view>
          </view>
          <view class="trophy">🏆</view>
        </view>

        <view class="overview-stats">
          <view class="overview-stat">
            <text class="stat-number">{{ overview.totalAchievements }}</text>
            <text class="stat-label">总成就</text>
          </view>
          <view class="overview-stat">
            <text class="stat-number">{{ overview.unlockedCount }}</text>
            <text class="stat-label">已解锁</text>
          </view>
          <view class="overview-stat">
            <text class="stat-number">{{ overview.completionPercent }}%</text>
            <text class="stat-label">完成率</text>
          </view>
          <view class="overview-stat">
            <text class="stat-number">{{ overview.weeklyNewCount }}</text>
            <text class="stat-label">本周新增</text>
          </view>
        </view>

        <view class="overall-progress">
          <view class="overall-progress-head">
            <text>成就收集进度</text>
            <text class="overall-points"><text class="overall-points__num">{{ overview.totalPoints }}</text> 积分</text>
          </view>
          <view class="progress-track">
            <view class="progress-fill" :style="{ width: `${overview.completionPercent}%` }"></view>
          </view>
          <view class="points-note">积分用于记录成就奖励，暂不支持兑换。</view>
        </view>
      </view>

      <view class="list-heading">
        <view class="list-title">成就列表</view>
        <view class="list-count">{{ overview.totalAchievements }} 个成就</view>
      </view>

      <view v-if="!overview.achievements || !overview.achievements.length" class="state-card">管理员还没有配置成就，先去打卡吧</view>
      <view v-else class="achievement-list">
        <view
          v-for="item in overview.achievements"
          :key="item.code"
          class="achievement-card glass-card"
          :class="{ unlocked: item.unlocked }"
        >
          <view class="badge-icon" :class="{ muted: !item.unlocked }">{{ item.icon }}</view>
          <view class="achievement-main">
            <view class="achievement-head">
              <text class="achievement-name">{{ item.title }}</text>
              <text class="level-badge" :class="levelClass(item.level)">{{ item.level }}</text>
            </view>
            <view class="achievement-desc">{{ item.description }}</view>
            <view class="item-progress-track">
              <view
                class="item-progress-fill"
                :class="{ complete: item.unlocked }"
                :style="{ width: `${item.unlocked ? 100 : item.progressPercent}%` }"
              ></view>
            </view>
            <view class="item-foot">
              <text :class="{ 'item-status--done': item.unlocked }">{{ item.unlocked ? `✓ 已于 ${formatUnlockedAt(item.unlockedAt)} 解锁` : `进度 ${item.currentValue}/${item.targetValue}` }}</text>
              <text class="item-points">🎁 {{ item.points }} 分</text>
            </view>
          </view>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getAchievements } from '@/api/statistics'
import { ensureLogin } from '@/utils/guard'

const overview = ref(null)
const loading = ref(false)
const errorMessage = ref('')

function levelClass(level) {
  return {
    简单: 'level-easy',
    中等: 'level-medium',
    困难: 'level-hard',
    传奇: 'level-legend'
  }[level] || 'level-easy'
}

function formatUnlockedAt(value) {
  if (!value) return ''
  return value.slice(0, 10)
}

async function loadAchievements() {
  loading.value = true
  errorMessage.value = ''
  try {
    const result = await getAchievements()
    overview.value = result.data
  } catch (error) {
    errorMessage.value = error?.message || '成就加载失败，请点击重试'
  } finally {
    loading.value = false
  }
}

onShow(async () => {
  if (await ensureLogin()) await loadAchievements()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.achievement-page {
  position: relative;
  min-height: 100vh;
  padding: $space-sm $space-page $space-module;
  box-sizing: border-box;
  overflow: hidden;
  background: linear-gradient(180deg, $color-primary-bg 0%, $color-bg-top 30%, $color-bg-bottom 100%);
}
.page-glow {
  position: absolute;
  top: -220rpx;
  right: -180rpx;
  width: 600rpx;
  height: 600rpx;
  border-radius: $radius-round;
  background: radial-gradient(circle, rgba(92, 179, 137, 0.2) 0%, transparent 68%);
  pointer-events: none;
}

.page-intro {
  position: relative;
  margin: 4rpx 0 $space-sm;
  color: $text-2;
  font-size: $font-cap;
  line-height: 1.6;
}

.glass-card {
  border: none;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}

.overview-card {
  padding: 30rpx 28rpx 26rpx;
  background: linear-gradient(135deg, $color-primary-bg, $color-surface 74%);
}

.overview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.overview-title {
  color: $text-1;
  font-size: 36rpx;
  font-weight: 700;
}

.overview-sub {
  margin-top: 8rpx;
  color: $text-2;
  font-size: $font-cap;
}

.trophy {
  width: 76rpx;
  height: 76rpx;
  border-radius: $radius-round;
  background: $color-primary-soft;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 42rpx;
}

.overview-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: $space-card;
  padding: $space-xs 0;
  border-radius: $radius-md;
  background: rgba(255, 255, 255, 0.55);
}

.overview-stat {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  gap: $space-2xs;
}

.overview-stat + .overview-stat::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8rpx;
  bottom: 8rpx;
  width: 2rpx;
  background: $divider;
}

.stat-number {
  color: $color-primary;
  font-size: $font-num-md;
  font-weight: 700;
}

.stat-label {
  color: $text-2;
  font-size: $font-sm;
}

.overall-progress {
  margin-top: 30rpx;
  padding-top: $space-sm;
  border-top: 1rpx solid $divider;
}

.overall-progress-head {
  display: flex;
  justify-content: space-between;
  color: $text-2;
  font-size: $font-cap;
}
.overall-points { color: $text-1; font-weight: 600; }
.overall-points__num {
  margin-right: 4rpx;
  color: $color-accent-deep;
  font-size: $font-h2;
  font-family: 'DIN Alternate', -apple-system, monospace;
}

.progress-track,
.item-progress-track {
  overflow: hidden;
  height: 12rpx;
  margin-top: 14rpx;
  border-radius: $radius-pill;
  background: $color-primary-soft;
}

.progress-fill,
.item-progress-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, $color-primary-light, $color-primary);
  transition: width 0.35s ease;
}

.points-note {
  margin-top: 12rpx;
  color: $text-3;
  font-size: 21rpx;
}

.list-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: $space-card 4rpx $space-xs;
}

.list-title {
  color: $text-1;
  font-size: 34rpx;
  font-weight: 700;
}

.list-count {
  color: $text-3;
  font-size: $font-cap;
}

.achievement-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding-bottom: 28rpx;
}

.achievement-card {
  display: flex;
  align-items: flex-start;
  gap: 18rpx;
  padding: 22rpx 20rpx;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.achievement-card.unlocked {
  border: 1rpx solid $color-primary-border;
  background: linear-gradient(125deg, $color-primary-bg, $color-surface);
}

.badge-icon {
  flex: none;
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  background: $color-primary-bg;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 42rpx;
}

.badge-icon.muted {
  filter: grayscale(0.85);
  opacity: 0.55;
}

.achievement-main {
  flex: 1;
  min-width: 0;
}

.achievement-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
}

.achievement-name {
  color: $text-1;
  font-size: 29rpx;
  font-weight: 650;
}

.unlocked .achievement-name {
  color: $color-primary;
}

.level-badge {
  flex: none;
  min-width: 76rpx;
  box-sizing: border-box;
  padding: 6rpx 14rpx;
  border-radius: $radius-pill;
  text-align: center;
  font-size: $font-xs;
  font-weight: 600;
}

.level-easy { background: $color-primary-bg; color: $color-primary; }
.level-medium { background: rgba(245, 163, 92, 0.16); color: $color-accent-deep; }
.level-hard { background: $danger-bg; color: $danger-confirm; }
.level-legend { background: $color-accent-deep; color: $color-surface; }

.achievement-desc {
  margin-top: 8rpx;
  color: $text-3;
  font-size: 23rpx;
}

.item-progress-track {
  height: 10rpx;
  margin-top: 15rpx;
}

.item-progress-fill {
  background: linear-gradient(90deg, $color-primary-light, $color-primary);
  transform-origin: left center;
  animation: progressGrow 0.8s cubic-bezier(0.25, 0.8, 0.4, 1) backwards;
}

.item-progress-fill.complete {
  background: linear-gradient(90deg, $color-accent-light, $color-accent-deep);
}

@keyframes progressGrow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

.item-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
  margin-top: 13rpx;
  color: $text-3;
  font-size: 21rpx;
}

.item-status--done {
  color: $color-primary;
  font-weight: 600;
}

.item-points {
  flex: none;
  color: $color-accent-deep;
}

.state-card {
  padding: 36rpx 28rpx;
  border-radius: $radius-lg;
  background: $color-surface;
  color: $text-3;
  font-size: 26rpx;
  text-align: center;
}

.error-state {
  display: flex;
  justify-content: center;
  gap: 20rpx;
  color: $color-error;
}

.retry {
  color: $color-primary;
  font-weight: 600;
}
</style>
