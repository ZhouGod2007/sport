<template>
  <view class="annual-page">
    <view class="year-switch card">
      <text class="year-arrow" @tap="shiftYear(-1)">‹</text>
      <text class="year-label">{{ year }} 年回顾</text>
      <text class="year-arrow" :class="{ disabled: year >= currentYear }" @tap="shiftYear(1)">›</text>
    </view>

    <view v-if="errorMessage" class="error-bar">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-retry" @tap="loadSummary">重试</text>
    </view>
    <view v-else-if="loading" class="card loading-state">正在整理这一年的记录…</view>
    <template v-else-if="summary">
      <view class="summary-grid">
        <view class="summary-card card">
          <text class="summary-label">打卡天数</text>
          <text class="summary-value">{{ summary.totalCheckinDays }}<text> 天</text></text>
        </view>
        <view class="summary-card card">
          <text class="summary-label">最长连续打卡</text>
          <text class="summary-value">{{ summary.longestStreakDays }}<text> 天</text></text>
        </view>
        <view class="summary-card card">
          <text class="summary-label">运动次数</text>
          <text class="summary-value">{{ summary.totalExerciseCount }}<text> 次</text></text>
        </view>
        <view class="summary-card card">
          <text class="summary-label">运动时长</text>
          <text class="summary-value">{{ summary.totalDurationMin }}<text> 分钟</text></text>
        </view>
      </view>

      <view class="card favorite-card">
        <view class="section-title">最常运动类型</view>
        <view v-if="summary.favoriteExerciseType" class="favorite-value">
          {{ summary.favoriteExerciseType.name }}
          <text>记录 {{ summary.favoriteExerciseType.count }} 次</text>
        </view>
        <view v-else class="empty-text">这一年还没有运动记录</view>
      </view>

      <view class="card monthly-card">
        <view class="section-title">每月记录</view>
        <view class="chart-legend"><text>打卡天数</text><text>运动次数</text></view>
        <view v-for="index in 12" :key="index" class="month-row">
          <text class="month-name">{{ index }}月</text>
          <view class="month-bars">
            <view class="bar-line">
              <view class="bar checkin-bar" :style="{ width: barWidth(checkinCount(index), maxCheckins) }" />
              <text>{{ checkinCount(index) }}</text>
            </view>
            <view class="bar-line">
              <view class="bar exercise-bar" :style="{ width: barWidth(exerciseCount(index), maxExercises) }" />
              <text>{{ exerciseCount(index) }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="card heatmap-card">
        <view class="section-title">年度打卡日历</view>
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
.annual-page { padding: 24rpx; padding-bottom: 48rpx; }
.year-switch { display: flex; align-items: center; justify-content: space-between; padding: 20rpx 28rpx; margin-bottom: 20rpx; }
.year-arrow { padding: 4rpx 24rpx; color: #0b8f5c; font-size: 48rpx; }
.year-arrow.disabled { color: #c4ccd5; }
.year-label { font-size: 32rpx; font-weight: 650; color: #1f2d3d; }
.error-bar { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; padding: 20rpx 24rpx; background: #fef0f0; border-radius: 16rpx; }
.error-text { flex: 1; color: #f56c6c; font-size: 26rpx; }
.error-retry { color: #f56c6c; padding: 8rpx 20rpx; border: 1rpx solid #f56c6c; border-radius: 999rpx; }
.loading-state { padding: 48rpx 24rpx; text-align: center; color: #8a94a6; }
.summary-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.summary-card { box-sizing: border-box; width: calc(50% - 8rpx); padding: 24rpx; }
.summary-label { display: block; color: #8a94a6; font-size: 23rpx; }
.summary-value { display: block; margin-top: 8rpx; color: #1f2d3d; font-size: 40rpx; font-weight: 700; }
.summary-value text { color: #8a94a6; font-size: 22rpx; font-weight: 400; }
.favorite-card, .monthly-card, .heatmap-card { margin-top: 20rpx; }
.section-title { margin-bottom: 20rpx; color: #1f2d3d; font-size: 30rpx; font-weight: 650; }
.favorite-value { color: #0b8f5c; font-size: 34rpx; font-weight: 650; }
.favorite-value text { margin-left: 12rpx; color: #8a94a6; font-size: 23rpx; font-weight: 400; }
.empty-text { color: #8a94a6; font-size: 25rpx; }
.chart-legend { display: flex; justify-content: space-between; color: #8a94a6; font-size: 21rpx; }
.month-row { display: flex; align-items: center; gap: 18rpx; margin-top: 18rpx; }
.month-name { width: 60rpx; color: #5e6d82; font-size: 22rpx; }
.month-bars { flex: 1; display: flex; flex-direction: column; gap: 8rpx; }
.bar-line { display: flex; align-items: center; gap: 12rpx; height: 18rpx; color: #8a94a6; font-size: 18rpx; }
.bar { height: 100%; min-width: 0; border-radius: 999rpx; }
.checkin-bar { background: #17b978; }
.exercise-bar { background: #3f7fd1; }
.heatmap-row { display: flex; align-items: flex-start; gap: 12rpx; }
.weekdays { flex: none; display: flex; flex-direction: column; justify-content: space-between; height: 204rpx; color: #8a94a6; font-size: 20rpx; }
.heatmap-scroll { flex: 1; min-width: 0; white-space: nowrap; }
.heatmap-grid { display: inline-flex; flex-direction: column; flex-wrap: wrap; align-content: flex-start; gap: 6rpx; height: 204rpx; }
.heat-cell { flex: none; width: 24rpx; height: 24rpx; border-radius: 6rpx; background: #e4ece8; }
.heat-cell.checked { background: #17b978; }
.heat-cell.blank, .heat-cell.future { background: #f1f3f5; }
.heatmap-legend { display: flex; align-items: center; gap: 10rpx; margin-top: 18rpx; color: #8a94a6; font-size: 21rpx; }
.heatmap-legend .heat-cell { width: 20rpx; height: 20rpx; }
.page-note { margin-top: 18rpx; color: #8a94a6; font-size: 22rpx; text-align: center; }
</style>
