<template>
  <view class="history-page">
    <view class="page-glow"></view>

    <!-- 顶部：标题 + 日历图标 -->
    <view class="header">
      <view class="header__copy">
        <text class="header__title">历史打卡</text>
        <text class="header__sub">每一次坚持，都算数</text>
      </view>
      <view class="header__icon">
        <view class="cal-icon"><view class="cal-icon__bar"></view></view>
      </view>
    </view>

    <!-- 月历视图 -->
    <template v-if="viewMode === 'calendar'">
      <view v-if="calendarError" class="error-bar">
        <text class="error-text">{{ calendarError }}</text>
        <text class="error-retry" @click="loadCalendar">重试</text>
      </view>

      <!-- 月份切换 -->
      <view class="month-bar">
        <text class="month-bar__arrow" hover-class="month-bar__arrow--hover" :hover-stay-time="80" @click="shiftMonth(-1)">‹</text>
        <text class="month-bar__title">{{ calendarTitle }}</text>
        <text class="month-bar__arrow" hover-class="month-bar__arrow--hover" :hover-stay-time="80" @click="shiftMonth(1)">›</text>
        <text v-if="!isCurrentMonth" class="month-bar__back" @click="backToCurrentMonth">回到本月</text>
      </view>

      <!-- 月历热力图卡：标题 + 四级图例 + 周日开头的日期格 -->
      <view class="card calendar-card">
        <view class="calendar-card__head">
          <text class="calendar-card__title">🏃 {{ calendarMonth }}月热力图</text>
          <view class="calendar-legend">
            <text class="legend-item"><text class="legend-dot legend-dot--l0"></text>未打卡</text>
            <text class="legend-item"><text class="legend-dot legend-dot--l1"></text>1-2次</text>
            <text class="legend-item"><text class="legend-dot legend-dot--l2"></text>3-4次</text>
            <text class="legend-item"><text class="legend-dot legend-dot--l3"></text>5次及以上</text>
          </view>
        </view>

        <view class="calendar-grid">
          <view v-for="name in weekNames" :key="name" class="calendar-week">{{ name }}</view>
          <view
            v-for="(cell, index) in calendarCells"
            :key="index"
            class="calendar-cell"
            :class="{
              'is-blank': !cell.day,
              'is-today': cell.isToday,
              'is-selected': cell.dateStr && cell.dateStr === selectedDate,
              'is-future': cell.isFuture
            }"
            @click="cell.records.length && selectDay(cell)"
          >
            <template v-if="cell.day">
              <text class="cell-day">{{ cell.day }}</text>
              <view class="cell-dot" :class="`cell-dot--l${dotLevel(cell)}`"></view>
            </template>
          </view>
        </view>
      </view>

      <!-- 打卡记录：选中日期显示当天全部记录，否则显示本月最近 4 条 -->
      <view class="records-head">
        <text class="records-head__title">打卡记录</text>
        <text class="records-head__more" hover-class="records-head__more--hover" :hover-stay-time="80" @click="switchMode('list')">查看更多 ›</text>
      </view>

      <template v-if="displayRecords.length">
        <view v-for="(record, recordIndex) in displayRecords" :key="record.id || recordIndex" class="card record-card">
          <view class="rc-icon">🏃</view>
          <view class="rc-body">
            <view class="rc-title">{{ shortDateOf(record.checkinDate) }} {{ weekdayOf(record.checkinDate) }}</view>
            <view class="rc-remark" :class="{ 'is-empty': !(record.reflection || record.remark) }">
              {{ record.reflection || record.remark || '无感悟' }}
            </view>
            <view v-if="record.mood || record.exerciseTypeName" class="rc-tags">
              <text v-if="record.mood" class="rc-tag rc-tag--mood">💗 {{ record.mood }}</text>
              <text v-if="record.exerciseTypeName" class="rc-tag">🏅 {{ record.exerciseTypeName }}</text>
            </view>
          </view>
          <view class="rc-side">
            <text class="rc-time">{{ timeOf(record.createdAt) }}</text>
            <text class="rc-checked">✓ 已打卡</text>
          </view>
        </view>
      </template>
      <empty-guide
        v-else-if="!calendarLoading && !calendarError && calendarCount === 0"
        :title="calendarTitle + '还没有打卡记录'"
        desc="去打下第一卡，让今天成为连续的开始"
        button-text="去今日打卡"
        @tap="goToday"
      />
      <view v-else-if="!calendarLoading && !calendarError" class="stage-hint">点击有记录的日期，可查看当天打卡详情</view>
    </template>

    <!-- 列表视图 -->
    <template v-else>
      <view class="list-head">
        <text class="list-head__back" hover-class="list-head__back--hover" :hover-stay-time="80" @click="switchMode('calendar')">‹ 返回月历</text>
      </view>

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
          <view class="rc-icon">🏃</view>
          <view class="rc-body">
            <view class="rc-title">{{ monthOf(row.checkinDate) }}{{ dayOf(row.checkinDate) }}日 {{ weekdayOf(row.checkinDate) }}</view>
            <view class="rc-remark" :class="{ 'is-empty': !(row.reflection || row.remark) }">
              {{ row.reflection || row.remark || '无感悟' }}
            </view>
            <view v-if="row.mood || row.exerciseTypeName" class="rc-tags">
              <text v-if="row.mood" class="rc-tag rc-tag--mood">💗 {{ row.mood }}</text>
              <text v-if="row.exerciseTypeName" class="rc-tag">🏅 {{ row.exerciseTypeName }}</text>
            </view>
          </view>
          <view class="rc-side">
            <text class="rc-time">{{ timeOf(row.createdAt) }}</text>
            <text class="rc-checked">✓ 已打卡</text>
          </view>
        </view>
      </view>
      <list-footer
        :empty="!records.length && !loading && !listError"
        :ended="listFinished"
        :loading="loading && !records.length"
        :filtered="hasQuery"
        empty-title="暂无符合条件的打卡记录"
        empty-desc="换个筛选条件，或去打下今天这一卡"
        empty-button-text="去今日打卡"
        @go="goToday"
        @clear="resetQuery"
      />
    </template>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { getCheckinHistory } from '@/api/checkin'
import { ensureLogin } from '@/utils/guard'

const weekNames = ['日', '一', '二', '三', '四', '五', '六']
const WEEKDAY_TEXT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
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
const hasQuery = computed(() => Boolean(month.value || startDate.value || endDate.value))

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

function weekdayOf(dateStr) {
  if (!dateStr) return ''
  const [year, monthValue, day] = dateStr.split('-').map(Number)
  return WEEKDAY_TEXT[new Date(year, monthValue - 1, day).getDay()]
}

/** 单日打卡次数 → 热力点等级：0 未打卡 / 1-2 次 / 3-4 次 / 5 次及以上 */
function dotLevel(cell) {
  const count = cell.records.length
  if (!count) return 0
  if (count <= 2) return 1
  if (count <= 4) return 2
  return 3
}

/** YYYY-MM-DD → MM-DD */
function shortDateOf(dateStr) {
  return dateStr ? dateStr.slice(5) : ''
}

/** 打卡时间 → HH:mm */
function timeOf(value) {
  const text = String(value || '')
  return text.length >= 16 ? text.slice(11, 16) : '—'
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
const isCurrentMonth = computed(() => calendarYear.value === now.getFullYear() && calendarMonth.value === now.getMonth() + 1)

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
  const leading = firstDay.getDay() // 周日开头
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

/** 打卡记录区：选中日期显示当天全部记录，否则显示本月最近 4 条 */
const displayRecords = computed(() => {
  if (selectedCell.value) return selectedCell.value.records
  return [...calendarRecords.value]
    .sort((a, b) => String(b.checkinDate || '').localeCompare(String(a.checkinDate || '')) ||
      String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, 4)
})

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
@import '@/styles/tokens.scss';

.history-page {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
  padding: $space-sm $space-page calc(#{$space-module} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-primary-bg 0%, $color-bg-top 28%, $color-bg-bottom 100%);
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

/* 顶部 */
.header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 0 $space-xs;
}
.header__copy { display: flex; flex-direction: column; gap: 6rpx; }
.header__title {
  font-size: 48rpx;
  font-weight: 800;
  color: $text-1;
  letter-spacing: 2rpx;
  line-height: 1.2;
}
.header__sub { font-size: $font-sm; color: $text-2; }
.header__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76rpx;
  height: 76rpx;
  border-radius: $radius-round;
  background: $color-surface;
  box-shadow: $shadow-card;
  color: $color-primary;
}
/* 纯 CSS 日历图标：圆角方框 + 顶部横条 + 两个挂耳点 */
.cal-icon {
  position: relative;
  width: 34rpx;
  height: 32rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: 8rpx;
}
.cal-icon__bar {
  position: absolute;
  left: -4rpx;
  right: -4rpx;
  top: 8rpx;
  height: 4rpx;
  background: currentColor;
}
.cal-icon::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 4rpx;
  width: 14rpx;
  height: 4rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: translateX(-50%);
}

.card {
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}

.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin: $space-sm 0;
  padding: 20rpx $space-sm;
  border-radius: $radius-md;
  background: $color-error-bg;
}
.error-text { flex: 1; font-size: $font-cap; color: $color-error; }
.error-retry {
  flex: none;
  padding: $space-2xs $space-sm;
  border: 2rpx solid $color-error;
  border-radius: $radius-pill;
  font-size: $font-sm;
  color: $color-error;
}

/* 月份切换（效果图版式：居中文字 + 两侧箭头） */
.month-bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-sm;
  margin: $space-xs 0 $space-sm;
}
.month-bar__arrow {
  width: 56rpx;
  height: 56rpx;
  line-height: 50rpx;
  text-align: center;
  border-radius: $radius-round;
  font-size: 40rpx;
  color: $color-primary;
}
.month-bar__arrow--hover { background: $color-primary-bg; }
.month-bar__title {
  min-width: 240rpx;
  text-align: center;
  font-size: $font-h2;
  font-weight: 700;
  color: $text-1;
}
.month-bar__back {
  position: absolute;
  right: 0;
  padding: $space-2xs $space-xs;
  border-radius: $radius-pill;
  background: $color-primary-bg;
  font-size: $font-sm;
  color: $color-primary;
}

/* 月历热力图卡 */
.calendar-card { padding: $space-sm; }
.calendar-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin-bottom: $space-xs;
}
.calendar-card__title {
  flex: none;
  font-size: $font-h2;
  font-weight: 700;
  color: $text-1;
}
.calendar-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: $space-2xs $space-xs;
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  font-size: $font-axis;
  color: $text-3;
}
.legend-dot {
  display: inline-block;
  width: 16rpx;
  height: 16rpx;
  border-radius: $radius-round;
}
/* 未打卡用中性灰：与浅绿（1-2次）靠色相区分，避免混淆 */
.legend-dot--l0 { background: #D8D8D8; }
.legend-dot--l1 { background: $heat-1; }
.legend-dot--l2 { background: $heat-2; }
.legend-dot--l3 { background: $heat-3; }

.calendar-grid { display: flex; flex-wrap: wrap; }
.calendar-week {
  width: 14.28%;
  text-align: center;
  font-size: $font-sm;
  color: $text-3;
  padding: 10rpx 0 $space-xs;
}
.calendar-cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 14.28%;
  height: 84rpx;
  font-size: $font-tag;
  color: $text-1;
}
.calendar-cell .cell-day {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60rpx;
  height: 60rpx;
  border-radius: $radius-round;
  line-height: 1;
}
.calendar-cell.is-future { color: $text-3; opacity: 0.5; }
.calendar-cell.is-today .cell-day { border: 3rpx solid $color-primary; color: $color-primary; font-weight: 700; }
.calendar-cell.is-selected .cell-day { background: $color-primary; color: $color-surface; font-weight: 700; box-shadow: $shadow-btn; }
/* 日期下方热力点：按单日打卡次数分 4 级 */
.cell-dot {
  position: absolute;
  bottom: 4rpx;
  width: 12rpx;
  height: 12rpx;
  border-radius: $radius-round;
}
.cell-dot--l0 { background: #D8D8D8; }
.cell-dot--l1 { background: $heat-1; }
.cell-dot--l2 { background: $heat-2; }
.cell-dot--l3 { background: $heat-3; }
.is-selected .cell-dot { background: $color-accent; }

.stage-hint { text-align: center; color: $text-3; font-size: $font-cap; margin-top: $space-sm; }

/* 打卡记录区标题 */
.records-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: $space-module 0 $space-xs;
  padding: 0 $space-2xs;
}
.records-head__title { font-size: $font-h1; font-weight: 700; color: $text-1; }
.records-head__more {
  padding: $space-2xs $space-xs;
  border-radius: $radius-pill;
  font-size: $font-sm;
  color: $text-3;
}
.records-head__more--hover { background: $color-primary-bg; color: $color-primary; }

/* 列表视图头部 */
.list-head { margin: $space-xs 0; }
.list-head__back {
  display: inline-block;
  padding: $space-2xs $space-xs;
  border-radius: $radius-pill;
  background: $color-surface;
  box-shadow: $shadow-card;
  font-size: $font-sm;
  color: $color-primary;
}
.list-head__back--hover { background: $color-primary-bg; }

/* 筛选卡 */
.filter-card { margin-top: $space-xs; padding: $space-sm; }
.filter-row { display: flex; align-items: center; gap: $space-xs; margin-bottom: $space-xs; }
.query-mode { display: flex; gap: 12rpx; }
.mode-chip {
  padding: 10rpx $space-sm;
  border-radius: $radius-pill;
  background: $color-tag-bg;
  font-size: $font-cap;
  color: $text-2;
}
.mode-chip.active { background: $color-primary-bg; color: $color-primary; font-weight: 600; }
.filter-date {
  padding: 14rpx $space-sm;
  border-radius: $radius-sm;
  background: $color-tag-bg;
  font-size: $font-cap;
  color: $text-1;
}
.filter-date.placeholder { color: $text-3; }
.filter-sep { color: $text-3; font-size: $font-cap; }
.filter-actions { display: flex; gap: $space-xs; }

/* 记录卡（效果图样式：左侧运动图标圆 + 日期/感悟/标签 + 右侧时间与已打卡） */
.record-card {
  display: flex;
  align-items: flex-start;
  gap: $space-sm;
  margin-top: $space-sm;
  padding: $space-sm;
}
.rc-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-round;
  background: $color-primary-bg;
  font-size: 36rpx;
  line-height: 1;
}
.rc-body { flex: 1; min-width: 0; }
.rc-title { font-size: $font-cap; font-weight: 700; color: $text-1; }
.rc-remark {
  margin-top: 6rpx;
  font-size: $font-cap;
  line-height: 1.5;
  color: $text-2;
  word-break: break-all;
}
.rc-remark.is-empty { color: $text-3; }
.rc-tags { display: flex; flex-wrap: wrap; align-items: center; gap: $space-2xs; margin-top: $space-2xs; }
.rc-tag {
  padding: 4rpx 14rpx;
  border-radius: $radius-pill;
  background: $color-tag-bg;
  color: $text-2;
  font-size: $font-xs;
}
.rc-tag--mood { background: rgba(245, 163, 92, 0.16); color: $color-accent-deep; }
.rc-side {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  gap: $space-2xs;
}
.rc-time { font-size: $font-xs; color: $text-3; font-family: 'DIN Alternate', -apple-system, monospace; }
.rc-checked {
  padding: 4rpx 14rpx;
  border-radius: $radius-pill;
  background: $color-primary-bg;
  color: $color-primary;
  font-size: $font-xs;
  font-weight: 600;
}
</style>