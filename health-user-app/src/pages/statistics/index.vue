<template>
  <view class="statistics-page">
    <view class="page-glow"></view>

    <!-- 顶部：叶子图标 + 标题 + 副标 + 月份切换「‹ 2026年12月 ›」 -->
    <view class="header">
      <view class="header__copy">
        <view class="header__title-row">
          <image class="header__leaf" src="/static/illustrations/login-leaf.png" mode="aspectFit" />
          <text class="header__title">健康统计</text>
        </view>
        <text class="header__sub">坚持记录 · 遇见更好的自己</text>
      </view>
      <view class="month-switch">
        <text class="month-switch__arrow" @tap="shiftMonth(-1)">‹</text>
        <picker mode="date" fields="month" :value="statMonth" :end="maxMonth" @change="onMonthPick">
          <text class="month-switch__label">{{ statMonthLabel }}</text>
        </picker>
        <text class="month-switch__arrow" :class="{ 'is-disabled': statMonth >= maxMonth }" @tap="shiftMonth(1)">›</text>
      </view>
    </view>

    <!-- 三格统计卡：累计打卡 / 本月打卡率 / 最长连续 -->
    <view v-if="overviewLoading && !overview.totalCheckinDays" class="tip">统计概览加载中…</view>
    <view v-else-if="overviewError" class="error-bar error-bar--page">
      <text class="error-text">{{ overviewError }}</text>
      <text class="error-retry" @tap="loadOverview">重试</text>
    </view>
    <view v-else class="trio">
      <view class="trio-card">
        <view class="trio-card__head">
          <view class="trio-card__icon">📅</view>
          <text class="trio-card__label">累计打卡</text>
        </view>
        <view class="trio-card__value trio-card__value--green">{{ overview.totalCheckinDays }}<text class="trio-card__unit">天</text></view>
        <text class="trio-card__caption">累计记录健康的日子</text>
      </view>
      <view class="trio-card">
        <view class="trio-card__head">
          <view class="trio-card__icon">📊</view>
          <text class="trio-card__label">{{ monthRateLabel }}</text>
        </view>
        <view class="trio-card__value trio-card__value--accent">{{ monthRate }}<text class="trio-card__unit">%</text></view>
        <text class="trio-card__caption">已打卡 {{ monthCheckinDays }} 天</text>
      </view>
      <view class="trio-card">
        <view class="trio-card__head">
          <view class="trio-card__icon">🏆</view>
          <text class="trio-card__label">最长连续</text>
        </view>
        <view class="trio-card__value trio-card__value--accent">{{ heatmapLoading ? '—' : longestStreak }}<text class="trio-card__unit">天</text></view>
        <text class="trio-card__caption">连续打卡最长纪录</text>
      </view>
    </view>

    <!-- 打卡热力图卡：53周×7天 + 4 级绿 -->
    <view class="card panel heat-panel">
      <view class="panel-head">
        <text class="panel-title">打卡热力图</text>
        <text class="panel-pill">🌿 53周 × 7天</text>
      </view>
      <text class="panel-sub">每一个绿色格子，都是健康的印记</text>
      <view v-if="heatmapLoading" class="tip">加载中…</view>
      <view v-else-if="heatmapError" class="error-bar">
        <text class="error-text">{{ heatmapError }}</text>
        <text class="error-retry" @tap="loadHeatmap">重试</text>
      </view>
      <heat-map
        v-else
        :items="heatmap.items"
        :start-date="heatmap.startDate"
        :end-date="heatmap.endDate"
        :selected="hoverItem ? hoverItem.date : ''"
        @select="onHeatSelect"
      />
    </view>

    <!-- 近30天打卡次数柱状图 -->
    <view class="card panel chart-panel">
      <view class="panel-head">
        <text class="panel-title">{{ rangeOptions[rangeIndex].label }}打卡次数</text>
        <picker mode="selector" :range="rangeOptions" range-key="label" :value="rangeIndex" @change="onRangePick">
          <view class="panel-pill panel-pill--picker">{{ rangeOptions[rangeIndex].label }} <text class="pill-arrow">⌄</text></view>
        </picker>
      </view>
      <text class="panel-sub">记录每一次健康选择</text>
      <view v-if="chartLoading" class="tip">加载中…</view>
      <view v-else-if="chartError" class="error-bar">
        <text class="error-text">打卡记录加载失败</text>
        <text class="error-retry" @tap="loadChart">重试</text>
      </view>
      <template v-else-if="chartDays.length">
        <bar-chart
          :data="chartDays"
          :range="chartRange"
          unit="次"
          :selected="selectedChart ? selectedChart.date : ''"
          @select="onChartSelect"
        />
        <view class="chart-summary">合计打卡 {{ chartTotal }} 次 · 打卡 {{ chartActiveDays }} 天</view>
      </template>
    </view>

    <!-- 当前运动目标 -->
    <view class="card panel goal-panel">
      <view class="panel-head">
        <text class="panel-title">🎯 当前运动目标</text>
        <text class="head-link" @tap="goGoal">管理 · {{ goal ? '查看' : '设置' }}</text>
      </view>
      <view v-if="goal">
        <text class="panel-sub">{{ goalTypeName(goal.goalType) }} · {{ goal.periodStart }} 至 {{ goal.periodEnd }}</text>
        <view class="goal-head">
          <view class="goal-encourage">{{ encourageText }}</view>
          <view class="goal-percent">{{ goal.progressPercent }}<text class="goal-percent__unit">%</text></view>
        </view>
        <view class="progress-track">
          <view
            class="progress-bar"
            :class="{ reached: goal.progressPercent >= 100 }"
            :style="{ width: Math.min(goal.progressPercent, 100) + '%' }"
          ></view>
        </view>
        <view class="goal-stats">
          <view class="goal-stat">
            <text class="goal-stat__value">{{ goal.targetValue }}</text>
            <text class="goal-stat__label">目标（{{ unitOf(goal.goalType) }}）</text>
          </view>
          <view class="goal-stat">
            <text class="goal-stat__value goal-stat__value--green">{{ goal.currentValue }}</text>
            <text class="goal-stat__label">已完成</text>
          </view>
          <view class="goal-stat">
            <text class="goal-stat__value">{{ goal.remainingValue }}</text>
            <text class="goal-stat__label">剩余</text>
          </view>
        </view>
        <view class="goal-foot">
          <text class="block-tip">最近一年累计运动 {{ overview.totalExerciseCount }} 次 · {{ formatDuration(overview.totalDurationMin) }}</text>
          <text class="head-link" @tap="goTrend">完整趋势 ›</text>
        </view>
      </view>
      <empty-guide
        v-else
        title="设定每日运动目标"
        desc="见证每一步改变"
        button-text="立即设置目标"
        @tap="goGoal"
      />
    </view>

    <!-- 更多记录入口：双列 -->
    <view class="entry-row">
      <view class="entry-card" @tap="goAnnual">
        <view class="entry-card__icon">🗓️</view>
        <view class="entry-copy">
          <text class="entry-title">年度回顾</text>
          <text class="entry-sub">回看这一年的坚持</text>
        </view>
        <text class="entry-arrow">›</text>
      </view>
      <view class="entry-card" @tap="goAchievements">
        <view class="entry-card__icon">🏅</view>
        <view class="entry-copy">
          <text class="entry-title">我的成就</text>
          <text class="entry-sub">查看已点亮的勋章</text>
        </view>
        <text class="entry-arrow">›</text>
      </view>
    </view>

    <!-- 悬浮胶囊底部导航 -->
    <tab-bar current="statistics" />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getCheckinHeatmap, getStatisticsOverview } from '@/api/statistics'
import { getCheckinHistory } from '@/api/checkin'
import { ensureLogin } from '@/utils/guard'
import { formatDuration, getAchievementText } from '@/utils/statistics'
import { todayStr } from '@/utils/date'

const GOAL_TYPES = {
  WEEKLY_COUNT: { name: '每周运动次数', unit: '次' },
  MONTHLY_DURATION: { name: '每月运动时长', unit: '分钟' }
}

function goalTypeName(goalType) {
  return GOAL_TYPES[goalType]?.name || goalType || '—'
}
function unitOf(goalType) {
  return GOAL_TYPES[goalType]?.unit || ''
}

/* ===== 概览 ===== */
const overviewLoading = ref(false)
const overviewError = ref('')
const overview = reactive({
  totalCheckinDays: 0,
  weeklyCheckinDays: 0,
  currentStreakDays: 0,
  totalExerciseCount: 0,
  totalDurationMin: 0,
  currentGoal: null
})
const goal = computed(() => overview.currentGoal)
const achievementText = computed(() => getAchievementText(overview.currentStreakDays))

/** 目标鼓励文案：按完成度分档，不编造数据 */
const encourageText = computed(() => {
  const percent = Number(goal.value?.progressPercent) || 0
  if (percent >= 100) return '本期目标已达成，太棒了 🎉'
  if (percent >= 50) return '已经过半，胜利在望'
  if (percent > 0) return '好的开始，稳步推进'
  return '从一次运动开始，记录你的进展'
})

async function loadOverview() {
  overviewLoading.value = true
  overviewError.value = ''
  try {
    const result = await getStatisticsOverview()
    const data = result.data || {}
    overview.totalCheckinDays = data.totalCheckinDays || 0
    overview.weeklyCheckinDays = data.weeklyCheckinDays || 0
    overview.currentStreakDays = data.currentStreakDays || 0
    overview.totalExerciseCount = data.totalExerciseCount || 0
    overview.totalDurationMin = data.totalDurationMin || 0
    overview.currentGoal = data.currentGoal || null
  } catch (error) {
    overviewError.value = error?.message || '统计概览加载失败，请重试'
  } finally {
    overviewLoading.value = false
  }
}

function goGoal() { uni.navigateTo({ url: '/pages/goal/goal' }) }
function goTrend() { uni.navigateTo({ url: '/pages/statistics/trend' }) }
function goAnnual() { uni.navigateTo({ url: '/pages/annual/annual' }) }
function goAchievements() { uni.navigateTo({ url: '/pages/achievements/achievements' }) }

/* ===== 月份切换：控制「本月打卡率」统计月份 ===== */
const maxMonth = todayStr().slice(0, 7)
const statMonth = ref(maxMonth)
const monthCheckinDays = ref(0)
const statMonthLabel = computed(() => {
  const [year, month] = statMonth.value.split('-')
  const now = todayStr()
  if (statMonth.value === now.slice(0, 7)) return `${year}年${Number(month)}月`
  return `${year}年${Number(month)}月`
})
const monthRateLabel = computed(() => (statMonth.value === maxMonth ? '本月打卡率' : '当月打卡率'))
const monthDaysTotal = computed(() => {
  const [year, month] = statMonth.value.split('-').map(Number)
  if (statMonth.value === maxMonth) return Number(todayStr().slice(8, 10)) || 1
  return new Date(year, month, 0).getDate()
})
const monthRate = computed(() => {
  if (!monthDaysTotal.value) return 0
  return Math.min(100, Math.round((monthCheckinDays.value / monthDaysTotal.value) * 100))
})

function shiftMonth(delta) {
  const [year, month] = statMonth.value.split('-').map(Number)
  const date = new Date(year, month - 1 + delta, 1)
  const next = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  if (next > maxMonth) return
  statMonth.value = next
  loadMonthStat()
}
function onMonthPick(event) {
  const value = String(event.detail.value || '').slice(0, 7)
  if (!value || value === statMonth.value) return
  statMonth.value = value
  loadMonthStat()
}

/* ===== 按月拉打卡明细：按 checkinDate 计数（一天多次打卡会累加） ===== */
async function fetchMonthDayCounts(month) {
  const map = new Map()
  let pageNum = 1
  const pageSize = 100
  for (;;) {
    const result = await getCheckinHistory({ month, pageNum, pageSize })
    const rows = result.rows || []
    rows.forEach(row => {
      if (row.checkinDate) map.set(row.checkinDate, (map.get(row.checkinDate) || 0) + 1)
    })
    const total = Number(result.total) || 0
    if (rows.length < pageSize || pageNum * pageSize >= total) break
    pageNum += 1
  }
  return map
}

async function loadMonthStat() {
  const month = statMonth.value
  try {
    const map = await fetchMonthDayCounts(month)
    if (month === statMonth.value) monthCheckinDays.value = map.size
  } catch (error) {
    if (month === statMonth.value) monthCheckinDays.value = 0
  }
}

/* ===== 打卡热力图 ===== */
const heatmapLoading = ref(false)
const heatmapError = ref('')
const heatmap = reactive({ startDate: '', endDate: '', items: [] })
const hoverItem = ref(null)

function onHeatSelect(cell) { hoverItem.value = cell }

async function loadHeatmap() {
  heatmapLoading.value = true
  heatmapError.value = ''
  try {
    const result = await getCheckinHeatmap()
    const data = result.data || {}
    heatmap.startDate = data.startDate || ''
    heatmap.endDate = data.endDate || ''
    heatmap.items = data.items || []
    hoverItem.value = null
  } catch (error) {
    heatmapError.value = error?.message || '打卡热力图加载失败，请重试'
  } finally {
    heatmapLoading.value = false
  }
}

/* 最长连续：用热力图近一年的打卡日期做连续段扫描 */
function shiftDate(dateStr, delta) {
  const [year, month, day] = String(dateStr).split('-').map(Number)
  const d = new Date(year, month - 1, day + delta)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const longestStreak = computed(() => {
  const set = new Set((heatmap.items || []).filter(item => item.checkedIn).map(item => item.date))
  let best = 0
  set.forEach(date => {
    if (set.has(shiftDate(date, -1))) return
    let len = 1
    let cursor = date
    while (set.has(shiftDate(cursor, 1))) {
      cursor = shiftDate(cursor, 1)
      len += 1
    }
    if (len > best) best = len
  })
  return best
})

/* ===== 近 7 / 30 天打卡次数柱状图 ===== */
const rangeOptions = [
  { label: '近30天', days: 30 },
  { label: '近7天', days: 7 }
]
const rangeIndex = ref(0)
const chartRange = computed(() => rangeOptions[rangeIndex.value].days)
const chartLoading = ref(false)
const chartError = ref(false)
const chartDays = ref([])
const selectedChart = ref(null)
let chartSeq = 0

const chartTotal = computed(() => chartDays.value.reduce((sum, item) => sum + item.value, 0))
const chartActiveDays = computed(() => chartDays.value.filter(item => item.value > 0).length)

async function loadChart() {
  const seq = ++chartSeq
  chartLoading.value = true
  chartError.value = false
  try {
    const end = todayStr()
    const start = shiftDate(end, -(chartRange.value - 1))
    const months = Array.from(new Set([start.slice(0, 7), end.slice(0, 7)]))
    const maps = await Promise.all(months.map(fetchMonthDayCounts))
    if (seq !== chartSeq) return
    const merged = new Map()
    maps.forEach(map => map.forEach((count, date) => merged.set(date, count)))
    const list = []
    for (let cursor = start; cursor <= end; cursor = shiftDate(cursor, 1)) {
      list.push({ date: cursor, value: merged.get(cursor) || 0 })
    }
    chartDays.value = list
    selectedChart.value = list[list.length - 1] && list[list.length - 1].value > 0 ? list[list.length - 1] : null
  } catch (error) {
    if (seq !== chartSeq) return
    chartDays.value = []
    chartError.value = true
  } finally {
    if (seq === chartSeq) chartLoading.value = false
  }
}
function onRangePick(event) {
  const index = Number(event.detail.value)
  if (!Number.isInteger(index) || index === rangeIndex.value) return
  rangeIndex.value = index
  selectedChart.value = null
  loadChart()
}
function onChartSelect(item) { selectedChart.value = item }

/* ===== 汇总加载 ===== */
const loading = ref(false)
async function reloadAll() {
  if (loading.value) return
  loading.value = true
  try {
    await Promise.all([loadOverview(), loadHeatmap(), loadMonthStat(), loadChart()])
  } finally {
    loading.value = false
  }
}

onShow(async () => {
  uni.hideTabBar({ animation: false, fail: () => {} })
  const ok = await ensureLogin()
  if (!ok) return
  await reloadAll()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.statistics-page {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
  padding: $space-sm $space-page calc(#{$space-tabbar} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-primary-bg 0%, $color-bg-top 30%, $color-bg-bottom 100%);
}
.page-glow {
  position: absolute;
  top: -220rpx;
  right: -180rpx;
  width: 620rpx;
  height: 620rpx;
  border-radius: $radius-round;
  background: radial-gradient(circle, rgba(92, 179, 137, 0.2) 0%, transparent 68%);
  pointer-events: none;
}
.card {
  position: relative;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}

/* 顶部 */
.header {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: $space-xs;
  padding: 16rpx 0 $space-sm;
}
.header__copy { display: flex; flex-direction: column; gap: 6rpx; min-width: 0; }
.header__title-row { display: flex; align-items: center; gap: 12rpx; }
.header__leaf {
  flex: none;
  width: 56rpx;
  height: 56rpx;
}
.header__title {
  font-size: 48rpx;
  font-weight: 800;
  line-height: 1.2;
  color: $text-1;
  letter-spacing: 2rpx;
}
.header__sub { font-size: $font-sm; color: $text-2; }
.month-switch {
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
.month-switch__arrow {
  width: 44rpx;
  height: 44rpx;
  line-height: 40rpx;
  text-align: center;
  font-size: 36rpx;
  color: $color-primary;
}
.month-switch__arrow.is-disabled { color: $color-btn-disabled; }
.month-switch__label { font-size: $font-sm; font-weight: 600; color: $text-1; }

/* 三格统计卡：效果图版式 —— 三张独立小卡（图标 + 标签 / 大数字 / 说明） */
.trio {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: $space-xs;
  margin-top: $space-xs;
}
.trio-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: $space-sm $space-xs;
  border-radius: $radius-md;
  background: $color-surface;
  box-shadow: $shadow-card;
}
.trio-card__head {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}
.trio-card__icon {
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
.trio-card__label {
  overflow: hidden;
  font-size: $font-xs;
  color: $text-2;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.trio-card__value {
  margin-top: $space-2xs;
  font-size: $font-num-md;
  font-weight: 800;
  line-height: 1.15;
  font-family: 'DIN Alternate', -apple-system, monospace;
}
.trio-card__value--green { color: $color-primary; }
.trio-card__value--accent { color: $color-accent-deep; }
.trio-card__unit { margin-left: 4rpx; font-size: $font-xs; font-weight: 500; color: $text-3; font-family: inherit; }
.trio-card__caption {
  margin-top: $space-3xs;
  overflow: hidden;
  font-size: $font-axis;
  line-height: 1.4;
  color: $text-3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 面板 */
.panel { margin-top: $space-sm; padding: $space-card $space-sm; }
.panel-head { display: flex; align-items: center; justify-content: space-between; gap: $space-xs; margin-bottom: $space-sm; }
.panel-sub {
  display: block;
  margin: -20rpx 0 $space-sm;
  font-size: $font-sm;
  color: $text-3;
}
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
.panel-pill--picker { display: inline-flex; align-items: center; gap: 4rpx; }
.pill-arrow { font-size: $font-xs; color: $color-primary; }
.head-link { flex: none; font-size: $font-sm; color: $color-primary; }

.chart-summary { margin-top: $space-xs; font-size: $font-sm; color: $text-2; }

/* 目标面板：副标周期 + 鼓励文案 + 大百分比 + 三列数据条 */
.goal-head { display: flex; align-items: flex-end; justify-content: space-between; gap: $space-xs; }
.goal-encourage { flex: 1; min-width: 0; padding-bottom: 6rpx; font-size: $font-sm; color: $text-2; }
.goal-percent {
  flex: none;
  font-size: $font-num-sm;
  font-weight: 800;
  line-height: 1.1;
  color: $color-accent-deep;
  font-family: 'DIN Alternate', -apple-system, monospace;
}
.goal-percent__unit { margin-left: 2rpx; font-size: $font-cap; font-weight: 600; font-family: inherit; }
.progress-track { height: 20rpx; overflow: hidden; margin-top: $space-2xs; border-radius: $radius-pill; background: $color-primary-soft; }
.progress-bar { height: 100%; border-radius: $radius-pill; background: linear-gradient(90deg, $color-primary-light, $color-primary); transition: width 0.3s ease; }
.progress-bar.reached { background: $color-primary; }
.goal-stats {
  display: flex;
  margin-top: $space-sm;
  padding: $space-xs 0;
  border-radius: $radius-md;
  background: $color-bg-top;
}
.goal-stat {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3xs;
  min-width: 0;
}
.goal-stat + .goal-stat::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8rpx;
  bottom: 8rpx;
  width: 2rpx;
  background: $divider;
}
.goal-stat__value {
  font-size: $font-num-md;
  font-weight: 800;
  line-height: 1.15;
  color: $text-1;
  font-family: 'DIN Alternate', -apple-system, monospace;
}
.goal-stat__value--green { color: $color-primary; }
.goal-stat__label { font-size: $font-xs; color: $text-3; }
.goal-foot { display: flex; align-items: center; justify-content: space-between; gap: $space-xs; margin-top: $space-xs; }
.block-tip { font-size: $font-xs; line-height: 1.5; color: $text-3; }

/* 错误 / 提示 */
.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  padding: $space-xs $space-sm;
  border-radius: $radius-md;
  background: $color-error-bg;
}
.error-text { flex: 1; font-size: $font-sm; color: $color-error; }
.error-retry { flex: none; padding: $space-2xs $space-xs; border: 2rpx solid $color-error; border-radius: $radius-pill; font-size: $font-xs; color: $color-error; }
.tip { padding: $space-module 0; font-size: $font-sm; text-align: center; color: $text-3; }

/* 更多记录入口 */
.entry-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $space-sm;
  margin-top: $space-sm;
}
.entry-card {
  display: flex;
  align-items: center;
  gap: $space-xs;
  min-width: 0;
  padding: $space-sm;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}
.entry-card__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-md;
  background: $color-primary-bg;
  font-size: 32rpx;
  line-height: 1;
}
.entry-copy { display: flex; flex: 1; flex-direction: column; min-width: 0; gap: 4rpx; }
.entry-title { font-size: $font-body; font-weight: 600; color: $text-1; }
.entry-sub { font-size: $font-xs; color: $text-3; }
.entry-arrow { flex: none; font-size: $font-h2; color: $text-3; }
</style>