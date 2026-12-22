<template>
  <view class="page">
    <view v-if="errorMessage" class="error-bar">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-retry" @tap="loadChallenge">重试</text>
    </view>

    <view v-if="loading && !challenge" class="loading-state">正在加载本周挑战…</view>

    <template v-else-if="challenge">
      <view class="challenge-card">
        <view class="challenge-kicker"><view class="challenge-symbol">挑</view><text>每周运动计划</text></view>
        <view class="challenge-title">{{ challenge.title }}</view>
        <view class="challenge-period">{{ challenge.periodStart }} 至 {{ challenge.periodEnd }}</view>
        <view class="target-row">
          <text class="target-value">{{ challenge.targetDurationMin }}</text>
          <text class="target-unit">分钟目标</text>
          <text class="target-status">{{ challenge.currentDurationMin >= challenge.targetDurationMin ? '已达成' : '本周目标' }}</text>
        </view>
        <view class="progress-track">
          <view class="progress-fill" :style="{ width: `${challenge.progressPercent}%` }"></view>
        </view>
        <view class="progress-caption">
          <text>已完成 {{ challenge.currentDurationMin }} 分钟</text>
          <text>{{ challenge.progressPercent }}%</text>
        </view>

        <view class="summary-row">
          <view class="summary-cell">
            <text class="summary-value">{{ challenge.currentExerciseCount }}</text>
            <text class="summary-label">本周运动次数</text>
          </view>
          <view class="summary-divider"></view>
          <view class="summary-cell">
            <text class="summary-value">{{ challenge.participantCount }}</text>
            <text class="summary-label">参与人数</text>
          </view>
          <view class="summary-divider"></view>
          <view class="summary-cell">
            <text class="summary-value">{{ challenge.currentRank ? `第 ${challenge.currentRank}` : '—' }}</text>
            <text class="summary-label">我的排名</text>
          </view>
        </view>

        <view class="joined-state">✓ 所有健康用户自动参与，记录本周运动即可上榜</view>
      </view>

      <view class="leaderboard-card">
        <view class="leaderboard-head">
          <view>
            <view class="section-title">全员排行榜</view>
            <view class="section-sub">按本周运动总时长排序 · 前 50 名</view>
          </view>
          <text class="participant-count">{{ challenge.participantCount }} 人参与</text>
        </view>

        <view v-if="!challenge.leaderboard.length" class="empty-state">
          <view class="empty-icon">榜</view>
          <view class="empty-title">暂无排行数据</view>
          <view class="empty-desc">完成本周运动后即可参与排名</view>
        </view>

        <view v-else class="rank-list">
          <view
            v-for="item in challenge.leaderboard"
            :key="item.rank"
            class="rank-row"
            :class="{ 'is-self': item.rank === challenge.currentRank }"
          >
            <view class="rank-number" :class="rankClass(item.rank)">{{ item.rank }}</view>
            <view class="rank-avatar">{{ nicknameInitial(item.nickname) }}</view>
            <view class="rank-person">
              <text class="rank-name">{{ item.nickname }}{{ item.rank === challenge.currentRank ? '（我）' : '' }}</text>
              <text class="rank-count">运动 {{ item.exerciseCount }} 次</text>
            </view>
            <view class="rank-duration">
              <text class="duration-value">{{ item.durationMin }}</text>
              <text class="duration-unit">分钟</text>
            </view>
          </view>
        </view>
      </view>

      <view class="rule-tip">
        排行榜每周一重置，面向全部健康用户，无需报名即可参与。仅展示昵称与运动数据，不支持查看他人个人信息。
      </view>
    </template>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getCurrentExerciseChallenge } from '@/api/challenge'
import { ensureLogin } from '@/utils/guard'

const loading = ref(false)
const errorMessage = ref('')
const challenge = ref(null)

function nicknameInitial(value) {
  return (value || '运').trim().charAt(0)
}

function rankClass(rank) {
  if (rank === 1) return 'rank-first'
  if (rank === 2) return 'rank-second'
  if (rank === 3) return 'rank-third'
  return ''
}

async function loadChallenge() {
  loading.value = true
  errorMessage.value = ''
  try {
    const result = await getCurrentExerciseChallenge()
    challenge.value = result.data
  } catch (error) {
    errorMessage.value = error?.message || '挑战信息加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

onShow(async () => {
  if (await ensureLogin()) {
    loadChallenge()
  }
})
</script>

<style scoped lang="scss">
.page {
  padding: 24rpx;
  padding-bottom: 56rpx;
}
.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;
  padding: 20rpx 24rpx;
  border-radius: 16rpx;
  background: #fef0f0;
}
.error-text {
  flex: 1;
  font-size: 25rpx;
  color: #f56c6c;
}
.error-retry {
  flex: none;
  padding: 8rpx 20rpx;
  border: 1rpx solid #f56c6c;
  border-radius: 999rpx;
  color: #f56c6c;
  font-size: 23rpx;
}
.loading-state {
  padding: 100rpx 0;
  text-align: center;
  color: #8a94a6;
  font-size: 26rpx;
}
.challenge-card,
.leaderboard-card {
  padding: 30rpx;
  margin-bottom: 22rpx;
  border-radius: 22rpx;
  border: 1rpx solid rgba(215, 226, 217, 0.8);
  background: #fffefa;
  box-shadow: 0 9rpx 24rpx rgba(37, 63, 56, 0.05);
}
.challenge-card {
  color: #fff;
  border-color: transparent;
  background:
    radial-gradient(ellipse at 91% 8%, rgba(218, 205, 163, 0.24), transparent 24%),
    linear-gradient(145deg, #557f73 0%, #315c5b 68%, #294e55 100%);
}
.challenge-kicker {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 23rpx;
  opacity: 0.9;
}
.challenge-symbol {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42rpx;
  height: 42rpx;
  border-radius: 13rpx;
  background: rgba(255, 255, 255, 0.17);
  font-size: 20rpx;
  font-weight: 650;
}
.challenge-title {
  margin-top: 18rpx;
  font-size: 38rpx;
  font-weight: 700;
}
.challenge-period {
  margin-top: 8rpx;
  font-size: 23rpx;
  opacity: 0.82;
}
.target-row {
  display: flex;
  align-items: baseline;
  margin-top: 34rpx;
}
.target-value {
  font-size: 60rpx;
  line-height: 1;
  font-weight: 700;
}
.target-unit {
  margin-left: 10rpx;
  font-size: 25rpx;
  opacity: 0.9;
}
.target-status {
  margin-left: auto;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  font-size: 22rpx;
}
.progress-track {
  height: 14rpx;
  margin-top: 20rpx;
  overflow: hidden;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.25);
}
.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #fff;
  transition: width 0.25s ease;
}
.progress-caption {
  display: flex;
  justify-content: space-between;
  margin-top: 10rpx;
  font-size: 22rpx;
  opacity: 0.9;
}
.summary-row {
  display: flex;
  align-items: center;
  margin: 28rpx 0 26rpx;
  padding: 20rpx 0;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.2);
}
.summary-cell {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}
.summary-value {
  font-size: 30rpx;
  font-weight: 650;
}
.summary-label {
  font-size: 20rpx;
  opacity: 0.82;
}
.summary-divider {
  width: 1rpx;
  height: 48rpx;
  background: rgba(255, 255, 255, 0.24);
}
.joined-state {
  padding: 20rpx;
  border-radius: 14rpx;
  background: rgba(255, 255, 255, 0.16);
  text-align: center;
  font-size: 26rpx;
}
.leaderboard-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 18rpx;
}
.section-title {
  font-size: 32rpx;
  font-weight: 650;
  color: #1f2d3d;
}
.section-sub {
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #8a94a6;
}
.participant-count {
  flex: none;
  font-size: 22rpx;
  color: #8a94a6;
}
.rank-list {
  border-top: 1rpx solid #f0f3f7;
}
.rank-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 22rpx 4rpx;
  border-bottom: 1rpx solid #f0f3f7;
}
.rank-row.is-self {
  margin: 0 -12rpx;
  padding-right: 16rpx;
  padding-left: 16rpx;
  border-radius: 12rpx;
  background: #edf3ed;
}
.rank-number {
  flex: none;
  width: 38rpx;
  color: #8a94a6;
  font-size: 26rpx;
  font-weight: 650;
  text-align: center;
}
.rank-first { color: #e5a000; }
.rank-second { color: #8492a6; }
.rank-third { color: #c47b4a; }
.rank-avatar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  background: #eaf1e9;
  color: #416f61;
  font-size: 28rpx;
  font-weight: 650;
}
.rank-person {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  gap: 6rpx;
}
.rank-name {
  overflow: hidden;
  color: #1f2d3d;
  font-size: 26rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.rank-count {
  color: #8a94a6;
  font-size: 21rpx;
}
.rank-duration {
  flex: none;
  color: #416f61;
  text-align: right;
}
.duration-value {
  font-size: 30rpx;
  font-weight: 650;
}
.duration-unit {
  margin-left: 4rpx;
  color: #8a94a6;
  font-size: 20rpx;
}
.empty-state {
  padding: 56rpx 20rpx;
  text-align: center;
}
.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76rpx;
  height: 76rpx;
  margin: 0 auto;
  border-radius: 50%;
  background: #eaf1e9;
  color: #416f61;
  font-size: 26rpx;
  font-weight: 650;
}
.empty-title {
  margin-top: 18rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #4a5568;
}
.empty-desc {
  margin-top: 10rpx;
  font-size: 23rpx;
  color: #8a94a6;
}
.rule-tip {
  padding: 0 8rpx;
  color: #8a94a6;
  font-size: 22rpx;
  line-height: 1.6;
}
</style>
