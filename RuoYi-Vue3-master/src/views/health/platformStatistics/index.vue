<template>
  <div class="app-container">
    <el-alert
      v-if="errorMessage"
      type="error"
      :title="errorMessage"
      show-icon
      :closable="false"
      class="mb16"
    >
      <template #default>
        <el-button size="small" type="primary" plain :loading="loading" @click="reloadAll">重试</el-button>
      </template>
    </el-alert>

    <!-- 核心数据卡片 -->
    <el-row :gutter="16" v-loading="loading">
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card">
          <span class="stat-label">普通用户总数</span>
          <span class="stat-value">{{ overview.totalUsers }}<em>人</em></span>
          <span class="stat-tip">绑定健康普通用户角色，不含管理员</span>
        </div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card">
          <span class="stat-label">累计打卡次数</span>
          <span class="stat-value">{{ overview.totalCheckins }}<em>次</em></span>
          <span class="stat-tip">全部历史打卡记录</span>
        </div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card">
          <span class="stat-label">累计运动记录数</span>
          <span class="stat-value">{{ overview.totalExerciseRecords }}<em>条</em></span>
          <span class="stat-tip">全部历史运动记录</span>
        </div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card">
          <span class="stat-label">今日打卡人数</span>
          <span class="stat-value">{{ overview.todayCheckinUsers }}<em>人</em></span>
          <span class="stat-tip">当天打卡用户去重计数</span>
        </div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card"><span class="stat-label">近 {{ days }} 天活跃用户</span><span class="stat-value">{{ overview.activeUsers }}<em>人</em></span><span class="stat-tip">至少有 1 次打卡或运动记录</span></div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card"><span class="stat-label">近 {{ days }} 天打卡人数</span><span class="stat-value">{{ overview.periodCheckinUsers }}<em>人</em></span><span class="stat-tip">按用户去重统计</span></div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card"><span class="stat-label">近 {{ days }} 天打卡次数</span><span class="stat-value">{{ overview.periodCheckins }}<em>次</em></span><span class="stat-tip">自然日打卡记录数</span></div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card"><span class="stat-label">近 {{ days }} 天打卡率</span><span class="stat-value">{{ overview.checkinRatePct }}<em>%</em></span><span class="stat-tip">周期内打卡用户数 ÷ 普通用户总数</span></div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card"><span class="stat-label">近 {{ days }} 天运动记录</span><span class="stat-value">{{ overview.periodExerciseRecords }}<em>条</em></span><span class="stat-tip">按运动发生日期统计</span></div>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <div class="stat-card"><span class="stat-label">人均运动时长</span><span class="stat-value">{{ overview.avgDurationPerActiveUser }}<em>分钟</em></span><span class="stat-tip">周期运动总时长 ÷ 活跃用户数</span></div>
      </el-col>
    </el-row>

    <!-- 近 7 天趋势 -->
    <el-card shadow="never" class="trend-card">
      <template #header>
        <div class="card-head">
          <div class="card-title"><span>近 {{ days }} 天平台趋势</span><el-radio-group v-model="days" size="small" @change="reloadAll"><el-radio-button :value="7">近 7 天</el-radio-button><el-radio-button :value="30">近 30 天</el-radio-button></el-radio-group></div>
          <el-button :icon="Refresh" size="small" :loading="trendLoading" @click="reloadAll">刷新数据</el-button>
        </div>
      </template>

      <div v-loading="trendLoading">
        <div ref="chartRef" class="trend-chart"></div>
        <p class="trend-tip">
          统计范围 {{ trendRangeText }}（含今天，Asia/Shanghai）；打卡人数按用户去重，运动次数按记录数，时长单位为分钟；无记录日期补 0。活跃用户指周期内至少有一条打卡或运动记录的健康普通用户；打卡率按周期内打卡用户数除以当前健康普通用户总数计算。
        </p>
      </div>
    </el-card>
  </div>
</template>

<script setup name="PlatformStatistics">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { getPlatformOverview, getPlatformTrend } from '@/api/health/platformStatistics'

echarts.use([BarChart, LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

const loading = ref(false)
const trendLoading = ref(false)
const errorMessage = ref('')
const overview = reactive({
  totalUsers: 0,
  totalCheckins: 0,
  totalExerciseRecords: 0,
  todayCheckinUsers: 0,
  activeUsers: 0,
  periodCheckins: 0,
  periodCheckinUsers: 0,
  periodExerciseRecords: 0,
  periodDurationMin: 0,
  checkinRatePct: 0,
  avgDurationPerActiveUser: 0
})
const days = ref(7)

const trend = ref([])
const chartRef = ref(null)
let chart = null
let resizeObserver = null
let trendSeq = 0
let overviewSeq = 0

const trendRangeText = computed(() => {
  if (!trend.value.length) {
    return '—'
  }
  return `${trend.value[0].date} 至 ${trend.value[trend.value.length - 1].date}`
})

function buildOption() {
  const dates = trend.value.map(item => item.date.slice(5))
  const checkinUsers = trend.value.map(item => item.checkinUserCount)
  const exerciseCounts = trend.value.map(item => item.exerciseCount)
  const durations = trend.value.map(item => item.totalDurationMin)
  return {
    tooltip: {
      trigger: 'axis',
      formatter: params => {
        const index = params[0].dataIndex
        const item = trend.value[index]
        return `${item.date}<br/>打卡人数：${item.checkinUserCount} 人<br/>运动次数：${item.exerciseCount} 次<br/>运动时长：${item.totalDurationMin} 分钟`
      }
    },
    legend: {
      data: ['打卡人数（人）', '运动次数（次）', '运动时长（分钟）'],
      top: 0
    },
    grid: { left: 48, right: 56, top: 40, bottom: 34 },
    xAxis: {
      type: 'category',
      data: dates
    },
    yAxis: [
      { type: 'value', name: '人数 / 次数', minInterval: 1 },
      { type: 'value', name: '分钟', minInterval: 1 }
    ],
    series: [
      {
        name: '打卡人数（人）',
        type: 'bar',
        yAxisIndex: 0,
        data: checkinUsers,
        barMaxWidth: 22,
        itemStyle: { color: '#409eff', borderRadius: [4, 4, 0, 0] }
      },
      {
        name: '运动次数（次）',
        type: 'bar',
        yAxisIndex: 0,
        data: exerciseCounts,
        barMaxWidth: 22,
        itemStyle: { color: '#67c23a', borderRadius: [4, 4, 0, 0] }
      },
      {
        name: '运动时长（分钟）',
        type: 'line',
        yAxisIndex: 1,
        data: durations,
        symbolSize: 6,
        lineStyle: { width: 2, color: '#e6a23c' },
        itemStyle: { color: '#e6a23c' }
      }
    ]
  }
}

function renderChart() {
  if (!chartRef.value) {
    return
  }
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  chart.setOption(buildOption(), true)
}

function handleResize() {
  chart?.resize()
}

async function loadOverview() {
  const seq = ++overviewSeq
  const result = await getPlatformOverview(days.value)
  if (seq !== overviewSeq) {
    return
  }
  const data = result.data || {}
  overview.totalUsers = data.totalUsers || 0
  overview.totalCheckins = data.totalCheckins || 0
  overview.totalExerciseRecords = data.totalExerciseRecords || 0
  overview.todayCheckinUsers = data.todayCheckinUsers || 0
  overview.activeUsers = data.activeUsers || 0
  overview.periodCheckins = data.periodCheckins || 0
  overview.periodCheckinUsers = data.periodCheckinUsers || 0
  overview.checkinRatePct = data.checkinRatePct || 0
  overview.periodExerciseRecords = data.periodExerciseRecords || 0
  overview.avgDurationPerActiveUser = data.avgDurationPerActiveUser || 0
}

/** 用请求序号丢弃旧响应，避免旧请求覆盖新结果 */
async function loadTrend() {
  const seq = ++trendSeq
  trendLoading.value = true
  try {
    const result = await getPlatformTrend(days.value)
    if (seq !== trendSeq) {
      return
    }
    trend.value = result.data || []
    renderChart()
  } catch (error) {
    if (seq !== trendSeq) {
      return
    }
    trend.value = []
    renderChart()
  } finally {
    if (seq === trendSeq) {
      trendLoading.value = false
    }
  }
}

async function reloadAll() {
  loading.value = true
  errorMessage.value = ''
  const results = await Promise.allSettled([loadOverview()])
  if (results.some(item => item.status === 'rejected')) {
    errorMessage.value = '平台统计加载失败，请点击重试'
    ElMessage.error('平台统计加载失败')
  }
  loading.value = false
  await loadTrend()
}

onMounted(async () => {
  window.addEventListener('resize', handleResize)
  if (typeof ResizeObserver !== 'undefined' && chartRef.value) {
    resizeObserver = new ResizeObserver(() => handleResize())
    resizeObserver.observe(chartRef.value)
  }
  await reloadAll()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  resizeObserver?.disconnect()
  resizeObserver = null
  if (chart) {
    chart.dispose()
    chart = null
  }
})
</script>

<style scoped>
.mb16 {
  margin-bottom: 16px;
}
.stat-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 18px;
  margin-bottom: 16px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid #ebeef5;
}
.stat-label {
  font-size: 13px;
  color: #909399;
}
.stat-value {
  font-size: 26px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}
.stat-value em {
  margin-left: 4px;
  font-size: 13px;
  font-style: normal;
  font-weight: 400;
  color: #909399;
}
.stat-tip {
  font-size: 12px;
  color: #a8abb2;
}
.trend-card {
  margin-bottom: 16px;
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-title { display: flex; align-items: center; gap: 16px; }
.trend-chart {
  width: 100%;
  height: 360px;
}
.trend-tip {
  margin: 8px 0 0;
  font-size: 12px;
  color: #909399;
}
</style>
