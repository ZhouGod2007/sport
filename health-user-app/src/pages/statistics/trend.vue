<template>
  <view class="page">
    <view class="header">
      <text class="header__title">趋势与热力图</text>
      <text class="header__sub">把每一天的变化，摊开来看。</text>
    </view>

    <!-- 完整运动趋势 -->
    <view class="section">
      <view class="section-title">运动趋势</view>
      <view class="panel">
        <view class="panel-head">
          <view class="tab-row">
            <text class="tab" :class="{ 'tab--active': trendDays === 7 }" @tap="switchDays(7)">近 7 天</text>
            <text class="tab" :class="{ 'tab--active': trendDays === 30 }" @tap="switchDays(30)">近 30 天</text>
          </view>
        </view>

        <view v-if="trendLoading" class="tip">加载中…</view>
        <view v-else-if="trendError" class="error-bar">
          <text class="error-text">运动趋势加载失败</text>
          <text class="error-retry" @tap="loadTrend">重试</text>
        </view>
        <template v-else-if="trend.length">
          <bar-chart
            :data="trend"
            :range="trendDays"
            :selected="selectedTrend ? selectedTrend.date : ''"
            @select="onSelectTrend"
          />
          <view class="trend-summary">
            合计 {{ trendTotalCount }} 次 · {{ trendTotalDuration }} 分钟
          </view>
        </template>
        <empty-guide
          v-else
          title="暂无趋势数据"
          desc="完成一次运动后，这里会出现每日趋势"
          button-text="重新加载"
          @tap="loadTrend"
        />
        <view class="block-tip">
          {{ trendRangeText }} · 按运动日期统计，没有记录的日期按 0 显示。
        </view>
      </view>
    </view>

    <!-- 年度打卡热力图 -->
    <view class="section">
      <view class="section-title">最近一年打卡热力图</view>
      <view class="panel">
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
    </view>

    <!-- 功能入口：横向双列 -->
    <view class="section">
      <view class="section-title">更多记录</view>
      <view class="entry-row">
        <view class="entry-card" @tap="goAnnual">
          <view class="entry-card__icon">年</view>
          <view class="entry-copy">
            <text class="entry-title">年度回顾</text>
            <text class="entry-sub">回看这一年的坚持</text>
          </view>
          <text class="entry-arrow">›</text>
        </view>
        <view class="entry-card" @tap="goAchievements">
          <view class="entry-card__icon">成</view>
          <view class="entry-copy">
            <text class="entry-title">我的成就</text>
            <text class="entry-sub">查看已点亮的勋章</text>
          </view>
          <text class="entry-arrow">›</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getCheckinHeatmap, getExerciseTrend } from '@/api/statistics'
import { ensureLogin } from '@/utils/guard'

/* ===== 趋势：复用主页同一接口与请求序号防覆盖策略 ===== */
const trendDays = ref(7)
const trendLoading = ref(false)
const trendError = ref(false)
const trend = ref([])
const selectedTrend = ref(null)
let trendSeq = 0

const trendTotalCount = computed(() => trend.value.reduce((sum, item) => sum + (item.exerciseCount || 0), 0))
const trendTotalDuration = computed(() => trend.value.reduce((sum, item) => sum + (item.totalDurationMin || 0), 0))
const trendRangeText = computed(() => {
  if (!trend.value.length) return '—'
  return `${trend.value[0].date} 至 ${trend.value[trend.value.length - 1].date}`
})

function onSelectTrend(item) {
  selectedTrend.value = item
}

async function loadTrend() {
  const seq = ++trendSeq
  const days = trendDays.value
  trendLoading.value = true
  trendError.value = false
  try {
    const result = await getExerciseTrend(days)
    if (seq !== trendSeq) return
    trend.value = result.data || []
    selectedTrend.value = null
  } catch (error) {
    if (seq !== trendSeq) return
    trend.value = []
    trendError.value = true
  } finally {
    if (seq === trendSeq) trendLoading.value = false
  }
}

function switchDays(days) {
  if (trendLoading.value || trendDays.value === days) return
  trendDays.value = days
  loadTrend()
}

/* ===== 热力图 ===== */
const heatmapLoading = ref(false)
const heatmapError = ref('')
const heatmap = reactive({ startDate: '', endDate: '', items: [] })
const hoverItem = ref(null)

function onHeatSelect(cell) {
  hoverItem.value = cell
}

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

function goAnnual() {
  uni.navigateTo({ url: '/pages/annual/annual' })
}
function goAchievements() {
  uni.navigateTo({ url: '/pages/achievements/achievements' })
}

onShow(async () => {
  const ok = await ensureLogin()
  if (!ok) return
  await Promise.all([loadTrend(), loadHeatmap()])
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.page {
  min-height: 100vh;
  padding: $space-xs 0 calc($space-module + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-bg-top 0%, $color-bg-bottom 40%);
}
.header {
  display: flex;
  flex-direction: column;
  gap: $space-2xs;
  margin: $space-2xs $space-page $space-module;
}
.header__title {
  font-size: $font-title;
  font-weight: 700;
  line-height: 1.2;
  color: $text-1;
}
.header__sub {
  font-size: $font-cap;
  line-height: 1.5;
  color: $text-2;
}
.section {
  margin-bottom: $space-module;
}
.section-title {
  margin: 0 $space-page $space-sm;
  padding-left: $space-xs;
  border-left: 8rpx solid $color-primary;
  font-size: $font-h1;
  font-weight: 600;
  line-height: 1.3;
  color: $text-1;
}
.panel {
  margin: 0 $space-page;
  padding: $space-card;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $space-sm;
}
.tab-row {
  display: flex;
  gap: $space-2xs;
}
.tab {
  padding: $space-xs $space-card;
  border-radius: $radius-pill;
  background: transparent;
  font-size: $font-cap;
  color: $text-2;
}
.tab--active {
  background: $color-primary;
  font-weight: 500;
  color: $color-surface;
}
.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  padding: $space-xs $space-sm;
  border-radius: $radius-md;
  background: $color-error-bg;
}
.error-text {
  flex: 1;
  font-size: $font-cap;
  color: $color-error;
}
.error-retry {
  flex: none;
  padding: $space-2xs $space-xs;
  border: 2rpx solid $color-error;
  border-radius: $radius-pill;
  font-size: $font-sm;
  color: $color-error;
}
.tip {
  padding: $space-module 0;
  font-size: $font-cap;
  text-align: center;
  color: $text-3;
}
.trend-summary {
  margin-top: $space-2xs;
  font-size: $font-sm;
  line-height: 1.45;
  color: $text-2;
}
.block-tip {
  margin-top: $space-xs;
  font-size: $font-xs;
  line-height: 1.6;
  color: $text-3;
}
.entry-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $space-sm;
  margin: 0 $space-page;
}
.entry-card {
  display: flex;
  align-items: center;
  gap: $space-xs;
  min-width: 0;
  padding: $space-card $space-sm;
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
  font-size: $font-body;
  font-weight: 700;
  color: $color-primary;
}
.entry-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  gap: $space-3xs;
}
.entry-title {
  font-size: $font-body;
  font-weight: 600;
  color: $text-1;
}
.entry-sub {
  font-size: $font-xs;
  color: $text-3;
}
.entry-arrow {
  flex: none;
  font-size: $font-h2;
  color: $text-3;
}
</style>
