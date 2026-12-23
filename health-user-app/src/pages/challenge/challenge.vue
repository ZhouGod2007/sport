<template>
  <view class="page">
    <view class="page-glow"></view>
    <view v-if="errorMessage" class="error-bar">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-retry" @tap="loadChallenge">重试</text>
    </view>

    <view v-if="loading && !challenge" class="loading-state">正在加载本周挑战…</view>

    <template v-else-if="challenge">
      <view class="challenge-card">
        <view class="challenge-kicker"><view class="challenge-symbol">🏁</view><text>每周运动计划</text></view>
        <view class="challenge-title">{{ challenge.title }}</view>
        <view class="challenge-period">{{ challenge.periodStart }} 至 {{ challenge.periodEnd }}</view>
        <view class="target-row">
          <text class="target-value">{{ challenge.targetDurationMin }}</text>
          <text class="target-unit">分钟目标</text>
          <text class="target-status">{{ challenge.currentDurationMin >= challenge.targetDurationMin ? '已达成' : '本周目标' }}</text>
        </view>
        <view class="progress-track">
          <view class="progress-fill" :style="{ width: progressWidth }"></view>
        </view>
        <view class="progress-caption">
          <text>已完成 {{ challenge.currentDurationMin }} 分钟</text>
          <text>{{ progressPercent }}%</text>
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
          <view class="empty-icon">🏆</view>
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
            <view class="rank-number">{{ rankLabel(item.rank) }}</view>
            <view class="rank-avatar">{{ nicknameInitial(item.nickname) }}</view>
            <view class="rank-person">
              <text class="rank-name">{{ item.nickname }}{{ item.rank === challenge.currentRank ? '（我）' : '' }}</text>
              <text class="rank-count">运动 {{ item.exerciseCount }} 次</text>
            </view>
            <view class="rank-duration">
              <text class="duration-value" :class="{ 'duration-value--zero': !item.durationMin }">{{ item.durationMin }}</text>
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
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getCurrentExerciseChallenge } from '@/api/challenge'
import { ensureLogin } from '@/utils/guard'

const loading = ref(false)
const errorMessage = ref('')
const challenge = ref(null)

/** 进度百分比：本地按四舍五入计算，避免后端取整后出现「已完成 1 分钟却显示 0%」 */
const progressPercent = computed(() => {
  const current = Number(challenge.value?.currentDurationMin) || 0
  const target = Number(challenge.value?.targetDurationMin) || 0
  if (target <= 0) return 0
  return Math.min(100, Math.round((current / target) * 100))
})

/** 进度条宽度：有进展但不足 1% 时至少露出 2%，避免进度条完全不可见 */
const progressWidth = computed(() => {
  const hasProgress = (Number(challenge.value?.currentDurationMin) || 0) > 0
  return `${Math.max(progressPercent.value, hasProgress ? 2 : 0)}%`
})

function nicknameInitial(value) {
  return (value || '运').trim().charAt(0)
}

/** 前三名用奖牌 emoji，其余显示名次数字 */
function rankLabel(rank) {
  if (rank === 1) return '🥇'
  if (rank === 2) return '🥈'
  if (rank === 3) return '🥉'
  return String(rank)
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
@import '@/styles/tokens.scss';

.page {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
  padding: $space-sm $space-page;
  padding-bottom: calc(56rpx + env(safe-area-inset-bottom));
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
.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin-bottom: 20rpx;
  padding: 20rpx $space-sm;
  border-radius: $radius-md;
  background: $color-error-bg;
}
.error-text {
  flex: 1;
  font-size: 25rpx;
  color: $color-error;
}
.error-retry {
  flex: none;
  padding: $space-2xs 20rpx;
  border: 1rpx solid $color-error;
  border-radius: $radius-pill;
  color: $color-error;
  font-size: 23rpx;
}
.loading-state {
  padding: 100rpx 0;
  text-align: center;
  color: $text-3;
  font-size: 26rpx;
}
.challenge-card,
.leaderboard-card {
  padding: 30rpx;
  margin-bottom: 22rpx;
  border-radius: $radius-lg;
  border: none;
  background: $color-surface;
  box-shadow: $shadow-card;
}
.challenge-card {
  color: #fff;
  background:
    radial-gradient(ellipse at 91% 8%, rgba(245, 163, 92, 0.20), transparent 24%),
    $gradient-header;
  box-shadow: $shadow-header;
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
  background: $header-icon-bg;
  font-size: 24rpx;
  line-height: 1;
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
  padding: $space-2xs 18rpx;
  border-radius: $radius-pill;
  background: $header-icon-bg;
  font-size: $font-sm;
}
.progress-track {
  height: 14rpx;
  margin-top: 20rpx;
  overflow: hidden;
  border-radius: $radius-pill;
  background: rgba(255, 255, 255, 0.25);
}
.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #fff; /* 深绿头卡上的白色填充，与头卡文字同语言 */
  transition: width 0.25s ease;
  transform-origin: left center;
  animation: progressGrow 0.8s cubic-bezier(0.25, 0.8, 0.4, 1) backwards;
}
@keyframes progressGrow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
.progress-caption {
  display: flex;
  justify-content: space-between;
  margin-top: 10rpx;
  font-size: $font-sm;
  opacity: 0.9;
}
.summary-row {
  display: flex;
  align-items: center;
  margin: 28rpx 0 26rpx;
  padding: 20rpx 0;
  border-top: 1rpx solid $header-line;
  border-bottom: 1rpx solid $header-line;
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
  font-size: $font-xs;
  opacity: 0.82;
}
.summary-divider {
  width: 1rpx;
  height: 48rpx;
  background: $header-line;
}
.joined-state {
  padding: 20rpx;
  border-radius: $radius-md;
  background: $header-icon-bg;
  text-align: center;
  font-size: 26rpx;
}
.leaderboard-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin-bottom: 18rpx;
}
.section-title {
  font-size: $font-h2;
  font-weight: 650;
  color: $text-1;
}
.section-sub {
  margin-top: 6rpx;
  font-size: $font-sm;
  color: $text-3;
}
.participant-count {
  flex: none;
  font-size: $font-sm;
  color: $text-3;
}
.rank-list {
  border-top: 1rpx solid $divider;
}
.rank-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 22rpx 4rpx;
  border-bottom: 1rpx solid $divider;
}
.rank-row.is-self {
  margin: 0 -12rpx;
  padding-right: $space-xs;
  padding-left: $space-xs;
  border-radius: $radius-sm;
  background: $color-primary-bg;
}
.rank-number {
  flex: none;
  width: 44rpx;
  color: $text-3;
  font-size: 28rpx;
  font-weight: 650;
  text-align: center;
}
.rank-avatar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 68rpx;
  height: 68rpx;
  border-radius: $radius-round;
  background: $color-primary-bg;
  color: $color-primary;
  font-size: 28rpx;
  font-weight: 650;
}
/* 我的行：头像反白突出 */
.rank-row.is-self .rank-avatar {
  background: $color-primary;
  color: $color-surface;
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
  color: $text-1;
  font-size: 26rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.rank-count {
  color: $text-3;
  font-size: 21rpx;
}
.rank-duration {
  flex: none;
  color: $color-primary;
  text-align: right;
}
.duration-value {
  font-size: 30rpx;
  font-weight: 650;
}
/* 零时长弱化，避免一排 0 分钟抢视线 */
.duration-value--zero {
  color: $text-3;
  font-weight: 500;
}
.duration-unit {
  margin-left: 4rpx;
  color: $text-3;
  font-size: $font-xs;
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
  border-radius: $radius-round;
  background: $color-primary-bg;
  font-size: 32rpx;
  line-height: 1;
}
.empty-title {
  margin-top: 18rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: $text-1;
}
.empty-desc {
  margin-top: 10rpx;
  font-size: 23rpx;
  color: $text-3;
}
.rule-tip {
  padding: 0 $space-2xs;
  color: $text-3;
  font-size: $font-sm;
  line-height: 1.6;
}
</style>
