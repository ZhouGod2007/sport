<template>
  <view class="page">
    <view v-if="errorMessage" class="error-bar">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-retry" @tap="handleQuery">重试</text>
    </view>

    <!-- 顶部双列入口：本周挑战 / 运动目标 -->
    <top-entry-grid
      :challenge="challenge"
      :goal="goal"
      @challenge="goChallenge"
      @goal="goGoal"
    />

    <!-- 筛选 -->
    <filter-panel
      :start-date="startDate"
      :end-date="endDate"
      :end-limit="todayStr()"
      :active-type="queryTypeId"
      :types="filterTypes"
      :active-quick="activeQuick"
      @date="onDateChange"
      @type="selectType"
      @quick="applyQuick"
      @query="handleQuery"
      @reset="resetQuery"
    />

    <view class="section">
      <view class="section-title">运动记录<text class="count-badge">{{ total }} 条</text></view>

      <view v-if="records.length">
        <record-card
          v-for="(row, index) in records"
          :key="row.id"
          :item="row"
          :index="index"
          @detail="openDetail"
          @edit="goEdit"
          @del="handleDelete"
        />
      </view>

      <list-footer
        v-if="!errorMessage"
        :empty="!records.length"
        :ended="finished"
        :loading="loading"
        :filtered="hasQuery"
        @go="goCheckin"
        @clear="resetQuery"
      />
    </view>

    <!-- 详情弹层：原生实现，不依赖 UI 组件库 -->
    <view v-if="detailOpen" class="sheet-mask" @tap="closeDetail">
      <view class="sheet" @tap.stop>
        <view class="sheet__handle"></view>
        <view v-if="detail" class="detail-panel">
          <view class="detail-title">运动记录详情</view>
          <view class="detail-row"><text class="detail-label">运动日期</text><text>{{ detail.exerciseDate }}</text></view>
          <view class="detail-row">
            <text class="detail-label">运动类型</text>
            <text>{{ detail.exerciseTypeName }}<text v-if="detail.exerciseTypeStatus === 'DISABLED'" class="tag-disabled">已停用</text></text>
          </view>
          <view class="detail-row"><text class="detail-label">时长</text><text>{{ detail.durationMin }} 分钟</text></view>
          <view class="detail-row"><text class="detail-label">距离</text><text>{{ detail.distanceKm !== null && detail.distanceKm !== undefined ? `${detail.distanceKm} 公里` : '未填写' }}</text></view>
          <view class="detail-row"><text class="detail-label">备注</text><text>{{ detail.remark || '无' }}</text></view>
          <view class="detail-row"><text class="detail-label">创建时间</text><text>{{ formatDateTime(detail.createdAt) }}</text></view>
          <view class="detail-row"><text class="detail-label">更新时间</text><text>{{ formatDateTime(detail.updatedAt) }}</text></view>
          <view class="detail-close" hover-class="detail-close--hover" :hover-stay-time="80" @tap="closeDetail">关 闭</view>
        </view>
      </view>
    </view>

    <!-- 悬浮胶囊底部导航 -->
    <tab-bar current="record" />
  </view>
</template>

<script setup>
/**
 * 运动记录主页（pages/record/index）。
 * 组件：top-entry-grid / filter-panel / record-card / list-footer。
 * 业务逻辑、接口调用、分页与刷新策略与原 pages/exercise/exercise 完全一致，仅展示层重构。
 */
import { computed, ref } from 'vue'
import { onPullDownRefresh, onReachBottom, onShow } from '@dcloudio/uni-app'
import { deleteExerciseRecord, getExerciseRecord, getExerciseRecords, getExerciseTypes } from '@/api/exercise'
import { getCurrentExerciseChallenge } from '@/api/challenge'
import { getCurrentGoalSilent } from '@/api/goal'
import { formatDateTime, todayStr } from '@/utils/date'
import { ensureLogin } from '@/utils/guard'
import { BRAND_PRIMARY } from '@/utils/sportType'

const PAGE_SIZE = 10

const loading = ref(false)
const errorMessage = ref('')
const records = ref([])
const total = ref(0)
const types = ref([])
const startDate = ref('')
const endDate = ref('')
const queryTypeId = ref('')
const activeQuick = ref('')
const pageNum = ref(1)
const detailOpen = ref(false)
const detail = ref(null)
const challengeData = ref(null)
const goalData = ref(null)
let pendingReload = false
let listSeq = 0

const finished = computed(() => records.value.length >= total.value)
const hasQuery = computed(() => Boolean(queryTypeId.value) || Boolean(startDate.value && endDate.value))

/** 顶部入口：本周挑战进度（对应 WeeklyExerciseChallenge 字段） */
const challenge = computed(() => ({
  done: Number(challengeData.value?.currentDurationMin) || 0,
  target: Number(challengeData.value?.targetDurationMin) || 150,
  unit: '分钟',
  percent: Math.min(Number(challengeData.value?.progressPercent) || 0, 100)
}))

/** 顶部入口：当前目标完成度与剩余天数（对应 GoalView 字段） */
const goal = computed(() => {
  const g = goalData.value
  if (!g) return { hasGoal: false, percent: 0, remainDays: 0, cycle: '本期' }
  return {
    hasGoal: true,
    percent: Math.min(Number(g.progressPercent) || 0, 100),
    remainDays: remainDaysOf(g.periodEnd),
    cycle: '本期'
  }
})

function remainDaysOf(periodEnd) {
  if (!periodEnd) return 0
  const [y, m, d] = String(periodEnd).slice(0, 10).split('-').map(Number)
  if (!y || !m || !d) return 0
  const end = new Date(y, m - 1, d)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.round((end - today) / 86400000))
}

/** 筛选类型：启用类型 + 历史记录里出现过的停用类型，保证停用类型仍可筛选历史数据 */
const filterTypes = computed(() => {
  const map = new Map(types.value.map(type => [type.id, type]))
  records.value.forEach(row => {
    if (row.exerciseTypeStatus === 'DISABLED' && !map.has(row.exerciseTypeId)) {
      map.set(row.exerciseTypeId, { id: row.exerciseTypeId, name: row.exerciseTypeName, status: 'DISABLED' })
    }
  })
  return Array.from(map.values())
})

/** 顶部入口数据：只读接口，失败静默降级，不影响记录列表 */
async function loadEntries() {
  try {
    const result = await getCurrentExerciseChallenge()
    if (result?.data) challengeData.value = result.data
  } catch (error) {
    // 静默降级：入口保持默认值
  }
  try {
    const result = await getCurrentGoalSilent()
    goalData.value = result?.data || null
  } catch (error) {
    goalData.value = null
  }
}

function selectType(id) {
  queryTypeId.value = id
  handleQuery()
}

/** 日期 picker 回填：不自动查询，由「查询」按钮确认 */
function onDateChange(payload) {
  if (payload.field === 'startDate') startDate.value = payload.value
  else endDate.value = payload.value
  if (payload.source === 'picker') activeQuick.value = ''
}

/** 快捷时间筛选：一键设置起止日期并查询 */
function applyQuick(key) {
  const now = new Date()
  const pad = n => String(n).padStart(2, '0')
  const dateOf = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  const shift = days => new Date(now.getFullYear(), now.getMonth(), now.getDate() - days)
  const end = dateOf(now)
  let start = end
  if (key === 'week') start = dateOf(shift(6))
  else if (key === '30days') start = dateOf(shift(29))
  else if (key === 'month') start = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`
  startDate.value = start
  endDate.value = end
  activeQuick.value = key
  handleQuery()
}

function buildParams() {
  const params = { pageNum: pageNum.value, pageSize: PAGE_SIZE }
  if (startDate.value && endDate.value) {
    params.startDate = startDate.value
    params.endDate = endDate.value
  }
  if (queryTypeId.value) {
    params.exerciseTypeId = queryTypeId.value
  }
  return params
}

async function getList(append = false) {
  const seq = ++listSeq
  const requestedPage = pageNum.value
  const params = buildParams()
  loading.value = true
  errorMessage.value = ''
  try {
    const result = await getExerciseRecords(params)
    if (seq !== listSeq) return
    const rows = result.rows || []
    records.value = append ? records.value.concat(rows) : rows
    total.value = result.total || 0
  } catch (error) {
    if (seq !== listSeq) return
    if (append && pageNum.value === requestedPage) {
      pageNum.value = Math.max(1, requestedPage - 1)
    } else if (!append) {
      records.value = []
      total.value = 0
    }
    errorMessage.value = error?.message || '运动记录加载失败，请点击重试'
  } finally {
    if (seq === listSeq) {
      loading.value = false
    }
  }
}

async function loadTypes() {
  try {
    const result = await getExerciseTypes()
    types.value = result.data || []
  } catch (error) {
    types.value = []
  }
}

function handleQuery() {
  if (startDate.value && endDate.value && startDate.value > endDate.value) {
    uni.showToast({ title: '开始日期不能晚于结束日期', icon: 'none' })
    return
  }
  if ((startDate.value && !endDate.value) || (!startDate.value && endDate.value)) {
    uni.showToast({ title: '请同时选择开始和结束日期', icon: 'none' })
    return
  }
  pageNum.value = 1
  getList()
}

function resetQuery() {
  startDate.value = ''
  endDate.value = ''
  queryTypeId.value = ''
  activeQuick.value = ''
  pageNum.value = 1
  getList()
}

function goGoal() {
  uni.navigateTo({ url: '/pages/goal/goal' })
}

function goChallenge() {
  uni.navigateTo({ url: '/pages/challenge/challenge' })
}

function goCheckin() {
  uni.switchTab({ url: '/pages/checkin/index' })
}

function goEdit(row) {
  pendingReload = true
  uni.navigateTo({ url: `/pages/exercise/form?id=${row.id}` })
}

async function openDetail(row) {
  try {
    const result = await getExerciseRecord(row.id)
    detail.value = result.data
    detailOpen.value = true
  } catch (error) {
    detail.value = null
  }
}

function closeDetail() {
  detailOpen.value = false
  detail.value = null
}

function handleDelete(row) {
  uni.showModal({
    title: '删除确认',
    content: `确定删除 ${row.exerciseDate} 的「${row.exerciseTypeName}」记录吗？删除后不可恢复。`,
    confirmText: '删除',
    confirmColor: BRAND_PRIMARY,
    success: async res => {
      if (!res.confirm) return
      try {
        await deleteExerciseRecord(row.id)
        uni.showToast({ title: '删除成功', icon: 'success' })
        pageNum.value = 1
        await getList()
      } catch (error) {
        // 失败提示由请求层给出
      }
    }
  })
}

let firstShow = true

onShow(async () => {
  uni.hideTabBar({ animation: false, fail: () => {} })
  if (!(await ensureLogin())) return
  loadEntries()
  if (!types.value.length) {
    await loadTypes()
  }
  if (firstShow || pendingReload) {
    firstShow = false
    pendingReload = false
    pageNum.value = 1
    getList()
  }
})

onReachBottom(() => {
  if (loading.value || finished.value) return
  pageNum.value += 1
  getList(true)
})

onPullDownRefresh(async () => {
  if (loading.value) {
    uni.stopPullDownRefresh()
    return
  }
  pageNum.value = 1
  await getList()
  uni.stopPullDownRefresh()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.page {
  min-height: 100vh;
  padding: $space-xs 0 calc(#{$space-tabbar} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-bg-top 0%, $color-bg-bottom 40%);
}

.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin: 0 $space-page $space-module;
  padding: $space-xs $space-sm;
  border-radius: $radius-md;
  background: $color-error-bg;
}
.error-text { flex: 1; font-size: $font-cap; color: $danger-text; }
.error-retry {
  flex: none;
  padding: $space-2xs $space-xs;
  border: 2rpx solid $danger;
  border-radius: $radius-pill;
  font-size: $font-sm;
  color: $danger-text;
}

.section { margin-bottom: $space-module; }
.section-title {
  display: flex;
  align-items: baseline;
  font-size: $font-h1;
  font-weight: 600;
  color: $text-1;
  padding-left: $space-xs;
  border-left: 8rpx solid $color-primary;
  line-height: 1.3;
  margin: 0 $space-page $space-sm;
}
.count-badge { margin-left: $space-xs; font-size: $font-cap; font-weight: 400; color: $text-3; }

/* 详情弹层：原生遮罩 + 底部面板 */
.sheet-mask {
  position: fixed;
  inset: 0;
  z-index: 99;
  display: flex;
  align-items: flex-end;
  background: $color-mask;
}
.sheet {
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  border-radius: $radius-lg $radius-lg 0 0;
  background: $color-surface;
  box-shadow: $shadow-popover;
  animation: sheetUp 0.24s ease;
}
.sheet__handle {
  width: 72rpx;
  height: 8rpx;
  margin: $space-xs auto 0;
  border-radius: $radius-pill;
  background: $divider;
}
@keyframes sheetUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

.detail-panel {
  padding: $space-sm $space-card calc(#{$space-card} + env(safe-area-inset-bottom));
}
.detail-title { font-size: $font-h2; font-weight: 700; margin-bottom: $space-sm; color: $text-1; }
.detail-row {
  display: flex;
  justify-content: space-between;
  gap: $space-xs;
  padding: $space-xs 0;
  border-bottom: 2rpx solid $divider;
  font-size: $font-tag;
}
.detail-label { flex: none; color: $text-2; flex-shrink: 0; }
.detail-row > text:last-child { min-width: 0; text-align: right; word-break: break-word; }
.tag-disabled {
  margin-left: $space-2xs;
  padding: $space-3xs $space-2xs;
  border-radius: $radius-2xs;
  background: $color-disabled-bg;
  font-size: $font-xs;
  color: $text-disabled;
}
.detail-close {
  margin-top: $space-card;
  padding: $space-xs 0;
  border-radius: $radius-md;
  background: $color-primary;
  box-shadow: $shadow-btn;
  text-align: center;
  font-size: $font-body;
  font-weight: 500;
  color: $color-surface;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.detail-close--hover { transform: scale(0.98); opacity: 0.9; }
</style>
