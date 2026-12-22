<template>
  <view class="achievement-page">
    <view class="page-intro">坚持打卡、运动和完成目标，逐步点亮属于你的健康勋章。</view>

    <view v-if="loading" class="state-card">成就加载中…</view>
    <view v-else-if="errorMessage" class="state-card error-state">
      <text>{{ errorMessage }}</text>
      <text class="retry" @tap="loadAchievements">重试</text>
    </view>
    <template v-else-if="overview">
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
            <text>{{ overview.totalPoints }} 积分</text>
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

      <view class="achievement-list">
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
              <view class="item-progress-fill" :class="{ complete: item.unlocked }" :style="{ width: `${item.progressPercent}%` }"></view>
            </view>
            <view class="item-foot">
              <text>{{ item.unlocked ? `已于 ${formatUnlockedAt(item.unlockedAt)} 解锁` : `${item.currentValue}/${item.targetValue}` }}</text>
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
.achievement-page {
  min-height: 100vh;
  padding: 24rpx;
  box-sizing: border-box;
  background: linear-gradient(180deg, #edf9f4 0, #f4f6f9 500rpx);
}

.page-intro {
  margin: 4rpx 6rpx 22rpx;
  color: #657386;
  font-size: 24rpx;
  line-height: 1.6;
}

.glass-card {
  border: 1rpx solid rgba(255, 255, 255, 0.9);
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 12rpx 32rpx rgba(31, 65, 53, 0.07);
}

.overview-card {
  padding: 30rpx 28rpx 26rpx;
  background: linear-gradient(135deg, rgba(226, 249, 239, 0.96), rgba(255, 255, 255, 0.96) 74%);
}

.overview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.overview-title {
  color: #203b32;
  font-size: 36rpx;
  font-weight: 700;
}

.overview-sub {
  margin-top: 8rpx;
  color: #718176;
  font-size: 24rpx;
}

.trophy {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background: rgba(23, 185, 120, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 42rpx;
}

.overview-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10rpx;
  margin-top: 32rpx;
}

.overview-stat {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.stat-number {
  color: #4e79d9;
  font-size: 40rpx;
  font-weight: 700;
}

.stat-label {
  color: #606c7a;
  font-size: 22rpx;
}

.overall-progress {
  margin-top: 30rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid rgba(97, 134, 117, 0.16);
}

.overall-progress-head {
  display: flex;
  justify-content: space-between;
  color: #536458;
  font-size: 24rpx;
}

.progress-track,
.item-progress-track {
  overflow: hidden;
  height: 12rpx;
  margin-top: 14rpx;
  border-radius: 999rpx;
  background: #e9edf0;
}

.progress-fill,
.item-progress-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #43e695, #17b978);
  transition: width 0.35s ease;
}

.points-note {
  margin-top: 12rpx;
  color: #909aa6;
  font-size: 21rpx;
}

.list-heading {
  margin: 32rpx 4rpx 16rpx;
}

.list-title {
  color: #24313f;
  font-size: 34rpx;
  font-weight: 700;
}

.list-count {
  margin-top: 8rpx;
  color: #748092;
  font-size: 24rpx;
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
  border-color: rgba(23, 185, 120, 0.32);
  background: linear-gradient(125deg, rgba(240, 255, 247, 0.98), rgba(255, 255, 255, 0.96));
}

.badge-icon {
  flex: none;
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  background: #eef8f2;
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
  color: #394555;
  font-size: 29rpx;
  font-weight: 650;
}

.unlocked .achievement-name {
  color: #176b4b;
}

.level-badge {
  flex: none;
  padding: 6rpx 13rpx;
  border-radius: 12rpx;
  color: #fff;
  font-size: 20rpx;
}

.level-easy { background: #81bf8b; }
.level-medium { background: #efae5d; }
.level-hard { background: #e98178; }
.level-legend { background: #e6bd4d; }

.achievement-desc {
  margin-top: 8rpx;
  color: #7d8896;
  font-size: 23rpx;
}

.item-progress-track {
  height: 10rpx;
  margin-top: 15rpx;
}

.item-progress-fill {
  background: linear-gradient(90deg, #a8d9f0, #8296e8);
}

.item-progress-fill.complete {
  background: linear-gradient(90deg, #43e695, #17b978);
}

.item-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
  margin-top: 13rpx;
  color: #929ba6;
  font-size: 21rpx;
}

.item-points {
  flex: none;
  color: #7188d6;
}

.state-card {
  padding: 36rpx 28rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.9);
  color: #718092;
  font-size: 26rpx;
  text-align: center;
}

.error-state {
  display: flex;
  justify-content: center;
  gap: 20rpx;
  color: #d94848;
}

.retry {
  color: #17b978;
  font-weight: 600;
}
</style>
