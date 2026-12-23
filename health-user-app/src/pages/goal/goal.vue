<template>
  <view class="goal-page">
    <view class="page-glow"></view>
    <!-- 当前目标 -->
    <view class="card">
      <view class="card-head">
        <text class="card-title">🎯 当前目标</text>
        <text class="refresh-link" @click="reloadAll">刷新</text>
      </view>

      <view v-if="currentError" class="error-bar">
        <text class="error-text">{{ currentError }}</text>
        <text class="error-retry" @click="loadCurrent">重试</text>
      </view>

      <template v-else-if="current">
        <view class="goal-type">{{ goalTypeName(current.goalType) }}</view>
        <view class="goal-period">当前周期：{{ current.periodStart }} 至 {{ current.periodEnd }}</view>

        <view class="goal-stats">
          <view class="stat-item">
            <text class="stat-label">目标值</text>
            <text class="stat-value">{{ current.targetValue }}<text class="stat-unit">{{ unitOf(current.goalType) }}</text></text>
          </view>
          <view class="stat-item">
            <text class="stat-label">当前完成</text>
            <text class="stat-value stat-value--green">{{ current.currentValue }}<text class="stat-unit">{{ unitOf(current.goalType) }}</text></text>
          </view>
          <view class="stat-item">
            <text class="stat-label">剩余</text>
            <text class="stat-value">{{ current.remainingValue }}<text class="stat-unit">{{ unitOf(current.goalType) }}</text></text>
          </view>
          <view class="stat-item">
            <text class="stat-label">完成度</text>
            <text class="stat-value stat-value--accent">{{ current.progressPercent }}<text class="stat-unit">%</text></text>
          </view>
        </view>

        <view class="progress-track">
          <view
            class="progress-bar"
            :class="{ reached: current.progressPercent >= 100 }"
            :style="{ width: Math.min(current.progressPercent, 100) + '%' }"
          />
        </view>

        <view v-if="current.progressPercent >= 100" class="goal-reached">
          本周期目标数值已达成，目标状态仍为进行中，周期结束后自动结算。
        </view>
        <view v-else class="goal-hint">
          再完成 {{ current.remainingValue }} {{ unitOf(current.goalType) }}即可达成当前周期目标。
        </view>

        <view class="goal-actions">
          <view class="action-btn action-btn--edit" hover-class="action-btn--hover" :hover-stay-time="80" @click="openEdit">✏️ 修改目标值</view>
          <view class="action-btn action-btn--cancel" hover-class="action-btn--hover" :hover-stay-time="80" @click="handleCancel">{{ cancelling ? '取消中…' : '取消目标' }}</view>
        </view>
      </template>

      <empty-guide
        v-else-if="!loadingCurrent && !currentError"
        title="还没有进行中的目标"
        desc="设一个小目标，慢慢靠近更好的自己"
        button-text="创建目标"
        @tap="openCreate"
      />
    </view>

    <!-- 目标建议 -->
    <view class="section-head suggest-head">
      <view>
        <text class="section-title">目标建议</text>
        <text class="section-hint">选一个适合你的目标，一键采用</text>
      </view>
      <text class="suggest-badge">推荐</text>
    </view>

    <view class="suggest-grid">
      <view
        v-for="item in goalSuggestions"
        :key="item.key"
        class="card suggest-card"
        :class="{ adopted: isAdopted(item) }"
      >
        <view class="suggest-top">
          <view class="suggest-icon">{{ item.icon }}</view>
          <view v-if="item.tag" class="suggest-tag">{{ item.tag }}</view>
        </view>
        <view class="suggest-name">{{ item.name }}</view>
        <view class="suggest-value">{{ item.targetValue }}<text class="suggest-unit">{{ unitOf(item.goalType) }}</text></view>
        <view class="suggest-desc">{{ item.desc }}</view>
        <wd-button
          size="small"
          :type="isAdopted(item) ? 'success' : 'primary'"
          block
          :disabled="isAdopted(item) || adoptingKey === item.key"
          @click="adoptSuggestion(item)"
        >
          {{ adoptingKey === item.key ? '采用中…' : (isAdopted(item) ? '已采用' : '采用') }}
        </wd-button>
      </view>
    </view>

    <!-- 历史目标 -->
    <view class="section-head">
      <text class="section-title">历史目标</text>
      <text class="section-hint">已结束或已取消，最终完成值不再变化</text>
    </view>

    <view v-if="historyError" class="error-bar">
      <text class="error-text">{{ historyError }}</text>
      <text class="error-retry" @click="reloadAll">重试</text>
    </view>

    <view v-if="history.length">
      <view v-for="row in history" :key="row.id" class="card history-card">
        <view class="history-head">
          <text class="history-type">{{ goalTypeName(row.goalType) }}</text>
          <text class="status-tag" :class="row.status">{{ statusName(row.status) }}</text>
        </view>
        <view class="history-period">{{ row.periodStart }} 至 {{ row.periodEnd }}</view>
        <view class="history-metrics">
          <text>目标 {{ row.targetValue }} {{ unitOf(row.goalType) }}</text>
          <text>
            最终完成
            {{ row.finalValue !== null && row.finalValue !== undefined ? `${row.finalValue} ${unitOf(row.goalType)}` : '—' }}
          </text>
        </view>
        <view class="history-time">结束时间：{{ formatDateTime(row.finishedAt) }}</view>
      </view>
      <view class="load-more">{{ historyFinished ? '没有更多了' : '上拉加载更多' }}</view>
    </view>
    <view v-else-if="!loadingHistory && !historyError" class="empty-state">还没有历史目标</view>

    <!-- 创建目标 -->
    <wd-popup v-model="createOpen" position="bottom" custom-style="border-radius: 24rpx 24rpx 0 0;" @close="resetCreateForm">
      <view class="form-panel">
        <view class="panel-title">创建运动目标</view>
        <view class="field-label">目标类型</view>
        <view class="type-options">
          <view
            class="type-option"
            :class="{ active: createForm.goalType === 'WEEKLY_COUNT' }"
            @click="selectGoalType('WEEKLY_COUNT')"
          >
            <view class="option-name">每周运动次数</view>
            <view class="option-desc">自然周（周一至周日）</view>
          </view>
          <view
            class="type-option"
            :class="{ active: createForm.goalType === 'MONTHLY_DURATION' }"
            @click="selectGoalType('MONTHLY_DURATION')"
          >
            <view class="option-name">每月运动时长</view>
            <view class="option-desc">自然月</view>
          </view>
        </view>
        <view class="field-label">目标值（{{ unitOf(createForm.goalType) || '—' }}）</view>
        <input v-model="createTargetText" class="field-input" type="number" placeholder="1-9999 的整数" />
        <view class="panel-tip">周期由系统按自然周或自然月自动生成，周期内已有的运动记录也会计入进度。</view>
        <wd-button type="primary" block :loading="submitting" @click="submitCreate">保 存</wd-button>
      </view>
    </wd-popup>

    <!-- 修改目标值 -->
    <wd-popup v-model="editOpen" position="bottom" custom-style="border-radius: 24rpx 24rpx 0 0;" @close="resetEditForm">
      <view class="form-panel">
        <view class="panel-title">修改目标值</view>
        <view class="field-label">目标类型</view>
        <view class="readonly-value">{{ current ? goalTypeName(current.goalType) : '—' }}</view>
        <view class="field-label">目标值（{{ current ? unitOf(current.goalType) : '' }}）</view>
        <input v-model="editTargetText" class="field-input" type="number" placeholder="1-9999 的整数" />
        <view class="panel-tip">只能修改目标值，目标类型和周期不可修改。</view>
        <wd-button type="primary" block :loading="submitting" @click="submitEdit">保 存</wd-button>
      </view>
    </wd-popup>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { cancelGoal, createGoal, getCurrentGoal, getGoalHistory, updateGoal } from '@/api/goal'
import { formatDateTime } from '@/utils/date'
import { ensureLogin } from '@/utils/guard'
import { BRAND_PRIMARY, DANGER_CONFIRM } from '@/utils/theme'

const GOAL_TYPES = {
  WEEKLY_COUNT: { name: '每周运动次数', unit: '次' },
  MONTHLY_DURATION: { name: '每月运动时长', unit: '分钟' }
}

const STATUS = {
  ACHIEVED: { name: '已达成' },
  NOT_ACHIEVED: { name: '未达成' },
  CANCELLED: { name: '已取消' }
}

function goalTypeName(goalType) {
  return GOAL_TYPES[goalType]?.name || goalType || '—'
}

function unitOf(goalType) {
  return GOAL_TYPES[goalType]?.unit || ''
}

function statusName(status) {
  return STATUS[status]?.name || status || '—'
}

/* ===== 当前目标 ===== */
const loadingCurrent = ref(false)
const currentError = ref('')
const current = ref(null)
let currentSeq = 0

async function loadCurrent() {
  const seq = ++currentSeq
  loadingCurrent.value = true
  currentError.value = ''
  try {
    const result = await getCurrentGoal()
    if (seq !== currentSeq) return
    current.value = result.data || null
  } catch (error) {
    if (seq !== currentSeq) return
    current.value = null
    currentError.value = error?.message || '当前目标加载失败，请点击重试'
  } finally {
    if (seq === currentSeq) {
      loadingCurrent.value = false
    }
  }
}

/* ===== 历史目标 ===== */
const loadingHistory = ref(false)
const historyError = ref('')
const history = ref([])
const historyTotal = ref(0)
const pageNum = ref(1)
const PAGE_SIZE = 10
let historySeq = 0
const historyFinished = computed(() => history.value.length >= historyTotal.value)

async function loadHistory(append = false) {
  const seq = ++historySeq
  const requestedPage = pageNum.value
  loadingHistory.value = true
  historyError.value = ''
  try {
    const result = await getGoalHistory({ pageNum: requestedPage, pageSize: PAGE_SIZE })
    if (seq !== historySeq) return
    const rows = result.rows || []
    history.value = append ? history.value.concat(rows) : rows
    historyTotal.value = result.total || 0
  } catch (error) {
    if (seq !== historySeq) return
    if (append && pageNum.value === requestedPage) {
      pageNum.value = Math.max(1, requestedPage - 1)
    } else if (!append) {
      history.value = []
      historyTotal.value = 0
    }
    historyError.value = error?.message || '历史目标加载失败，请点击重试'
  } finally {
    if (seq === historySeq) {
      loadingHistory.value = false
    }
  }
}

async function reloadAll() {
  await loadCurrent()
  pageNum.value = 1
  await loadHistory()
}

/* ===== 创建 ===== */
const createOpen = ref(false)
const submitting = ref(false)
const createForm = reactive({ goalType: '', targetValue: 1 })
const createTargetText = ref('1')

function validTarget(text) {
  const value = Number(text)
  return text !== '' && Number.isInteger(value) && value >= 1 && value <= 9999
}

function selectGoalType(goalType) {
  createForm.goalType = goalType
  createForm.targetValue = goalType === 'MONTHLY_DURATION' ? 600 : 3
  createTargetText.value = String(createForm.targetValue)
}

function resetCreateForm() {
  createForm.goalType = ''
  createForm.targetValue = 1
  createTargetText.value = '1'
  submitting.value = false
}

function openCreate() {
  resetCreateForm()
  createOpen.value = true
}

async function submitCreate() {
  if (submitting.value) return
  if (!createForm.goalType) {
    uni.showToast({ title: '请选择目标类型', icon: 'none' })
    return
  }
  if (!validTarget(createTargetText.value)) {
    uni.showToast({ title: '目标值必须为 1-9999 的整数', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    await createGoal({ goalType: createForm.goalType, targetValue: Number(createTargetText.value) })
    uni.showToast({ title: '目标创建成功', icon: 'success' })
    createOpen.value = false
    await reloadAll()
  } catch (error) {
    // 具体错误信息已由请求层提示
  } finally {
    submitting.value = false
  }
}

/* ===== 修改目标值 ===== */
const editOpen = ref(false)
const editTargetText = ref('1')

function resetEditForm() {
  editTargetText.value = '1'
  submitting.value = false
}

function openEdit() {
  if (!current.value) return
  editTargetText.value = String(current.value.targetValue)
  editOpen.value = true
}

async function submitEdit() {
  if (submitting.value || !current.value) return
  if (!validTarget(editTargetText.value)) {
    uni.showToast({ title: '目标值必须为 1-9999 的整数', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    await updateGoal(current.value.id, { targetValue: Number(editTargetText.value) })
    uni.showToast({ title: '目标值已修改', icon: 'success' })
    editOpen.value = false
    await loadCurrent()
  } catch (error) {
    // 具体错误信息已由请求层提示
  } finally {
    submitting.value = false
  }
}

/* ===== 目标建议 ===== */
const GOAL_SUGGESTIONS = [
  { key: 'weekly-3', icon: '🌱', goalType: 'WEEKLY_COUNT', targetValue: 3, name: '轻松起步', desc: '每周运动 3 次，养成习惯', tag: '入门' },
  { key: 'weekly-5', icon: '🏃', goalType: 'WEEKLY_COUNT', targetValue: 5, name: '规律运动', desc: '每周运动 5 次，保持节奏', tag: '进阶' },
  { key: 'duration-300', icon: '⏱️', goalType: 'MONTHLY_DURATION', targetValue: 300, name: '每月 300 分钟', desc: '每月累计运动 300 分钟，约每天 10 分钟', tag: '入门' },
  { key: 'duration-600', icon: '💪', goalType: 'MONTHLY_DURATION', targetValue: 600, name: '每月 600 分钟', desc: '每月累计运动 600 分钟，约每天 20 分钟', tag: '进阶' },
  { key: 'duration-1200', icon: '🏆', goalType: 'MONTHLY_DURATION', targetValue: 1200, name: '每月 1200 分钟', desc: '每月累计运动 1200 分钟，约每天 40 分钟', tag: '挑战' }
]
const goalSuggestions = GOAL_SUGGESTIONS
const adoptingKey = ref('')

function isAdopted(item) {
  return Boolean(current.value)
    && current.value.goalType === item.goalType
    && Number(current.value.targetValue) === item.targetValue
}

async function applySuggestion(item, replacing) {
  adoptingKey.value = item.key
  try {
    if (replacing) {
      await cancelGoal(current.value.id)
    }
    await createGoal({ goalType: item.goalType, targetValue: item.targetValue })
    uni.showToast({ title: '目标已采用', icon: 'success' })
    await reloadAll()
  } catch (error) {
    // 失败提示由请求层给出；刷新以同步当前真实状态
    await reloadAll()
  } finally {
    adoptingKey.value = ''
  }
}

function adoptSuggestion(item) {
  if (adoptingKey.value || isAdopted(item)) return
  const replacing = Boolean(current.value)
  if (!replacing) {
    applySuggestion(item, false)
    return
  }
  uni.showModal({
    title: '采用该建议',
    content: `采用后将取消当前「${goalTypeName(current.value.goalType)} ${current.value.targetValue}${unitOf(current.value.goalType)}」，并创建「${item.name}」（${item.targetValue} ${unitOf(item.goalType)}），确定吗？`,
    confirmText: '确定采用',
    cancelText: '再想想',
    confirmColor: BRAND_PRIMARY,
    success: res => {
      if (res.confirm) applySuggestion(item, true)
    }
  })
}

/* ===== 取消目标 ===== */
const cancelling = ref(false)

function handleCancel() {
  if (!current.value || cancelling.value) return
  const goal = current.value
  uni.showModal({
    title: '取消目标确认',
    content: `确定取消当前「${goalTypeName(goal.goalType)}」目标吗？取消后会记录当前完成值并进入历史目标。`,
    confirmText: '取消目标',
    cancelText: '保留',
    confirmColor: DANGER_CONFIRM,
    success: async res => {
      if (!res.confirm) return
      cancelling.value = true
      try {
        await cancelGoal(goal.id)
        uni.showToast({ title: '目标已取消', icon: 'success' })
        await reloadAll()
      } catch (error) {
        // 失败提示由请求层给出
      } finally {
        cancelling.value = false
      }
    }
  })
}

onShow(async () => {
  if (!(await ensureLogin())) return
  reloadAll()
})

onReachBottom(() => {
  if (loadingHistory.value || historyFinished.value) return
  pageNum.value += 1
  loadHistory(true)
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.goal-page {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
  padding-bottom: calc(#{$space-module} + env(safe-area-inset-bottom));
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

.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin: 20rpx $space-page;
  padding: 20rpx $space-sm;
  border-radius: $radius-md;
  background: $color-error-bg;
}
.error-text {
  flex: 1;
  font-size: 26rpx;
  color: $color-error;
}
.error-retry {
  flex: none;
  padding: $space-2xs $space-sm;
  border: 1rpx solid $color-error;
  border-radius: $radius-pill;
  font-size: $font-cap;
  color: $color-error;
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.refresh-link {
  font-size: $font-cap;
  color: $color-primary;
}

.goal-type {
  font-size: 36rpx;
  font-weight: 700;
  margin-top: 8rpx;
  color: $text-1;
}

.goal-period {
  font-size: $font-cap;
  color: $text-3;
  margin: 12rpx 0 $space-sm;
}

.goal-stats {
  display: flex;
  flex-wrap: wrap;
  gap: $space-xs;
  margin-bottom: $space-sm;
}

.stat-item {
  width: calc(50% - 8rpx);
  box-sizing: border-box;
  background: $color-primary-bg;
  border: none;
  border-radius: $radius-md;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: $font-sm;
  color: $text-3;
}

.stat-value {
  font-size: $font-num-md;
  font-weight: 700;
  margin-top: 8rpx;
  color: $text-1;
}
/* 当前完成绿色 / 完成度橘色，与统计页目标卡同语言 */
.stat-value--green { color: $color-primary; }
.stat-value--accent { color: $color-accent-deep; }

.stat-unit {
  font-size: $font-sm;
  font-weight: 400;
  color: $text-3;
  margin-left: 6rpx;
}

.progress-track {
  height: 20rpx;
  border-radius: $radius-pill;
  background: $color-primary-soft;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: $radius-pill;
  background: linear-gradient(90deg, $color-primary-light, $color-primary);
  transition: width 0.4s ease;
  transform-origin: left center;
  animation: progressGrow 0.8s cubic-bezier(0.25, 0.8, 0.4, 1) backwards;

  &.reached {
    background: $color-primary;
  }
}

@keyframes progressGrow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

.goal-reached {
  margin-top: 20rpx;
  font-size: $font-cap;
  color: $color-primary;
}

.goal-hint {
  margin-top: 20rpx;
  font-size: $font-cap;
  color: $text-3;
}

.goal-actions {
  display: flex;
  gap: $space-xs;
  margin-top: 28rpx;
}
/* 胶囊操作按钮：修改=实心绿，取消=浅红底 */
.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 76rpx;
  border-radius: $radius-pill;
  font-size: $font-body;
  font-weight: 600;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.action-btn--hover { transform: scale(0.97); opacity: 0.85; }
.action-btn--edit { background: $color-primary; color: $color-surface; }
.action-btn--cancel { background: $danger-bg; color: $danger-text; }

.section-head {
  margin: $space-card $space-page 8rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $text-1;
}

.section-hint {
  display: block;
  font-size: $font-sm;
  color: $text-3;
  margin-top: 8rpx;
}

.history-card {
  margin: 20rpx $space-page;
}

.history-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.history-type {
  font-size: 28rpx;
  font-weight: 600;
  color: $text-1;
}

.status-tag {
  font-size: $font-sm;
  border-radius: $radius-2xs;
  padding: 4rpx $space-xs;

  &.ACHIEVED {
    color: $color-primary;
    background: $color-primary-bg;
  }

  &.NOT_ACHIEVED {
    color: $color-accent-deep;
    background: $color-accent-soft;
  }

  &.CANCELLED {
    color: $text-3;
    background: $color-disabled-bg;
  }
}

.history-period {
  font-size: $font-cap;
  color: $text-3;
  margin: 12rpx 0;
}

.history-metrics {
  display: flex;
  gap: 40rpx;
  font-size: 26rpx;
  color: $text-2;
}

.history-time {
  font-size: $font-sm;
  color: $text-3;
  margin-top: 12rpx;
}

.form-panel {
  padding: 40rpx 36rpx calc(40rpx + env(safe-area-inset-bottom));
}

.panel-title {
  font-size: $font-h2;
  font-weight: 700;
  margin-bottom: 28rpx;
  color: $text-1;
}

.field-label {
  font-size: 26rpx;
  color: $text-2;
  margin: $space-sm 0 $space-xs;
}

.type-options {
  display: flex;
  gap: $space-xs;
}

.type-option {
  flex: 1;
  border: 2rpx solid $color-input-border;
  border-radius: $radius-md;
  padding: $space-sm;

  &.active {
    border-color: $color-primary;
    background: $color-primary-bg;
  }
}

.option-name {
  font-size: 28rpx;
  font-weight: 600;
  color: $text-1;
}

.option-desc {
  font-size: $font-sm;
  color: $text-3;
  margin-top: 8rpx;
}

.field-input {
  height: 88rpx;
  background: $color-input-bg;
  border: 1rpx solid $color-input-border;
  border-radius: $radius-md;
  padding: 0 $space-sm;
  font-size: 28rpx;
  color: $text-1;
}

.readonly-value {
  font-size: 28rpx;
  color: $text-1;
}

.panel-tip {
  font-size: $font-sm;
  color: $text-3;
  line-height: 1.6;
  margin: 20rpx 0 28rpx;
}

/* 目标建议 */
.suggest-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
}
.suggest-badge {
  flex: none;
  padding: 6rpx 18rpx;
  border-radius: $radius-pill;
  background: $color-primary-bg;
  color: $color-primary;
  font-size: $font-xs;
  font-weight: 600;
}
.suggest-grid {
  display: flex;
  flex-direction: column;
  gap: $space-xs;
  margin: 0 $space-page;
}
.suggest-card {
  margin: 0;
  padding: $space-sm;
  border: 1rpx solid $divider;
  border-radius: $radius-lg;
  box-shadow: $shadow-card;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.suggest-card.adopted {
  border-color: $color-primary-border;
  background: $color-primary-bg;
}
.suggest-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.suggest-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  border-radius: $radius-md;
  background: $color-primary-bg;
  font-size: 28rpx;
  line-height: 1;
}
.suggest-card.adopted .suggest-icon {
  background: $color-primary;
  color: $color-surface;
}
.suggest-tag {
  padding: 4rpx $space-xs;
  border-radius: $radius-2xs;
  background: $color-tag-bg;
  color: $text-3;
  font-size: $font-xs;
}
.suggest-name {
  margin-top: $space-xs;
  font-size: 28rpx;
  font-weight: 650;
  color: $text-1;
}
.suggest-value {
  margin-top: 6rpx;
  font-size: 34rpx;
  font-weight: 700;
  color: $color-primary;
}
.suggest-unit {
  margin-left: 6rpx;
  font-size: $font-sm;
  font-weight: 400;
  color: $text-3;
}
.suggest-desc {
  margin: 8rpx 0 20rpx;
  font-size: $font-sm;
  line-height: 1.5;
  color: $text-3;
}
</style>