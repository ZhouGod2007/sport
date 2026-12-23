<template>
  <view class="annual-page">
    <view class="page-glow"></view>

    <!-- 顶部：标题 + 年份切换 -->
    <view class="header">
      <view class="header__copy">
        <text class="header__title">🎊 年度回顾</text>
        <text class="header__sub">回看这一年的坚持与收获</text>
      </view>
      <view class="year-switch">
        <text class="year-arrow" hover-class="year-arrow--hover" :hover-stay-time="80" @tap="shiftYear(-1)">‹</text>
        <text class="year-label">{{ year }}</text>
        <text
          class="year-arrow"
          :class="{ disabled: year >= currentYear }"
          @tap="shiftYear(1)"
        >›</text>
      </view>
    </view>

    <view v-if="errorMessage" class="error-bar">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-retry" @tap="loadSummary">重试</text>
    </view>
    <view v-else-if="loading" class="panel loading-state">正在整理这一年的记录…</view>
    <template v-else-if="summary">
      <!-- 四格统计：2×2 网格 -->
      <view class="summary-grid">
        <view class="panel summary-card">
          <view class="summary-card__head">
            <view class="summary-card__icon">📅</view>
            <text class="summary-card__label">打卡天数</text>
          </view>
          <view class="summary-card__value summary-card__value--green">{{ summary.totalCheckinDays }}<text class="summary-card__unit">天</text></view>
          <text class="summary-card__caption">全年坚持记录的日子</text>
        </view>
        <view class="panel summary-card">
          <view class="summary-card__head">
            <view class="summary-card__icon">🔥</view>
            <text class="summary-card__label">最长连续打卡</text>
          </view>
          <view class="summary-card__value summary-card__value--accent">{{ summary.longestStreakDays }}<text class="summary-card__unit">天</text></view>
          <text class="summary-card__caption">连续打卡最长纪录</text>
        </view>
        <view class="panel summary-card">
          <view class="summary-card__head">
            <view class="summary-card__icon">🏃</view>
            <text class="summary-card__label">运动次数</text>
          </view>
          <view class="summary-card__value summary-card__value--green">{{ summary.totalExerciseCount }}<text class="summary-card__unit">次</text></view>
          <text class="summary-card__caption">全年累计运动次数</text>
        </view>
        <view class="panel summary-card">
          <view class="summary-card__head">
            <view class="summary-card__icon">⏱️</view>
            <text class="summary-card__label">运动时长</text>
          </view>
          <view class="summary-card__value summary-card__value--accent">{{ durationText.num }}<text v-if="durationText.unit" class="summary-card__unit">{{ durationText.unit }}</text></view>
          <text class="summary-card__caption">全年累计运动时长</text>
        </view>
      </view>

      <!-- 最常运动类型 -->
      <view class="panel favorite-panel">
        <view class="panel-head">
          <text class="panel-title">🏃 最常运动类型</text>
          <text v-if="summary.favoriteExerciseType" class="panel-pill">记录 {{ summary.favoriteExerciseType.count }} 次</text>
        </view>
        <view v-if="summary.favoriteExerciseType" class="favorite-value">{{ summary.favoriteExerciseType.name }}</view>
        <view v-else class="empty-text">这一年还没有运动记录</view>
      </view>

      <!-- 每月记录：双条形 + 色点图例 -->
      <view class="panel monthly-panel">
        <view class="panel-head">
          <text class="panel-title">📈 每月记录</text>
          <view class="chart-legend">
            <view class="legend-item"><view class="legend-dot legend-dot--checkin"></view><text>打卡天数</text></view>
            <view class="legend-item"><view class="legend-dot legend-dot--exercise"></view><text>运动次数</text></view>
          </view>
        </view>
        <view v-for="index in 12" :key="index" class="month-row">
          <text class="month-name">{{ index }}月</text>
          <view class="month-bars">
            <view class="bar-line">
              <view class="bar-track">
                <view class="bar checkin-bar" :style="{ width: barWidth(checkinCount(index), maxCheckins) }" />
              </view>
              <text class="bar-value">{{ checkinCount(index) }}</text>
            </view>
            <view class="bar-line">
              <view class="bar-track">
                <view class="bar exercise-bar" :style="{ width: barWidth(exerciseCount(index), maxExercises) }" />
              </view>
              <text class="bar-value">{{ exerciseCount(index) }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 年度打卡日历 -->
      <view class="panel heatmap-panel">
        <view class="panel-head">
          <text class="panel-title">🗓️ 年度打卡日历</text>
        </view>
        <view class="heatmap-row">
          <view class="weekdays"><text>一</text><text>二</text><text>三</text><text>四</text><text>五</text><text>六</text><text>日</text></view>
          <scroll-view scroll-x class="heatmap-scroll">
            <view class="heatmap-grid">
              <view v-for="index in leadingBlanks" :key="`blank-${index}`" class="heat-cell blank" />
              <view
                v-for="item in summary.dailyCheckins"
                :key="item.date"
                class="heat-cell"
                :class="{ checked: item.checkedIn, future: item.date > today }"
              />
            </view>
          </scroll-view>
        </view>
        <view class="heatmap-legend"><view class="heat-cell checked" /><text>已打卡</text><view class="heat-cell" /><text>未打卡</text></view>
      </view>
      <view class="page-note">统计范围为 {{ year }} 年自然年，数据仅包含本人记录。</view>
    </template>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getAnnualSummary } from '@/api/statistics'
import { ensureLogin } from '@/utils/guard'
import { todayStr } from '@/utils/date'
import { formatDuration } from '@/utils/statistics'

const today = todayStr()
const currentYear = Number(today.slice(0, 4))
const year = ref(currentYear)
const loading = ref(false)
const errorMessage = ref('')
const summary = ref(null)
let requestSeq = 0

const checkinMap = computed(() => new Map((summary.value?.monthlyCheckins || []).map(item => [item.month, item.count])))
const exerciseMap = computed(() => new Map((summary.value?.monthlyExercises || []).map(item => [item.month, item.exerciseCount])))
const maxCheckins = computed(() => Math.max(1, ...(summary.value?.monthlyCheckins || []).map(item => item.count)))
const maxExercises = computed(() => Math.max(1, ...(summary.value?.monthlyExercises || []).map(item => item.exerciseCount)))
const leadingBlanks = computed(() => {
  const firstDay = new Date(year.value, 0, 1).getDay()
  return (firstDay + 6) % 7
})

/** 运动时长：<60 分钟显示「N 分钟」，≥60 分钟显示「x小时y分」 */
const durationText = computed(() => {
  const minutes = Number(summary.value?.totalDurationMin) || 0
  if (minutes < 60) return { num: String(minutes), unit: '分钟' }
  return { num: formatDuration(minutes), unit: '' }
})

function checkinCount(month) {
  return checkinMap.value.get(month) || 0
}

function exerciseCount(month) {
  return exerciseMap.value.get(month) || 0
}

function barWidth(value, max) {
  return `${value ? Math.max(3, Math.round((value / max) * 100)) : 0}%`
}

async function loadSummary() {
  const seq = ++requestSeq
  loading.value = true
  errorMessage.value = ''
  try {
    const result = await getAnnualSummary(year.value)
    if (seq === requestSeq) summary.value = result.data
  } catch (error) {
    if (seq === requestSeq) errorMessage.value = error?.message || '年度回顾加载失败，请重试'
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

function shiftYear(delta) {
  const nextYear = year.value + delta
  if (nextYear > currentYear || nextYear < 1900) return
  year.value = nextYear
  loadSummary()
}

onShow(async () => {
  if (await ensureLogin()) loadSummary()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.annual-page {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
  padding: $space-sm $space-page calc(#{$space-module} + env(safe-area-inset-bottom));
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

/* 顶部：标题 + 年份切换胶囊 */
.header {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: $space-xs;
  padding: 16rpx 0 $space-sm;
}
.header__copy { display: flex; flex-direction: column; gap: 6rpx; min-width: 0; }
.header__title {
  font-size: 48rpx;
  font-weight: 800;
  line-height: 1.2;
  color: $text-1;
  letter-spacing: 2rpx;
}
.header__sub { font-size: $font-sm; color: $text-2; }
.year-switch {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4rpx;
  margin-top: 6rpx;
  padding: 8rpx 12rpx;
  border-radius: $radius-pill;
  background: $color-surface;
  box-shadow: $shadow-card;
}
.year-arrow {
  width: 44rpx;
  height: 44rpx;
  line-height: 40rpx;
  text-align: center;
  font-size: 36rpx;
  color: $color-primary;
}
.year-arrow--hover { opacity: 0.7; }
.year-arrow.disabled { color: $color-btn-disabled; }
.year-label {
  font-size: $font-sm;
  font-weight: 600;
  color: $text-1;
  font-family: 'DIN Alternate', -apple-system, monospace;
}

/* 面板基础（scoped 自有卡片，不使用全局 .card，避免双重外边距） */
.panel {
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}
.panel-head { display: flex; align-items: center; justify-content: space-between; gap: $space-xs; margin-bottom: $space-sm; }
.panel-title { font-size: $font-h2; font-weight: 700; color: $text-1; }
.panel-pill {
  flex: none;
  padding: 6rpx 18rpx;
  border-radius: $radius-pill;
  background: $color-primary-bg;
  font-size: $font-sm;
  color: $color-primary;
  font-weight: 600;
}

.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  padding: 20rpx $space-sm;
  background: $color-error-bg;
  border-radius: $radius-md;
}
.error-text { flex: 1; color: $color-error; font-size: 26rpx; }
.error-retry { color: $color-error; padding: $space-2xs 20rpx; border: 2rpx solid $color-error; border-radius: $radius-pill; }
.loading-state { padding: 48rpx $space-sm; text-align: center; color: $text-3; }

/* 四格统计：2×2 */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $space-xs;
}
.summary-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: $space-sm $space-xs;
}
.summary-card__head {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}
.summary-card__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  border-radius: $radius-sm;
  background: $color-primary-bg;
  font-size: 26rpx;
  line-height: 1;
}
.summary-card__label {
  overflow: hidden;
  font-size: $font-xs;
  color: $text-2;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.summary-card__value {
  margin-top: $space-2xs;
  font-size: $font-num-md;
  font-weight: 800;
  line-height: 1.15;
  font-family: 'DIN Alternate', -apple-system, monospace;
}
.summary-card__value--green { color: $color-primary; }
.summary-card__value--accent { color: $color-accent-deep; }
.summary-card__unit { margin-left: 4rpx; font-size: $font-xs; font-weight: 500; color: $text-3; font-family: inherit; }
.summary-card__caption {
  margin-top: $space-3xs;
  overflow: hidden;
  font-size: $font-axis;
  color: $text-3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 最常运动类型 */
.favorite-panel { margin-top: $space-sm; padding: $space-card $space-sm; }
.favorite-value {
  font-size: $font-title;
  font-weight: 800;
  color: $color-accent-deep;
}
.empty-text { color: $text-3; font-size: $font-cap; }

/* 每月记录 */
.monthly-panel { margin-top: $space-sm; padding: $space-card $space-sm; }
.chart-legend { display: flex; gap: $space-xs; }
.legend-item { display: flex; align-items: center; gap: 6rpx; font-size: $font-xs; color: $text-2; }
.legend-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: $radius-round;
}
.legend-dot--checkin { background: $color-primary; }
.legend-dot--exercise { background: $color-accent; }
.month-row { display: flex; align-items: center; gap: $space-xs; margin-top: $space-xs; }
.month-name { flex: none; width: 56rpx; color: $text-2; font-size: $font-sm; }
.month-bars { flex: 1; display: flex; flex-direction: column; gap: $space-2xs; min-width: 0; }
.bar-line { display: flex; align-items: center; gap: $space-2xs; }
.bar-track {
  flex: 1;
  min-width: 0;
  height: 14rpx;
  overflow: hidden;
  border-radius: $radius-pill;
  background: $color-primary-soft;
}
.bar { height: 100%; border-radius: $radius-pill; transition: width 0.3s ease; }
.checkin-bar { background: linear-gradient(90deg, $color-primary-light, $color-primary); }
.exercise-bar { background: linear-gradient(90deg, $color-accent-light, $color-accent-deep); }
.bar-value {
  flex: none;
  width: 44rpx;
  text-align: right;
  color: $text-2;
  font-size: $font-axis;
  font-family: 'DIN Alternate', -apple-system, monospace;
}

/* 年度打卡日历 */
.heatmap-panel { margin-top: $space-sm; padding: $space-card $space-sm; }
.heatmap-row { display: flex; align-items: flex-start; gap: $space-2xs; }
.weekdays { flex: none; display: flex; flex-direction: column; justify-content: space-between; height: 204rpx; color: $text-3; font-size: $font-xs; }
.heatmap-scroll { flex: 1; min-width: 0; white-space: nowrap; }
.heatmap-grid { display: inline-flex; flex-direction: column; flex-wrap: wrap; align-content: flex-start; gap: 6rpx; height: 204rpx; }
.heat-cell { flex: none; width: 24rpx; height: 24rpx; border-radius: $radius-sm; background: $heat-0; }
.heat-cell.checked { background: $heat-3; }
.heat-cell.blank, .heat-cell.future { background: $color-tag-bg; }
.heatmap-legend { display: flex; align-items: center; gap: 10rpx; margin-top: $space-xs; color: $text-3; font-size: 21rpx; }
.heatmap-legend .heat-cell { width: 20rpx; height: 20rpx; }
.page-note { margin-top: $space-xs; color: $text-3; font-size: $font-sm; text-align: center; }
</style>
