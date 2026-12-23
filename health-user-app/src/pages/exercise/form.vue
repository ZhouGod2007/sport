<template>
  <view class="form-page">
    <view class="card">
      <view class="card-title">{{ form.id ? '修改运动记录' : '新增运动记录' }}</view>

      <view class="field">
        <view class="field-label">运动类型</view>
        <view v-if="typesLoading" class="types-state">正在加载运动类型…</view>
        <view v-else-if="typeError" class="types-state types-error">
          <text>{{ typeError }}</text>
          <text class="types-retry" @click="loadTypes">重试</text>
        </view>
        <view v-else-if="!formTypes.length" class="types-state">暂无启用的运动类型，请稍后重试或联系管理员。</view>
        <view v-else class="type-chips">
          <view
            v-for="type in formTypes"
            :key="type.id"
            class="chip"
            :class="{ active: form.exerciseTypeId === type.id }"
            @click="form.exerciseTypeId = type.id"
          >
            {{ type.status === 'DISABLED' ? `${type.name}（已停用）` : type.name }}
          </view>
        </view>
        <view class="custom-type-actions">
          <text class="custom-type-toggle" @click="showCustomTypeForm = !showCustomTypeForm">＋ 添加自定义运动</text>
        </view>
        <view v-if="showCustomTypeForm" class="custom-type-form">
          <input
            v-model="customTypeName"
            class="custom-type-input"
            maxlength="50"
            placeholder="输入运动名称，例如瑜伽"
          />
          <view class="custom-type-buttons">
            <wd-button size="small" type="primary" :loading="addingType" @click="addCustomType">添加并选择</wd-button>
            <wd-button size="small" plain :disabled="addingType" @click="showCustomTypeForm = false">取消</wd-button>
          </view>
        </view>
      </view>

      <view class="field">
        <view class="field-label">运动日期</view>
        <picker mode="date" :value="form.exerciseDate" :end="todayStr()" @change="event => (form.exerciseDate = event.detail.value)">
          <view class="picker-value">{{ form.exerciseDate || '选择运动日期' }}</view>
        </picker>
      </view>

      <view class="field">
        <view class="field-label">时长（分钟，1-1440 的整数）</view>
        <input v-model="durationText" class="field-input" type="number" placeholder="例如 30" />
      </view>

      <view class="field">
        <view class="field-label">距离（公里，选填，最多两位小数）</view>
        <input v-model="distanceText" class="field-input" type="digit" placeholder="例如 3.5" />
      </view>

      <view class="field">
        <view class="field-label">备注（选填，最多255字）</view>
        <textarea v-model="form.remark" class="remark-input" maxlength="255" placeholder="记录一下这次运动的感受" />
      </view>

      <wd-button type="primary" size="large" block :loading="submitting" @click="submitForm">保 存</wd-button>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { addCustomExerciseType, addExerciseRecord, getExerciseRecord, getExerciseTypes, updateExerciseRecord } from '@/api/exercise'
import { todayStr } from '@/utils/date'
import { ensureLogin } from '@/utils/guard'

const types = ref([])
const typesLoading = ref(false)
const typeError = ref('')
const submitting = ref(false)
const addingType = ref(false)
const showCustomTypeForm = ref(false)
const customTypeName = ref('')
const durationText = ref('30')
const distanceText = ref('')
const originalType = ref(null)

const form = reactive({
  id: undefined,
  exerciseTypeId: '',
  exerciseDate: todayStr(),
  remark: ''
})

/** 表单类型：只给启用类型；编辑历史记录时额外保留其原停用类型，避免无法保存 */
const formTypes = computed(() => {
  const list = types.value.slice()
  if (form.id && form.exerciseTypeId && !list.some(type => type.id === form.exerciseTypeId)) {
    list.push({
      id: form.exerciseTypeId,
      name: originalType.value?.name || '已停用类型',
      status: 'DISABLED'
    })
  }
  return list
})

async function loadTypes() {
  typesLoading.value = true
  typeError.value = ''
  try {
    const result = await getExerciseTypes()
    if (!Array.isArray(result.data)) {
      throw new Error('运动类型接口返回格式异常')
    }
    types.value = result.data
  } catch (error) {
    types.value = []
    typeError.value = error?.message || '运动类型加载失败，请点击重试'
  } finally {
    typesLoading.value = false
  }
}

async function addCustomType() {
  const name = customTypeName.value.trim()
  if (!name) {
    uni.showToast({ title: '请输入运动名称', icon: 'none' })
    return
  }
  if (name.length > 50) {
    uni.showToast({ title: '运动名称不能超过50个字符', icon: 'none' })
    return
  }
  if (addingType.value) return
  addingType.value = true
  try {
    const result = await addCustomExerciseType({ name })
    const type = result.data
    types.value = [...types.value.filter(item => item.id !== type.id), type]
    form.exerciseTypeId = type.id
    customTypeName.value = ''
    showCustomTypeForm.value = false
    uni.showToast({ title: '已添加并选中', icon: 'success' })
  } catch (error) {
    // 请求层已显示具体错误。
  } finally {
    addingType.value = false
  }
}

async function loadRecord(id) {
  try {
    const result = await getExerciseRecord(id)
    const row = result.data
    form.id = row.id
    form.exerciseTypeId = row.exerciseTypeId
    form.exerciseDate = row.exerciseDate
    form.remark = row.remark || ''
    durationText.value = String(row.durationMin)
    distanceText.value = row.distanceKm === null || row.distanceKm === undefined ? '' : String(row.distanceKm)
    originalType.value = { name: row.exerciseTypeName, status: row.exerciseTypeStatus }
    uni.setNavigationBarTitle({ title: '修改运动记录' })
  } catch (error) {
    uni.navigateBack()
  }
}

function validate() {
  if (!form.exerciseTypeId) return '请选择运动类型'
  if (!form.exerciseDate) return '请选择运动日期'
  if (form.exerciseDate > todayStr()) return '运动日期不能晚于今天'
  const duration = Number(durationText.value)
  if (!durationText.value || !Number.isInteger(duration) || duration < 1 || duration > 1440) {
    return '运动时长必须为 1-1440 的整数分钟'
  }
  if (distanceText.value !== '') {
    const distance = Number(distanceText.value)
    if (!Number.isFinite(distance) || distance < 0) return '运动距离不能小于0'
    if ((distanceText.value.split('.')[1] || '').length > 2) return '运动距离最多保留两位小数'
    if (distance > 999999.99) return '运动距离不能超过999999.99公里'
  }
  return ''
}

async function submitForm() {
  if (submitting.value) return
  const message = validate()
  if (message) {
    uni.showToast({ title: message, icon: 'none' })
    return
  }
  const payload = {
    exerciseTypeId: form.exerciseTypeId,
    exerciseDate: form.exerciseDate,
    durationMin: Number(durationText.value),
    distanceKm: distanceText.value === '' ? null : Number(distanceText.value),
    remark: form.remark ? form.remark : null
  }
  submitting.value = true
  try {
    if (form.id) {
      await updateExerciseRecord(form.id, payload)
      uni.showToast({ title: '修改成功', icon: 'success' })
    } else {
      await addExerciseRecord(payload)
      uni.showToast({ title: '保存成功', icon: 'success' })
    }
    setTimeout(() => uni.navigateBack(), 600)
  } catch (error) {
    // 具体错误信息已由请求层提示
  } finally {
    submitting.value = false
  }
}

onLoad(async options => {
  if (!(await ensureLogin())) return
  if (!options?.id) {
    uni.showToast({ title: '请在今日页完成运动任务', icon: 'none' })
    uni.switchTab({ url: '/pages/checkin/index' })
    return
  }
  await loadTypes()
  await loadRecord(options.id)
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.form-page {
  padding-bottom: 60rpx;
}

.field {
  margin-bottom: 36rpx;
}

.field-label {
  font-size: 26rpx;
  color: $text-2;
  margin-bottom: $space-xs;
}

.type-chips {
  display: flex;
  flex-wrap: wrap;
  gap: $space-xs;
}

.types-state {
  display: flex;
  align-items: center;
  gap: 20rpx;
  min-height: 64rpx;
  color: $text-3;
  font-size: $font-cap;
}

.types-error {
  color: $color-error;
}

.types-retry {
  color: $color-primary;
  font-weight: 600;
}

.custom-type-actions {
  margin-top: 18rpx;
}

.custom-type-toggle {
  color: $color-primary;
  font-size: 26rpx;
}

.custom-type-form {
  margin-top: 18rpx;
}

.custom-type-input {
  height: 80rpx;
  padding: 0 $space-sm;
  background: $color-input-bg;
  border: 1rpx solid $color-input-border;
  border-radius: $radius-md;
  font-size: 26rpx;
  color: $text-1;
}

.custom-type-buttons {
  display: flex;
  gap: $space-xs;
  margin-top: $space-xs;
}

.chip {
  padding: 14rpx $space-card;
  border-radius: $radius-pill;
  background: $color-tag-bg;
  font-size: 26rpx;
  color: $text-2;

  &.active {
    background: $color-primary;
    color: $color-surface;
    font-weight: 600;
    box-shadow: $shadow-btn;
  }
}

.picker-value {
  height: 88rpx;
  line-height: 88rpx;
  background: $color-input-bg;
  border: 1rpx solid $color-input-border;
  border-radius: $radius-md;
  padding: 0 $space-sm;
  font-size: 28rpx;
  color: $text-1;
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

.remark-input {
  width: 100%;
  box-sizing: border-box;
  height: 180rpx;
  background: $color-input-bg;
  border: 1rpx solid $color-input-border;
  border-radius: $radius-md;
  padding: $space-sm;
  font-size: 26rpx;
  color: $text-1;
}
</style>
