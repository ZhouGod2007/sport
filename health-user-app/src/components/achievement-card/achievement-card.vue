<template>
  <view class="achievement-card">
    <view class="achievement-card__head">
      <text class="achievement-card__title">{{ achievementText }}</text>
      <view v-if="badgeType !== 'none'" class="achievement-card__badge" :class="`badge--${badgeType}`">
        <text class="badge__inner">{{ badgeLabel }}</text>
      </view>
    </view>

    <view class="achievement-card__numline">
      <text class="achievement-card__num">{{ displayDays }}</text>
      <text class="achievement-card__unit">天</text>
    </view>
    <text class="achievement-card__desc">已连续打卡 · {{ descTail }}</text>

    <view class="achievement-card__progress">
      <view class="progress-track">
        <view class="progress-bar" :style="{ width: `${progressPercent}%` }"></view>
      </view>
      <text class="progress-text">距 {{ milestone }} 天还差 {{ remainDays }} 天</text>
    </view>
  </view>
</template>

<script setup>
/**
 * 成就头卡（P0）：页面第一视觉焦点。
 * props:
 *   days       连续打卡天数（Number，默认 0）
 *   totalDays  累计打卡天数（Number，默认 0）
 *   percentile 超越百分比（Number|null，不传则不展示该口径，避免编造数据）
 *   badge      勋章类型 year | 100day | none；传 'auto' 由 days 自动推断
 * 使用示例：<achievement-card :days="overview.currentStreakDays" :total-days="overview.totalCheckinDays" />
 */
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { animateNumber, getAchievementText, getMilestone } from '@/utils/statistics'

const props = defineProps({
  days: { type: Number, default: 0 },
  totalDays: { type: Number, default: 0 },
  percentile: { type: Number, default: null },
  badge: { type: String, default: 'auto' }
})

const displayDays = ref(0)
let stopAnimation = null

const achievementText = computed(() => getAchievementText(props.days))
const milestone = computed(() => getMilestone(props.days))
const remainDays = computed(() => Math.max(0, milestone.value - (Number(props.days) || 0)))
const progressPercent = computed(() => Math.min(100, Math.round(((Number(props.days) || 0) / milestone.value) * 100)))
const descTail = computed(() => {
  if (props.percentile !== null && props.percentile !== undefined) {
    return `超过${props.percentile}%的用户`
  }
  return `累计打卡 ${props.totalDays || 0} 天`
})
const badgeType = computed(() => {
  if (props.badge !== 'auto') return props.badge
  const d = Number(props.days) || 0
  if (d >= 365) return 'year'
  if (d >= 100) return '100day'
  return 'none'
})
const badgeLabel = computed(() => (badgeType.value === 'year' ? '年' : '百'))

function runAnimation(to) {
  if (stopAnimation) stopAnimation()
  stopAnimation = animateNumber(displayDays.value, to, 800, value => { displayDays.value = value })
}
onMounted(() => runAnimation(props.days))
watch(() => props.days, value => runAnimation(value))
onUnmounted(() => { if (stopAnimation) stopAnimation() })
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.achievement-card {
  position: relative;
  overflow: hidden;
  margin: 0 $space-page $space-sm;
  padding: $space-card;
  border: 2rpx solid $color-surface-border;
  border-radius: $radius-lg;
  background: linear-gradient(135deg, $color-surface 0%, $color-primary-bg 100%);
  box-shadow: $shadow-card;
}
.achievement-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: $space-xs;
}
.achievement-card__title {
  font-size: $font-h2;
  font-weight: 600;
  line-height: 1.4;
  color: $text-1;
}
.achievement-card__badge {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 88rpx;
  border: 4rpx solid $color-surface-border;
  border-radius: $radius-round;
  background: linear-gradient(140deg, $color-accent-light, $color-accent);
  box-shadow: $shadow-accent;
}
.badge--100day {
  background: linear-gradient(140deg, $color-primary-light, $color-primary);
  box-shadow: $shadow-btn;
}
.badge__inner {
  font-size: $font-icon;
  font-weight: 700;
  color: $color-surface;
}
.achievement-card__numline {
  display: flex;
  align-items: baseline;
  gap: $space-2xs;
  margin-top: $space-sm;
}
.achievement-card__num {
  font-family: 'DIN Alternate', -apple-system, monospace;
  font-size: $font-num-xl;
  font-weight: 700;
  line-height: 1;
  color: $color-accent;
}
.achievement-card__unit {
  font-size: $font-cap;
  color: $text-2;
}
.achievement-card__desc {
  display: block;
  margin-top: $space-2xs;
  font-size: $font-cap;
  color: $text-2;
}
.achievement-card__progress {
  margin-top: $space-sm;
}
.progress-track {
  height: 14rpx;
  overflow: hidden;
  border-radius: $radius-pill;
  background: $color-primary-soft;
}
.progress-bar {
  height: 100%;
  border-radius: $radius-pill;
  background: linear-gradient(90deg, $color-primary-light, $color-primary);
  transition: width 0.4s ease;
}
.progress-text {
  display: block;
  margin-top: $space-2xs;
  font-size: $font-cap;
  text-align: right;
  color: $text-3;
}
</style>
