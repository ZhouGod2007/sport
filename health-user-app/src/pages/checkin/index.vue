<template>
  <view class="checkin-page">
    <view v-if="errorMessage" class="error-bar">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-retry" @click="loadToday">重试</text>
    </view>

    <!-- 顶部信息头卡：渐变 + 柔光 + 暖橘标签 + 三栏无竖线数据 -->
    <checkin-header
      :greeting="headerGreeting"
      :date-text="heroDate"
      :status-text="statusText"
      :today-count="today.checkinCountToday || 0"
      :enabled="today.enabled"
      :stats="statsOverview"
      @calendar="goHistory"
      @select="onHeaderSelect"
    />

    <!-- 今日寄语：复用 data/dailyQuotes.js 按日轮换 -->
    <view class="section section--motto">
      <motto-card :text="dailyQuote" />
    </view>

    <view v-if="loading && !today.date" class="card loading-card section section--card">
      <view class="loading-spinner"></view>
      <text>正在加载今日状态…</text>
    </view>

    <block v-else>
      <!-- 核心操作区：七态圆形按钮 + 反馈 + 运动任务卡 -->
      <view class="card checkin-card section section--card">
        <!-- 打卡已关闭 -->
        <view v-if="!today.enabled" class="closed-state">
          <view class="closed-icon">暂停</view>
          <view class="closed-title">打卡已关闭</view>
          <view class="closed-desc">管理员已暂停每日打卡，暂时不能新增打卡；历史记录仍可正常查询。</view>
        </view>

        <view v-else class="checkin-stage">
          <checkin-button
            :state="punchState"
            :countdown="workoutCountdown"
            :duration-min="exerciseCompleted ? Number(exerciseCompleted.durationMin) || 0 : 0"
            :ripple="showRipple"
            @press="onPunchClick"
          />

          <view v-if="checkinFeedback" class="checkin-feedback">{{ checkinFeedback }}</view>
          <view v-if="lastSessionNote" class="last-exercise-note">{{ lastSessionNote }}</view>

          <!-- 运动任务设置 / 状态区 -->
          <view v-if="taskExpanded || workoutActive || exerciseCompleted || workoutNeedsSave" class="workout-task-card">
            <view class="workout-task-heading">
              <view>
                <view class="workout-task-title">今日运动任务</view>
                <view class="workout-task-subtitle">完成至少 1 分钟运动后即可打卡</view>
              </view>
              <view class="task-status-badge" :class="taskStatusClass">{{ taskStatusLabel }}</view>
            </view>

            <view v-if="exerciseCompleted" class="workout-complete">
              <view class="workout-complete-mark">✓</view>
              <view class="workout-complete-copy">
                <text class="workout-complete-title">运动已完成</text>
                <text class="workout-complete-detail">{{ exerciseCompleted.exerciseTypeName || selectedExerciseTypeName }} · {{ exerciseCompleted.durationMin }} 分钟</text>
              </view>
              <text class="workout-complete-status">可打卡</text>
            </view>

            <view v-else-if="workoutActive" class="workout-running">
              <view class="workout-running-summary">
                <text>{{ selectedExerciseTypeName }}</text>
                <text class="workout-countdown">{{ workoutCountdown }}</text>
              </view>
              <view class="workout-progress-track">
                <view class="workout-progress-bar" :style="{ width: `${workoutProgress}%` }"></view>
              </view>
              <view class="workout-metrics">
                <view class="workout-metric">
                  <text class="workout-metric-value">{{ workoutElapsedMinutes }}</text>
                  <text class="workout-metric-label">已运动(分)</text>
                </view>
                <view class="workout-metric">
                  <text class="workout-metric-value">≈{{ workoutCalories }}</text>
                  <text class="workout-metric-label">预估千卡</text>
                </view>
                <view class="workout-metric">
                  <text class="workout-metric-value">{{ workoutDuration }}</text>
                  <text class="workout-metric-label">目标(分)</text>
                </view>
              </view>
              <view class="workout-running-note">{{ workoutFinishing ? '正在保存运动记录…' : (workoutPaused ? '已暂停，计时已停止' : '保持运动，达标后自动记录') }}</view>
              <view class="workout-controls">
                <view class="workout-ctrl" @click="toggleWorkoutPause">{{ workoutPaused ? '继续' : '暂停' }}</view>
                <view class="workout-ctrl workout-ctrl-primary" @click="endWorkoutEarly">结束</view>
                <view class="workout-ctrl workout-ctrl-danger" @click="cancelWorkout">取消</view>
              </view>
            </view>

            <view v-else-if="workoutNeedsSave" class="workout-save-retry">
              <view class="workout-error">{{ workoutError || '本次运动已完成，但记录未保存' }}</view>
              <view class="retry-btn" @click="retrySaveWorkout">重试保存</view>
            </view>

            <view v-else class="workout-setup">
              <view class="workout-field-row workout-type-row">
                <text class="workout-field-label">运动类型</text>
                <picker
                  v-if="exerciseTypes.length"
                  class="workout-type-picker"
                  mode="selector"
                  :range="exerciseTypes"
                  range-key="name"
                  :value="selectedExerciseTypeIndex"
                  @change="selectExerciseType"
                >
                  <view class="workout-picker">{{ selectedExerciseTypeName }} <text class="picker-arrow">⌄</text></view>
                </picker>
                <view v-else class="workout-picker workout-picker-tap" @click="loadExerciseTypes">{{ exerciseTypesLoading ? '正在加载…' : '点击加载运动类型' }}</view>
                <view class="custom-type-btn" @click="customTypeOpen = !customTypeOpen">{{ customTypeOpen ? '收起' : '＋ 自定义' }}</view>
              </view>
              <view v-if="customTypeOpen" class="custom-type-form">
                <input
                  v-model="customTypeName"
                  class="custom-type-input"
                  maxlength="50"
                  placeholder="输入运动名称，例如瑜伽"
                  adjust-position
                  :cursor-spacing="20"
                />
                <view class="custom-type-actions">
                  <text class="custom-type-cancel" @click="customTypeOpen = false">取消</text>
                  <text class="custom-type-save" @click="addCustomType">{{ addingCustomType ? '添加中…' : '添加并选择' }}</text>
                </view>
              </view>
              <view class="workout-field-row workout-duration-row">
                <text class="workout-field-label">目标时长</text>
                <view class="duration-stepper">
                  <view class="stepper-btn" :class="{ disabled: durationAtMin }" @click="stepDuration(-1)">−</view>
                  <input
                    v-model="workoutDuration"
                    class="stepper-input"
                    type="number"
                    maxlength="3"
                    adjust-position
                    :cursor-spacing="20"
                    @blur="normalizeDuration"
                  />
                  <view class="stepper-btn" :class="{ disabled: durationAtMax }" @click="stepDuration(1)">＋</view>
                  <text class="stepper-unit">分钟</text>
                </view>
              </view>
              <view v-if="workoutError" class="workout-error">{{ workoutError }}</view>
            </view>
          </view>
        </view>
      </view>

      <!-- 心绪 + 感悟：独立白卡（打卡关闭时不显示，与原行为一致） -->
      <view v-if="today.enabled" class="form-card section section--form">
        <mood-tags :options="moods" :value="mood" :disabled="submitting" @change="onMoodChange" />
        <view class="form-divider"></view>
        <view class="feel-label">修行感悟<text class="optional">（选填）</text></view>
        <textarea
          v-model="reflection"
          class="feel-input"
          maxlength="500"
          :disabled="submitting"
          placeholder="写下今天的感受或收获"
          placeholder-class="feel-input__placeholder"
          adjust-position
          :cursor-spacing="20"
        />
        <view class="feel-counter">{{ reflection.length }}/500</view>
      </view>
    </block>

    <!-- 打卡日历入口：本月天数失败时静默不显示 extra -->
    <view class="section section--entry">
      <record-entry :extra="monthDaysText" @go="goHistory" />
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import { addCheckin, getCheckinHistory, getTodayCheckin } from '@/api/checkin'
import { addCustomExerciseType, addExerciseRecord, getExerciseRecords, getExerciseTypes } from '@/api/exercise'
import { getStatisticsOverview } from '@/api/statistics'
import { todayStr } from '@/utils/date'
import { ensureLogin } from '@/utils/guard'
import { useUserStore } from '@/stores/user'
import { quoteForDate } from '@/data/dailyQuotes'

const WEEK_NAMES = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const moods = ['清静', '平和', '精进', '元气', '疲惫']
const LAST_CONFIG_KEY = 'health_last_workout_config'
const MONTH_PAGE_SIZE = 100

const userStore = useUserStore()
const loading = ref(false)
const errorMessage = ref('')
const submitting = ref(false)
const mood = ref('')
const reflection = ref('')
const today = reactive({ date: '', enabled: false, checked: false, record: null, message: '' })
const statsOverview = reactive({ currentStreakDays: 0, totalCheckinDays: 0, totalDurationMin: 0 })
const exerciseTypes = ref([])
const exerciseTypesLoading = ref(false)
const selectedExerciseTypeId = ref('')
const customTypeOpen = ref(false)
const customTypeName = ref('')
const addingCustomType = ref(false)
const exerciseCompleted = ref(null)
const workoutDuration = ref('1')
const workoutActive = ref(false)
const workoutPaused = ref(false)
const workoutFinishing = ref(false)
const workoutNeedsSave = ref(false)
const workoutSaveMinutes = ref(0)
const workoutRemainingSeconds = ref(60)
const workoutDeadline = ref(0)
const workoutError = ref('')
const checkinFeedback = ref('')
const taskExpanded = ref(false)
const showRipple = ref(false)
const monthDays = ref(0)
let workoutTicker = null

const dailyQuote = computed(() => quoteForDate(today.date))
const durationValue = computed(() => {
  const n = Number(workoutDuration.value)
  return Number.isFinite(n) ? n : 1
})
const durationAtMin = computed(() => durationValue.value <= 1)
const durationAtMax = computed(() => durationValue.value >= 180)
const selectedExerciseTypeIndex = computed(() => Math.max(0, exerciseTypes.value.findIndex(type => type.id === selectedExerciseTypeId.value)))
const selectedExerciseTypeName = computed(() => exerciseTypes.value.find(type => type.id === selectedExerciseTypeId.value)?.name || '请选择运动')
const workoutCountdown = computed(() => {
  const minutes = Math.floor(workoutRemainingSeconds.value / 60)
  const seconds = workoutRemainingSeconds.value % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})
const workoutProgress = computed(() => {
  const totalSeconds = Math.max(1, durationValue.value * 60)
  return Math.min(100, Math.max(0, ((totalSeconds - workoutRemainingSeconds.value) / totalSeconds) * 100))
})
const workoutElapsedMinutes = computed(() => Math.max(0, Math.floor((durationValue.value * 60 - workoutRemainingSeconds.value) / 60)))
const workoutCalories = computed(() => Math.round(workoutElapsedMinutes.value * 8))
const lastSessionNote = computed(() => {
  if (!today.record?.exerciseDurationMin) return ''
  return `今日已记录：${today.record.exerciseTypeName || '运动'} · ${today.record.exerciseDurationMin} 分钟（今日第 ${today.checkinCountToday || 1} 次）`
})
const monthDaysText = computed(() => (monthDays.value > 0 ? `本月 ${monthDays.value} 天` : ''))

// 圆形主按钮七态：idle 去设置运动 / setup 开始运动 / running 倒计时 / paused 已暂停 / ready 立即打卡 / saving 保存中 / submitting 打卡中
const punchState = computed(() => {
  if (submitting.value) return 'submitting'
  if (workoutFinishing.value) return 'saving'
  if (workoutActive.value) return workoutPaused.value ? 'paused' : 'running'
  if (exerciseCompleted.value) return 'ready'
  return taskExpanded.value ? 'setup' : 'idle'
})
function onPunchClick() {
  if (submitting.value) return
  if (!today.enabled) return
  if (workoutActive.value) {
    toggleWorkoutPause()
    return
  }
  if (exerciseCompleted.value) {
    submitCheckin()
    return
  }
  if (!taskExpanded.value) {
    taskExpanded.value = true
    return
  }
  createWorkout()
}

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 12) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})
// 昵称若是纯数字/默认值（如“1”），显示更友好的称呼
const displayName = computed(() => {
  const name = String(userStore.nickname || '').trim()
  if (!name || /^\d+$/.test(name) || name === '用户') return '同学'
  return name.length > 8 ? `${name.slice(0, 8)}…` : name
})
const headerGreeting = computed(() => `${greeting.value}，${displayName.value}`)
function parseDate(value) {
  if (!value) return null
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}
const heroDate = computed(() => {
  const date = parseDate(today.date)
  if (!date) return '正在获取日期…'
  return `${date.getMonth() + 1}月${date.getDate()}日 · ${WEEK_NAMES[date.getDay()]}`
})
const statusText = computed(() => {
  if (!today.date) return '正在加载'
  if (today.checkinCountToday > 0) return `今日已打卡 ${today.checkinCountToday} 次`
  return exerciseCompleted.value ? '运动已完成，可以打卡' : '今天也要动起来'
})
const taskStatusLabel = computed(() => {
  if (exerciseCompleted.value) return '已完成'
  if (workoutActive.value) return workoutPaused.value ? '已暂停' : '进行中'
  if (workoutNeedsSave.value) return '待保存'
  return '未开始'
})
const taskStatusClass = computed(() => {
  if (exerciseCompleted.value) return 'badge-done'
  if (workoutActive.value) return 'badge-running'
  if (workoutNeedsSave.value) return 'badge-error'
  return 'badge-idle'
})

async function loadToday() {
  loading.value = true
  errorMessage.value = ''
  try {
    const result = await getTodayCheckin()
    Object.assign(today, result.data)
    if (today.checkinCountToday > 0 && !checkinFeedback.value) {
      checkinFeedback.value = today.checkinCountToday === 1
        ? '今天第1次打卡，加油哟！'
        : `今天第${today.checkinCountToday}次打卡，真棒！`
    }
  } catch (error) {
    errorMessage.value = error?.message || '今日状态加载失败，请点击重试'
  } finally {
    loading.value = false
  }
}

async function loadOverview() {
  try {
    const result = await getStatisticsOverview()
    const data = result.data || {}
    statsOverview.currentStreakDays = data.currentStreakDays || 0
    statsOverview.totalCheckinDays = data.totalCheckinDays || 0
    statsOverview.totalDurationMin = data.totalDurationMin || 0
  } catch (error) {
    // 统计概览失败不影响打卡流程
  }
}

// 本月打卡天数：复用历史页按月只读接口，按不同 checkinDate 统计；失败静默不显示 extra
async function loadMonthDays() {
  const date = today.date || todayStr()
  const month = date.slice(0, 7)
  try {
    let pageNum = 1
    let total = 0
    let lastPageSize = 0
    const dates = new Set()
    do {
      const result = await getCheckinHistory({ month, pageNum, pageSize: MONTH_PAGE_SIZE })
      const pageRows = result.rows || []
      pageRows.forEach(row => {
        if (row.checkinDate) dates.add(row.checkinDate)
      })
      total = Number(result.total) || dates.size
      lastPageSize = pageRows.length
      pageNum += 1
    } while (pageNum <= Math.ceil(total / MONTH_PAGE_SIZE) && lastPageSize === MONTH_PAGE_SIZE)
    monthDays.value = dates.size
  } catch (error) {
    monthDays.value = 0
  }
}

function saveLastConfig() {
  try {
    uni.setStorageSync(LAST_CONFIG_KEY, {
      typeId: selectedExerciseTypeId.value,
      duration: durationValue.value
    })
  } catch (error) {
    // 本地存储失败不影响主流程
  }
}

async function loadExerciseTypes() {
  exerciseTypesLoading.value = true
  workoutError.value = ''
  try {
    const result = await getExerciseTypes()
    exerciseTypes.value = Array.isArray(result.data) ? result.data : []
    let typeId = ''
    let lastDuration = 0
    try {
      const last = uni.getStorageSync(LAST_CONFIG_KEY)
      if (last && typeof last === 'object') {
        typeId = last.typeId || ''
        lastDuration = Number(last.duration) || 0
      }
    } catch (error) {
      // ignore
    }
    const validLast = exerciseTypes.value.find(type => type.id === typeId)
    selectedExerciseTypeId.value = (validLast || exerciseTypes.value.find(type => /跑步|慢跑/.test(type.name)) || exerciseTypes.value[0])?.id || ''
    if (lastDuration >= 1 && lastDuration <= 180) {
      workoutDuration.value = String(lastDuration)
    }
    // 有快捷复用配置时默认展开，一键即可开始
    taskExpanded.value = Boolean(validLast)
  } catch (error) {
    exerciseTypes.value = []
    workoutError.value = error?.message || '运动类型加载失败，请重试'
  } finally {
    exerciseTypesLoading.value = false
  }
}

async function loadCompletedWorkout() {
  try {
    const date = today.date || todayStr()
    const result = await getExerciseRecords({ startDate: date, endDate: date, pageNum: 1, pageSize: 100 })
    exerciseCompleted.value = (result.rows || []).find(row => Number(row.durationMin) >= 1 && !row.checkinId) || null
  } catch (error) {
    // 运动记录查询失败时仍允许查看页面；服务端会再次校验打卡资格。
  }
}

function selectExerciseType(event) {
  const type = exerciseTypes.value[Number(event.detail.value)]
  if (type) selectedExerciseTypeId.value = type.id
}

function stepDuration(delta) {
  const next = Math.min(180, Math.max(1, durationValue.value + delta))
  workoutDuration.value = String(next)
}
function normalizeDuration() {
  const n = Math.min(180, Math.max(1, Math.round(durationValue.value) || 1))
  workoutDuration.value = String(n)
}

// 心绪选择：mood-tags 组件内部处理再点取消，这里直接接收最新值
function onMoodChange(value) {
  mood.value = value
}

async function addCustomType() {
  const name = customTypeName.value.trim()
  if (!name) {
    uni.showToast({ title: '请输入运动名称', icon: 'none' })
    return
  }
  if (addingCustomType.value) return
  addingCustomType.value = true
  try {
    const result = await addCustomExerciseType({ name })
    const type = result.data
    exerciseTypes.value = [...exerciseTypes.value.filter(item => item.id !== type.id), type]
    selectedExerciseTypeId.value = type.id
    customTypeName.value = ''
    customTypeOpen.value = false
    uni.showToast({ title: '已添加并选中', icon: 'success' })
  } catch (error) {
    // 请求层显示具体错误。
  } finally {
    addingCustomType.value = false
  }
}

function clearWorkoutTicker() {
  if (workoutTicker) {
    clearInterval(workoutTicker)
    workoutTicker = null
  }
}

function updateWorkoutClock() {
  if (!workoutActive.value || workoutFinishing.value || workoutPaused.value) return
  workoutRemainingSeconds.value = Math.max(0, Math.ceil((workoutDeadline.value - Date.now()) / 1000))
  if (workoutRemainingSeconds.value === 0) {
    clearWorkoutTicker()
    saveCompletedWorkout()
  }
}

function startWorkoutTicker() {
  clearWorkoutTicker()
  if (!workoutActive.value || workoutPaused.value) return
  updateWorkoutClock()
  if (workoutActive.value) workoutTicker = setInterval(updateWorkoutClock, 1000)
}

function createWorkout() {
  const duration = durationValue.value
  if (!selectedExerciseTypeId.value) {
    uni.showToast({ title: '请选择运动类型', icon: 'none' })
    return
  }
  if (!Number.isInteger(duration) || duration < 1 || duration > 180) {
    uni.showToast({ title: '运动时长需为1至180分钟', icon: 'none' })
    return
  }
  workoutError.value = ''
  workoutRemainingSeconds.value = duration * 60
  workoutDeadline.value = Date.now() + duration * 60 * 1000
  workoutActive.value = true
  workoutPaused.value = false
  workoutSaveMinutes.value = 0
  saveLastConfig()
  startWorkoutTicker()
}

function toggleWorkoutPause() {
  if (!workoutActive.value) return
  workoutPaused.value = !workoutPaused.value
  if (workoutPaused.value) {
    clearWorkoutTicker()
  } else {
    workoutDeadline.value = Date.now() + workoutRemainingSeconds.value * 1000
    startWorkoutTicker()
  }
}

function endWorkoutEarly() {
  if (!workoutActive.value || workoutFinishing.value) return
  const elapsedMin = workoutElapsedMinutes.value
  if (elapsedMin < 1) {
    uni.showToast({ title: '还需运动满1分钟才能记录', icon: 'none' })
    return
  }
  clearWorkoutTicker()
  workoutActive.value = false
  workoutPaused.value = false
  saveCompletedWorkout(elapsedMin)
}

async function saveCompletedWorkout(overrideMinutes) {
  if (workoutFinishing.value || exerciseCompleted.value) return
  workoutFinishing.value = true
  workoutNeedsSave.value = true
  workoutError.value = ''
  const minutes = overrideMinutes || durationValue.value
  workoutSaveMinutes.value = minutes
  try {
    const result = await addExerciseRecord({
      exerciseTypeId: selectedExerciseTypeId.value,
      exerciseDate: today.date || todayStr(),
      durationMin: minutes,
      distanceKm: null,
      remark: '今日运动任务'
    })
    exerciseCompleted.value = result.data || {
      exerciseTypeName: selectedExerciseTypeName.value,
      durationMin: minutes
    }
    workoutActive.value = false
    workoutNeedsSave.value = false
    saveLastConfig()
    uni.showToast({ title: '运动已记录，点击打卡即可签到', icon: 'success' })
  } catch (error) {
    workoutActive.value = false
    workoutError.value = error?.message || '运动记录保存失败，请重试'
  } finally {
    workoutFinishing.value = false
  }
}

function retrySaveWorkout() {
  saveCompletedWorkout(workoutSaveMinutes.value || durationValue.value)
}

function cancelWorkout() {
  uni.showModal({
    title: '取消运动任务',
    content: '取消后本次计时不会生成运动记录，确定取消吗？',
    success: result => {
      if (!result.confirm) return
      clearWorkoutTicker()
      workoutActive.value = false
      workoutPaused.value = false
      workoutNeedsSave.value = false
      workoutSaveMinutes.value = 0
      workoutRemainingSeconds.value = durationValue.value * 60
      workoutError.value = ''
    }
  })
}

async function submitCheckin() {
  if (!today.enabled || submitting.value) return
  if (!exerciseCompleted.value) {
    uni.showToast({ title: '先完成至少1分钟运动任务', icon: 'none' })
    return
  }
  const checkinNumber = Number(today.checkinCountToday || 0) + 1
  submitting.value = true
  try {
    await addCheckin({
      exerciseRecordId: exerciseCompleted.value.id,
      mood: mood.value || null,
      reflection: reflection.value || null
    })
    mood.value = ''
    reflection.value = ''
    checkinFeedback.value = checkinNumber === 1
      ? '今天第1次打卡，加油哟！'
      : `今天第${checkinNumber}次打卡，真棒！`
    exerciseCompleted.value = null
    taskExpanded.value = false
    // 打卡成功仪式感：光圈扩散 + 轻震动（H5 等不支持环境静默跳过）
    showRipple.value = true
    try {
      uni.vibrateShort({ type: 'medium' })
    } catch (error) {
      // 不支持振动的平台忽略
    }
    setTimeout(() => { showRipple.value = false }, 800)
    uni.showToast({ title: '打卡成功', icon: 'success' })
    await Promise.all([loadToday(), loadOverview(), loadMonthDays()])
    await loadCompletedWorkout()
  } catch (error) {
    // 失败提示由请求层给出
  } finally {
    submitting.value = false
  }
}

function goHistory() {
  uni.navigateTo({ url: '/pages/history/history' })
}
function goPage(url) {
  uni.switchTab({ url })
}
function onHeaderSelect(kind) {
  if (kind === 'statistics') {
    goPage('/pages/statistics/index')
  } else {
    goHistory()
  }
}

onShow(async () => {
  if (await ensureLogin()) {
    await loadToday()
    await Promise.all([loadExerciseTypes(), loadCompletedWorkout(), loadOverview(), loadMonthDays()])
    if (workoutActive.value) startWorkoutTicker()
  }
})

onHide(() => clearWorkoutTicker())
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.checkin-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: $space-xs $space-page calc(#{$space-tabbar} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-bg-top 0%, $color-bg-bottom 100%);
}

.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin-bottom: $space-xs;
  padding: $space-sm;
  border-radius: $radius-md;
  background: $color-error-bg;
}
.error-text { flex: 1; font-size: $font-cap; color: $color-error; }
.error-retry {
  flex: none;
  padding: $space-2xs $space-xs;
  border: 2rpx solid $color-error;
  border-radius: $radius-pill;
  font-size: $font-sm;
  color: $color-error;
}

/* 模块入场：仅 transform/opacity，逐级 delay */
.section { margin-top: $space-module; animation: sectionIn 0.5s ease backwards; }
.section--motto { animation-delay: 0.1s; }
.section--card { animation-delay: 0.16s; }
.section--form { animation-delay: 0.2s; }
.section--entry { animation-delay: 0.26s; }
@keyframes sectionIn {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}

.card {
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}
.loading-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-xs;
  min-height: 240rpx;
  color: $text-3;
  font-size: $font-cap;
}
.loading-spinner {
  width: 32rpx;
  height: 32rpx;
  border: 4rpx solid $color-primary-soft;
  border-top-color: $color-primary;
  border-radius: $radius-round;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.checkin-card { padding: $space-card; }
.closed-state { text-align: center; padding: $space-module $space-xs; }
.closed-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 84rpx;
  height: 84rpx;
  padding: 0 $space-xs;
  border-radius: $radius-round;
  background: $color-tag-bg;
  color: $text-disabled;
  font-size: $font-cap;
  font-weight: 600;
  margin-bottom: $space-sm;
}
.closed-title { font-size: $font-h1; font-weight: 700; color: $text-1; margin-bottom: $space-xs; }
.closed-desc { color: $text-3; font-size: $font-tag; line-height: 1.6; }

.checkin-stage { display: flex; flex-direction: column; align-items: center; }
.checkin-feedback {
  margin-top: $space-xs;
  color: $color-primary;
  font-size: $font-h2;
  font-weight: 700;
  text-align: center;
}
.last-exercise-note { margin-top: $space-2xs; color: $text-3; font-size: $font-cap; text-align: center; }

/* 运动任务卡：业务结构不变，样式全部令牌化 */
.workout-task-card {
  width: 100%;
  box-sizing: border-box;
  margin-top: $space-sm;
  padding: $space-sm;
  border: 2rpx solid $divider;
  border-radius: $radius-md;
  background: $color-surface;
}
.workout-task-heading { display: flex; align-items: center; justify-content: space-between; gap: $space-xs; }
.workout-task-title { color: $text-1; font-size: $font-body; font-weight: 600; }
.workout-task-subtitle { margin-top: $space-3xs; color: $text-3; font-size: $font-sm; }
.task-status-badge {
  flex: none;
  padding: $space-2xs $space-xs;
  border-radius: $radius-pill;
  font-size: $font-sm;
  font-weight: 600;
}
.badge-idle { background: $color-tag-bg; color: $text-3; }
.badge-running { background: $color-warning-bg; color: $color-warning; }
.badge-done { background: $color-primary-bg; color: $color-primary; }
.badge-error { background: $danger-bg; color: $danger-text; }

.workout-setup { margin-top: $space-sm; }
.workout-field-row {
  min-height: 80rpx;
  margin-top: $space-2xs;
  padding: $space-2xs $space-xs;
  border-radius: $radius-sm;
  background: $color-tag-bg;
}
.workout-field-label { flex: none; color: $text-2; font-size: $font-cap; }
.workout-type-row { display: flex; align-items: center; gap: $space-2xs; }
.workout-type-picker { flex: 1; min-width: 0; }
.workout-picker { min-width: 0; color: $text-1; font-size: $font-tag; font-weight: 600; text-align: right; }
.workout-picker-tap { flex: 1; }
.picker-arrow { margin-left: $space-2xs; color: $text-3; }
.custom-type-btn {
  flex: none;
  padding: $space-2xs $space-xs;
  border-radius: $radius-pill;
  background: $color-primary-bg;
  color: $color-primary;
  font-size: $font-sm;
  font-weight: 600;
}
.custom-type-form { margin-top: $space-xs; padding: $space-xs; border-radius: $radius-sm; background: $color-tag-bg; }
.custom-type-input {
  height: 68rpx;
  padding: 0 $space-xs;
  border: 2rpx solid $divider;
  border-radius: $radius-sm;
  background: $color-surface;
  font-size: $font-cap;
}
.custom-type-actions { display: flex; justify-content: flex-end; gap: $space-sm; margin-top: $space-xs; font-size: $font-sm; }
.custom-type-cancel { color: $text-3; }
.custom-type-save { color: $color-primary; font-weight: 600; }

.workout-duration-row { display: flex; align-items: center; justify-content: space-between; }
.duration-stepper { display: flex; align-items: center; gap: $space-xs; }
.stepper-btn {
  width: 56rpx;
  height: 56rpx;
  line-height: 52rpx;
  text-align: center;
  border: 2rpx solid $divider;
  border-radius: $radius-sm;
  background: $color-surface;
  color: $color-primary;
  font-size: $font-h1;
  font-weight: 600;
}
.stepper-btn.disabled { opacity: 0.4; }
.stepper-input {
  width: 88rpx;
  height: 56rpx;
  border: 2rpx solid $divider;
  border-radius: $radius-sm;
  background: $color-surface;
  color: $text-1;
  font-size: $font-body;
  font-weight: 600;
  text-align: center;
}
.stepper-unit { color: $text-2; font-size: $font-cap; }
.workout-error { margin-top: $space-xs; color: $danger-text; font-size: $font-sm; line-height: 1.5; }

.workout-running-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin-top: $space-sm;
  color: $text-1;
  font-size: $font-cap;
  font-weight: 600;
}
.workout-countdown { color: $color-primary; font-size: $font-num-md; font-variant-numeric: tabular-nums; }
.workout-progress-track {
  height: 12rpx;
  margin-top: $space-xs;
  overflow: hidden;
  border-radius: $radius-pill;
  background: $color-primary-soft;
}
.workout-progress-bar {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, $color-primary-light, $color-primary);
  transition: width 0.4s linear;
}
.workout-metrics { display: flex; margin-top: $space-sm; }
.workout-metric { flex: 1; display: flex; flex-direction: column; align-items: center; gap: $space-3xs; }
.workout-metric + .workout-metric { border-left: 2rpx solid $divider; }
.workout-metric-value { color: $color-primary; font-size: $font-h2; font-weight: 700; }
.workout-metric-label { color: $text-3; font-size: $font-xs; }
.workout-running-note { margin-top: $space-xs; color: $text-3; font-size: $font-sm; text-align: center; }
.workout-controls { display: flex; gap: $space-xs; margin-top: $space-xs; }
.workout-ctrl {
  flex: 1;
  padding: $space-xs 0;
  border-radius: $radius-sm;
  text-align: center;
  background: $color-tag-bg;
  color: $text-2;
  font-size: $font-cap;
  font-weight: 600;
}
.workout-ctrl-primary { background: $color-primary; color: $color-surface; }
.workout-ctrl-danger { background: $danger-bg; color: $danger-text; }
.workout-save-retry { margin-top: $space-sm; }
.retry-btn {
  display: inline-block;
  margin-top: $space-xs;
  padding: $space-2xs $space-sm;
  border-radius: $radius-pill;
  background: $color-primary;
  color: $color-surface;
  font-size: $font-cap;
  font-weight: 600;
}

.workout-complete {
  display: flex;
  align-items: center;
  gap: $space-xs;
  margin-top: $space-sm;
  padding: $space-xs;
  border-radius: $radius-sm;
  background: $color-primary-bg;
}
.workout-complete-mark {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 52rpx;
  height: 52rpx;
  border-radius: $radius-round;
  background: $color-surface;
  color: $color-primary;
  font-size: $font-h2;
  font-weight: 700;
}
.workout-complete-copy { display: flex; flex: 1; flex-direction: column; min-width: 0; gap: $space-3xs; }
.workout-complete-title { color: $text-1; font-size: $font-cap; font-weight: 600; }
.workout-complete-detail { color: $text-3; font-size: $font-sm; }
.workout-complete-status { flex: none; color: $color-primary; font-size: $font-sm; }

/* 心绪 + 感悟：独立白卡 */
.form-card { padding: $space-card; border-radius: $radius-lg; background: $color-surface; box-shadow: $shadow-card; }
.form-divider { height: 2rpx; background: $divider; margin: $space-sm 0; }
.feel-label { font-size: $font-h2; font-weight: 600; color: $text-1; }
.feel-label .optional { font-size: $font-cap; color: $text-3; font-weight: 400; }
.feel-input {
  width: 100%;
  box-sizing: border-box;
  min-height: 200rpx;
  margin-top: $space-sm;
  border: 2rpx solid $divider;
  border-radius: $radius-md;
  padding: $space-sm;
  font-size: $font-body;
  color: $text-1;
  background: $color-surface;
}
.feel-input__placeholder { color: $text-3; }
.feel-counter { text-align: right; font-size: $font-cap; color: $text-3; margin-top: $space-2xs; }
</style>
