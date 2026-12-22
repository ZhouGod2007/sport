<template>
  <view class="top-entry">
    <view class="entry-card" hover-class="entry-card--hover" :hover-stay-time="80" @tap="emit('challenge')">
      <view class="entry-card__head">
        <view class="entry-card__icon entry-card__icon--challenge">挑</view>
        <text class="entry-card__title">本周挑战</text>
      </view>
      <view class="entry-card__num">
        {{ done }}<small class="entry-card__num-tail">/{{ target }} {{ unit }}</small>
      </view>
      <view class="progress">
        <view class="progress__bar" :style="{ width: percent + '%' }"></view>
      </view>
      <text class="entry-card__hint">{{ percent }}% · 查看本期进度 ›</text>
    </view>

    <view class="entry-card" hover-class="entry-card--hover" :hover-stay-time="80" @tap="emit('goal')">
      <view class="entry-card__head">
        <view class="entry-card__icon entry-card__icon--goal">目</view>
        <text class="entry-card__title">运动目标</text>
      </view>
      <view class="entry-card__num">
        {{ goalPercent }}<small class="entry-card__num-tail">% 完成度</small>
      </view>
      <view class="progress">
        <view class="progress__bar" :style="{ width: goalPercent + '%' }"></view>
      </view>
      <text class="entry-card__hint">{{ goalHint }} ›</text>
    </view>
  </view>
</template>

<script setup>
/**
 * 顶部双列入口（P0）：两卡统一为浅底白卡，靠图标色块与进度条区分主次。
 * props:
 *   challenge { done, target, unit, percent } —— 本周挑战（对应 WeeklyExerciseChallenge）
 *   goal      { hasGoal, percent, remainDays, cycle } —— 运动目标（对应 GoalView）
 * emit: challenge / goal —— 点击对应卡片
 * 使用示例：
 *   <top-entry-grid :challenge="challenge" :goal="goal"
 *                   @challenge="goChallenge" @goal="goGoal" />
 */
import { computed } from 'vue'

const props = defineProps({
  challenge: {
    type: Object,
    default: () => ({ done: 0, target: 150, unit: '分钟', percent: 0 })
  },
  goal: {
    type: Object,
    default: () => ({ hasGoal: false, percent: 0, remainDays: 0, cycle: '本期' })
  }
})
const emit = defineEmits(['challenge', 'goal'])

const done = computed(() => Number(props.challenge?.done) || 0)
const target = computed(() => Number(props.challenge?.target) || 150)
const unit = computed(() => props.challenge?.unit || '分钟')
const percent = computed(() => Math.min(Number(props.challenge?.percent) || 0, 100))
const goalPercent = computed(() => Math.min(Number(props.goal?.percent) || 0, 100))
const goalHint = computed(() => {
  if (!props.goal?.hasGoal) return '还没有目标，去设置'
  const days = Number(props.goal?.remainDays) || 0
  return days > 0 ? `本期剩余 ${days} 天` : '查看本期进度'
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.top-entry {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $space-sm;
  margin: 0 $space-page $space-module;
}
.entry-card {
  display: flex;
  flex-direction: column;
  gap: $space-xs;
  min-width: 0;
  padding: $space-card $space-sm;
  background: $color-surface;
  border: 2rpx solid $color-surface-border;
  border-radius: $radius-lg;
  box-shadow: $shadow-card;
  transition: transform 0.15s ease;
}
.entry-card:active,
.entry-card--hover { transform: scale(0.97); }

.entry-card__head { display: flex; align-items: center; gap: $space-xs; min-width: 0; }
.entry-card__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  border-radius: $radius-round;
  color: $color-surface;
  font-size: $font-cap;
  font-weight: 600;
}
.entry-card__icon--challenge { background: $color-primary; }
.entry-card__icon--goal { background: $color-accent; }
.entry-card__title {
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
  white-space: nowrap;
}
.entry-card__num {
  font-size: $font-num-entry;
  font-weight: 700;
  color: $text-1;
  font-family: 'DIN Alternate', -apple-system, monospace;
  line-height: 1.1;
  white-space: nowrap;
}
.entry-card__num-tail {
  margin-left: $space-3xs;
  font-size: $font-cap;
  font-weight: 400;
  color: $text-3;
  font-family: -apple-system, sans-serif;
}
.progress {
  height: 10rpx;
  border-radius: $radius-pill;
  background: $color-primary-bg;
  overflow: hidden;
}
.progress__bar {
  height: 100%;
  border-radius: $radius-pill;
  background: linear-gradient(90deg, $color-primary-light, $color-primary);
  transition: width 0.6s ease;
}
.entry-card__hint {
  font-size: $font-sm;
  color: $text-3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
