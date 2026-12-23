<template>
  <view class="top-entry">
    <view class="entry-card entry-card--challenge" hover-class="entry-card--hover" :hover-stay-time="80" @tap="emit('challenge')">
      <view class="entry-card__head">
        <view class="entry-card__icon entry-card__icon--challenge">🏁</view>
        <text class="entry-card__title">本周挑战</text>
      </view>
      <view class="entry-card__row">
        <view class="entry-card__num">
          {{ done }}<small class="entry-card__num-tail">/{{ target }} {{ unit }}</small>
        </view>
        <text class="entry-card__percent">{{ percent }}%</text>
      </view>
      <view class="progress">
        <view class="progress__bar" :style="{ width: percent + '%' }"></view>
      </view>
      <text class="entry-card__hint">查看本期进度 ›</text>
    </view>

    <view class="entry-card entry-card--goal" hover-class="entry-card--hover" :hover-stay-time="80" @tap="emit('goal')">
      <view class="entry-card__head">
        <view class="entry-card__icon entry-card__icon--goal">🎯</view>
        <text class="entry-card__title">运动目标</text>
      </view>
      <view class="entry-card__row">
        <view class="entry-card__num">
          {{ goalPercent }}<small class="entry-card__num-tail">% 完成度</small>
        </view>
      </view>
      <view class="progress progress--goal">
        <view class="progress__bar progress__bar--goal" :style="{ width: goalPercent + '%' }"></view>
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
  position: relative;
  display: flex;
  flex-direction: column;
  gap: $space-xs;
  min-width: 0;
  padding: $space-card $space-sm;
  border: 2rpx solid $color-surface-border;
  border-radius: $radius-lg;
  box-shadow: $shadow-card;
  overflow: hidden;
  transition: transform 0.15s ease;
}
/* 双卡以主题色浅渐变区分：挑战绿 / 目标橘 */
.entry-card--challenge { background: linear-gradient(150deg, rgba(58, 143, 104, 0.14) 0%, $color-surface 76%); }
.entry-card--goal { background: linear-gradient(150deg, rgba(245, 163, 92, 0.18) 0%, $color-surface 76%); }
.entry-card:active,
.entry-card--hover { transform: scale(0.97); }

.entry-card__head { display: flex; align-items: center; gap: $space-2xs; min-width: 0; }
.entry-card__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 52rpx;
  height: 52rpx;
  border-radius: $radius-md;
  font-size: 28rpx;
  line-height: 1;
}
.entry-card__icon--challenge { background: rgba(58, 143, 104, 0.16); }
.entry-card__icon--goal { background: rgba(245, 163, 92, 0.22); }
.entry-card__title {
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
  white-space: nowrap;
}
.entry-card__row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: $space-2xs;
  min-width: 0;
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
.entry-card__percent {
  flex: none;
  padding-bottom: 4rpx;
  font-size: $font-h2;
  font-weight: 700;
  color: $color-primary;
  font-family: 'DIN Alternate', -apple-system, monospace;
}
.progress {
  height: 12rpx;
  border-radius: $radius-pill;
  background: rgba(58, 143, 104, 0.14);
  overflow: hidden;
}
.progress__bar {
  height: 100%;
  border-radius: $radius-pill;
  background: linear-gradient(90deg, $color-primary-light, $color-primary);
  transition: width 0.6s ease;
}
.progress--goal { background: rgba(245, 163, 92, 0.2); }
.progress__bar--goal { background: linear-gradient(90deg, $color-accent-light, $color-accent-deep); }
.entry-card__hint {
  font-size: $font-sm;
  color: $text-3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
