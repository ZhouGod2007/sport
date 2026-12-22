<template>
  <view class="history-page">
    <!-- 视图切换 -->
    <view class="mode-switch">
      <view class="mode-item" :class="{ active: viewMode === 'calendar' }" @click="switchMode('calendar')">月历视图</view>
      <view class="mode-item" :class="{ active: viewMode === 'list' }" @click="switchMode('list')">列表视图</view>
    </view>

    <!-- 月历视图 -->
    <template v-if="viewMode === 'calendar'">
      <view v-if="calendarError" class="error-bar">
        <text class="error-text">{{ calendarError }}</text>
        <text class="error-retry" @click="loadCalendar">重试</text>
      </view>

      <view class="card">
        <view class="calendar-head">
          <text class="calendar-arrow" @click="shiftMonth(-1)">‹</text>
          <text class="calendar-title">{{ calendarTitle }}</text>
          <text class="calendar-arrow" @click="shiftMonth(1)">›</text>
          <text class="calendar-back" @click="backToCurrentMonth">回到本月</text>
        </view>

        <view class="calendar-grid">
          <view v-for="name in weekNames" :key="name" class="calendar-week">{{ name }}</view>
          <view
            v-for="(cell, index) in calendarCells"
            :key="index"
            class="calendar-cell"
            :class="{
              'is-blank': !cell.day,
              'is-checked': cell.records.length,
              'is-today': cell.isToday,
              'is-selected': cell.dateStr && cell.dateStr === selectedDate,
              'is-future': cell.isFuture
            }"
            @click="cell.records.length && selectDay(cell)"
          >
            <template v-if="cell.day">
              <text class="cell-day">{{ cell.day }}</text>
              <view v-if="cell.records.length" class="cell-dot" />
            </template>
          </view>
        </view>

        <view class="calendar-stats">
          <text>本月打卡 {{ calendarCount }} 天</text>
        </view>
      </view>

      <view v-if="selectedCell" class="card day-detail">
        <view class="detail-date">✓ {{ selectedCell.dateStr }} 已打卡 {{ selectedCell.records.length }} 次</view>
        <view
          v-for="(record, recordIndex) in selectedCell.records"
          :key="record.id || recordIndex"
          class="day-record"
        >
          <view class="detail-row record-heading">第 {{ recordIndex + 1 }} 次打卡</view>
          <view class="detail-row">实际打卡时间：{{ formatDateTime(record.createdAt) }}</view>
          <view class="detail-row" v-if="record.mood">心绪：{{ record.mood }}</view>
          <view class="detail-row">感悟：{{ record.reflection || record.remark || '无' }}</view>
        </view>
      </view>
      <view v-else-if="!calendarLoading && !calendarError && calendarCount === 0" class="empty-state">
        <view>{{ calendarTitle }}还没有打卡记录</view>
        <view class="empty-action">
          <wd-button size="small" type="primary" @click="goToday">去今日打卡</wd-button>
        </view>
      </view>
      <view v-else-if="!selectedCell" class="stage-hint">点击绿色日期可查看当天的打卡详情</view>
    </template>

    <!-- 列表视图 -->
    <template v-else>
      <view v-if="listError" class="error-bar">
        <text class="error-text">{{ listError }}</text>
        <text class="error-retry" @click="handleQuery">重试</text>
      </view>

      <view class="card filter-card">
        <view class="filter-row">
          <view class="query-mode">
            <view class="mode-chip" :class="{ active: queryMode === 'month' }" @click="setQueryMode('month')">按月份</view>
            <view class="mode-chip" :class="{ active: queryMode === 'range' }" @click="setQueryMode('range')">按日期范围</view>
          </view>
        </view>
        <view v-if="queryMode === 'month'" class="filter-row">
          <picker mode="date" fields="month" :value="month || currentMonth" @change="event => (month = event.detail.value)">
            <view class="filter-date">{{ month || '选择月份' }}</view>
          </picker>
        </view>
        <view v-else class="filter-row">
          <picker mode="date" :value="startDate" @change="event => (startDate = event.detail.value)">
            <view class="filter-date" :class="{ placeholder: !startDate }">{{ startDate || '开始日期' }}</view>
          </picker>
          <text class="filter-sep">至</text>
          <picker mode="date" :value="endDate" @change="event => (endDate = event.detail.value)">
            <view class="filter-date" :class="{ placeholder: !endDate }">{{ endDate || '结束日期' }}</view>
          </picker>
        </view>
        <view class="filter-actions">
          <wd-button size="small" type="primary" @click="handleQuery">查询</wd-button>
          <wd-button size="small" plain @click="resetQuery">重置</wd-button>
        </view>
      </view>

      <view v-if="records.length">
        <view v-for="row in records" :key="row.id" class="card record-card">
          <view class="rc-date">
            <view class="rc-day">{{ dayOf(row.checkinDate) }}</view>
            <view class="rc-month">{{ monthOf(row.checkinDate) }}</view>
          </view>
          <view class="rc-body">
            <view v-if="row.mood" class="rc-mood">{{ row.mood }}</view>
            <view class="rc-remark" :class="{ 'is-empty': !(row.reflection || row.remark) }">
              {{ row.reflection || row.remark || '无感悟' }}
            </view>
            <view class="rc-time">{{ formatDateTime(row.createdAt) }}</view>
          </view>
        </view>
        <view class="load-more">{{ listFinished ? '没有更多了' : '上拉加载更多' }}</view>
      </view>
      <view v-else-if="!loading && !listError" class="empty-state">
        <view>暂无符合条件的打卡记录</view>
        <view class="empty-action">
          <wd-button size="small" type="primary" @click="goToday">去今日打卡</wd-button>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { getCheckinHistory } from '@/api/checkin'
import { formatDateTime } from '@/utils/date'
import { ensureLogin } from '@/utils/guard'

const weekNames = ['一', '二', '三', '四', '五', '六', '日']
const PAGE_SIZE = 10
const CALENDAR_PAGE_SIZE = 100

const viewMode = ref('calendar')

/* ===== 列表视图 ===== */
const loading = ref(false)
const listError = ref('')
const records = ref([])
const total = ref(0)
const queryMode = ref('month')
const month = ref('')
const startDate = ref('')
const endDate = ref('')
const pageNum = ref(1)
let listLoaded = false
let listSeq = 0

const now = new Date()
const currentMonth = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
const listFinished = computed(() => records.value.length >= total.value)

function pad(value) {
  return String(value).padStart(2, '0')
}

async function getList(append = false) {
  if (queryMode.value === 'range' && startDate.value && endDate.value && startDate.value > endDate.value) {
    uni.showToast({ title: '开始日期不能晚于结束日期', icon: 'none' })
    return
  }
  const seq = ++listSeq
  const requestedPage = pageNum.value
  const params = { pageNum: requestedPage, pageSize: PAGE_SIZE }
  if (queryMode.value === 'month' && month.value) {
    params.month = month.value
  } else if (queryMode.value === 'range' && startDate.value && endDate.value) {
    params.startDate = startDate.value
    params.endDate = endDate.value
  }
  loading.value = true
  listError.value = ''
  try {
    const result = await getCheckinHistory(params)
    if (seq !== listSeq) return
    const rows = result.rows || []
    records.value = append ? records.value.concat(rows) : rows
    total.value = result.total || 0
    listLoaded = true
  } catch (error) {
    if (seq !== listSeq) return
    if (append && pageNum.value === requestedPage) {
      pageNum.value = Math.max(1, requestedPage - 1)
    }
    listError.value = error?.message || '打卡记录加载失败，请点击重试'
  } finally {
    if (seq === listSeq) {
      loading.value = false
    }
  }
}

function setQueryMode(mode) {
  queryMode.value = mode
  handleQuery()
}

function handleQuery() {
  pageNum.value = 1
  getList()
}

function resetQuery() {
  queryMode.value = 'month'
  month.value = ''
  startDate.value = ''
  endDate.value = ''
  pageNum.value = 1
  getList()
}

function dayOf(dateStr) {
  return dateStr ? Number(dateStr.split('-')[2]) : ''
}

function monthOf(dateStr) {
  return dateStr ? `${Number(dateStr.split('-')[1])}月` : ''
}

/* ===== 月历视图（复用月份查询接口） ===== */
const calendarYear = ref(now.getFullYear())
const calendarMonth = ref(now.getMonth() + 1)
const calendarLoading = ref(false)
const calendarError = ref('')
const calendarRecords = ref([])
const selectedDate = ref('')
let calendarLoaded = false
let calendarSeq = 0

const calendarTitle = computed(() => `${calendarYear.value}年${calendarMonth.value}月`)

const recordMap = computed(() => {
  const map = new Map()
  calendarRecords.value.forEach(row => {
    const rows = map.get(row.checkinDate) || []
    rows.push(row)
    map.set(row.checkinDate, rows)
  })
  return map
})

const calendarCount = computed(() => recordMap.value.size)

const calendarCells = computed(() => {
  const year = calendarYear.value
  const monthValue = calendarMonth.value
  const firstDay = new Date(year, monthValue - 1, 1)
  const daysInMonth = new Date(year, monthValue, 0).getDate()
  const leading = (firstDay.getDay() + 6) % 7
  const todayValue = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const cells = []
  // 前置空白格必须补齐 records 等字段：模板里对每个格子都读 cell.records.length，
  // 缺字段会抛 TypeError，导致整个 calendar-grid（含星期表头）渲染失败、整块空白。
  for (let i = 0; i < leading; i += 1) {
    cells.push({ day: 0, dateStr: '', records: [], isToday: false, isFuture: false })
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateStr = `${year}-${pad(monthValue)}-${pad(day)}`
    cells.push({
      day,
      dateStr,
      records: recordMap.value.get(dateStr) || [],
      isToday: dateStr === todayValue,
      isFuture: dateStr > todayValue
    })
  }
  return cells
})

const selectedCell = computed(() =>
  calendarCells.value.find(cell => cell.dateStr && cell.dateStr === selectedDate.value && cell.records.length) || null
)

async function loadCalendar() {
  const seq = ++calendarSeq
  calendarLoading.value = true
  calendarError.value = ''
  calendarRecords.value = []
  selectedDate.value = ''
  try {
    const month = `${calendarYear.value}-${pad(calendarMonth.value)}`
    const rows = []
    let pageNum = 1
    let total = 0
    let lastPageSize = 0
    do {
      const result = await getCheckinHistory({ month, pageNum, pageSize: CALENDAR_PAGE_SIZE })
      if (seq !== calendarSeq) return
      const pageRows = result.rows || []
      rows.push(...pageRows)
      total = Number(result.total) || rows.length
      lastPageSize = pageRows.length
      pageNum += 1
    } while (rows.length < total && lastPageSize === CALENDAR_PAGE_SIZE)
    calendarRecords.value = rows
    calendarLoaded = true
  } catch (error) {
    if (seq !== calendarSeq) return
    calendarError.value = error?.message || '月历加载失败，请点击重试'
  } finally {
    if (seq === calendarSeq) {
      calendarLoading.value = false
    }
  }
}

function shiftMonth(delta) {
  let year = calendarYear.value
  let monthValue = calendarMonth.value + delta
  if (monthValue < 1) { monthValue = 12; year -= 1 }
  if (monthValue > 12) { monthValue = 1; year += 1 }
  calendarYear.value = year
  calendarMonth.value = monthValue
  loadCalendar()
}

function backToCurrentMonth() {
  calendarYear.value = now.getFullYear()
  calendarMonth.value = now.getMonth() + 1
  loadCalendar()
}

function selectDay(cell) {
  selectedDate.value = selectedDate.value === cell.dateStr ? '' : cell.dateStr
}

function switchMode(mode) {
  viewMode.value = mode
  if (mode === 'list' && !listLoaded) getList()
  if (mode === 'calendar' && !calendarLoaded) loadCalendar()
}

function goToday() {
  uni.switchTab({ url: '/pages/checkin/index' })
}

let firstShow = true

onShow(async () => {
  if (!(await ensureLogin())) return
  if (firstShow) {
    firstShow = false
    loadCalendar()
  }
})

onReachBottom(() => {
  if (viewMode.value !== 'list' || loading.value || listFinished.value) return
  pageNum.value += 1
  getList(true)
})
</script>

<style scoped lang="scss">
.history-page {
  padding-bottom: 40rpx;
}

.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin: 24rpx;
  padding: 20rpx 24rpx;
  border-radius: 16rpx;
  background: #fef0f0;
}
.error-text {
  flex: 1;
  font-size: 26rpx;
  color: #f56c6c;
}
.error-retry {
  flex: none;
  padding: 8rpx 24rpx;
  border: 1rpx solid #f56c6c;
  border-radius: 999rpx;
  font-size: 24rpx;
  color: #f56c6c;
}

.mode-switch {
  display: flex;
  margin: 24rpx;
  background: #e9edf2;
  border-radius: 16rpx;
  padding: 6rpx;
}

.mode-item {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  border-radius: 12rpx;
  font-size: 26rpx;
  color: #4a5568;

  &.active {
    background: #ffffff;
    color: #0b8f5c;
    font-weight: 600;
  }
}

.calendar-head {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 24rpx;
}

.calendar-arrow {
  font-size: 44rpx;
  color: #17b978;
  padding: 0 16rpx;
  line-height: 1;
}

.calendar-title {
  font-size: 30rpx;
  font-weight: 600;
}

.calendar-back {
  margin-left: auto;
  font-size: 24rpx;
  color: #17b978;
}

.calendar-grid {
  display: flex;
  flex-wrap: wrap;
}

.calendar-week {
  width: 14.28%;
  text-align: center;
  font-size: 22rpx;
  color: #a5aebc;
  padding: 12rpx 0;
}

.calendar-cell {
  width: 14.28%;
  height: 88rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  font-size: 26rpx;
  border-radius: 12rpx;

  &.is-future {
    color: #c6cdd8;
  }

  &.is-today {
    border: 2rpx solid #17b978;
  }

  &.is-checked {
    background: #e8f8f0;
    color: #0b8f5c;
    font-weight: 600;
  }

  &.is-selected {
    background: #17b978;
    color: #ffffff;
  }
}

.cell-dot {
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background: #17b978;
  margin-top: 4rpx;
}

.is-selected .cell-dot {
  background: #ffffff;
}

.calendar-stats {
  margin-top: 20rpx;
  font-size: 24rpx;
  color: #8a94a6;
  text-align: center;
}

.day-detail .detail-date {
  color: #0b8f5c;
  font-weight: 600;
  font-size: 28rpx;
  margin-bottom: 16rpx;
}

.day-detail .detail-row {
  font-size: 26rpx;
  color: #4a5568;
  padding: 8rpx 0;
}

.day-record + .day-record {
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #e5e9f0;
}

.day-detail .record-heading {
  color: #0b8f5c;
  font-weight: 600;
}

.stage-hint {
  text-align: center;
  color: #a5aebc;
  font-size: 24rpx;
  margin-top: 24rpx;
}

.filter-card {
  padding: 24rpx 28rpx;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.query-mode {
  display: flex;
  gap: 12rpx;
}

.mode-chip {
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  background: #f4f6f9;
  font-size: 24rpx;
  color: #4a5568;

  &.active {
    background: #e8f8f0;
    color: #0b8f5c;
    font-weight: 600;
  }
}

.filter-date {
  background: #f4f6f9;
  border-radius: 12rpx;
  padding: 14rpx 24rpx;
  font-size: 26rpx;

  &.placeholder {
    color: #a5aebc;
  }
}

.filter-sep {
  color: #8a94a6;
  font-size: 24rpx;
}

.filter-actions {
  display: flex;
  gap: 16rpx;
}

.record-card {
  display: flex;
  gap: 24rpx;
  margin: 20rpx 24rpx;
  align-items: center;
}

.rc-date {
  width: 100rpx;
  text-align: center;
  background: #e8f8f0;
  border-radius: 16rpx;
  padding: 16rpx 0;
  flex-shrink: 0;
}

.rc-day {
  font-size: 40rpx;
  font-weight: 700;
  color: #0b8f5c;
}

.rc-month {
  font-size: 22rpx;
  color: #8a94a6;
}

.rc-body {
  flex: 1;
  min-width: 0;
}

.rc-mood {
  display: inline-block;
  margin-bottom: 8rpx;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: #e8f8f0;
  color: #0b8f5c;
  font-size: 20rpx;
}

.rc-remark {
  font-size: 26rpx;
  word-break: break-all;

  &.is-empty {
    color: #a5aebc;
  }
}

.rc-time {
  font-size: 22rpx;
  color: #a5aebc;
  margin-top: 8rpx;
}

.empty-action {
  margin-top: 24rpx;
}
</style>
