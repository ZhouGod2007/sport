<template>
  <view class="page">
    <!-- 说明卡：先把「能改什么、停用有什么影响」讲清楚，避免误操作 -->
    <view class="notice">
      <view class="notice__title">自定义运动类型</view>
      <view class="notice__text">这里只管理你自己添加的类型，系统内置类型不可修改。停用后不会出现在新增记录的选项中，已有的历史记录不受影响。</view>
    </view>

    <!-- 新增 -->
    <view class="card add-card">
      <view class="add-row">
        <input
          v-model="newName"
          class="field-input"
          maxlength="50"
          placeholder="输入新的运动类型名称"
          placeholder-class="input-placeholder"
          @confirm="handleAdd"
        />
        <view
          class="btn-add"
          :class="{ 'btn-add--disabled': !newName.trim() || adding }"
          hover-class="btn-add--hover"
          :hover-stay-time="80"
          @tap="handleAdd"
        >{{ adding ? '添加中' : '添加' }}</view>
      </view>
    </view>

    <!-- 列表 -->
    <view v-if="list.length" class="card list-card">
      <view v-for="item in list" :key="item.id" class="type-row">
        <!-- 编辑态：行内改名，避免依赖弹窗输入框能力 -->
        <template v-if="editingId === item.id">
          <input
            v-model="editingName"
            class="field-input field-input--flex"
            maxlength="50"
            placeholder="输入新的名称"
            placeholder-class="input-placeholder"
            @confirm="submitRename(item)"
          />
          <view class="row-btn row-btn--primary" hover-class="row-btn--hover" :hover-stay-time="80" @tap="submitRename(item)">保存</view>
          <view class="row-btn" hover-class="row-btn--hover" :hover-stay-time="80" @tap="cancelRename">取消</view>
        </template>

        <!-- 常态 -->
        <template v-else>
          <view class="type-row__main">
            <text class="type-row__name" :class="{ 'type-row__name--disabled': item.status !== 'ENABLED' }">{{ item.name }}</text>
            <text class="tag-status" :class="item.status === 'ENABLED' ? 'tag-status--green' : 'tag-status--gray'">{{ item.status === 'ENABLED' ? '启用中' : '已停用' }}</text>
          </view>
          <view class="row-btn" hover-class="row-btn--hover" :hover-stay-time="80" @tap="startRename(item)">改名</view>
          <view
            class="row-btn"
            :class="item.status === 'ENABLED' ? 'row-btn--danger' : 'row-btn--primary'"
            hover-class="row-btn--hover"
            :hover-stay-time="80"
            @tap="toggleStatus(item)"
          >{{ item.status === 'ENABLED' ? '停用' : '启用' }}</view>
        </template>
      </view>
    </view>

    <view v-else-if="loaded" class="empty">
      <view class="empty__title">还没有自定义运动类型</view>
      <view class="empty__text">在上方输入名称即可添加，添加后会出现在运动记录的类型选项中。</view>
    </view>
  </view>
</template>

<script setup>
/**
 * 运动类型管理页（pages/settings/types）。
 * 接口：GET /user/exercise-types/mine（本人全部自定义类型，含已停用）、
 *       POST /user/exercise-types（新增）、PUT /user/exercise-types/{id}（改名）、
 *       PUT /user/exercise-types/{id}/status（启停用）。
 * 约束：只能操作本人自定义类型；不提供物理删除（历史运动记录仍引用类型）。
 */
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { ensureLogin } from '@/utils/guard'
import {
  addCustomExerciseType,
  changeMyExerciseTypeStatus,
  getMyExerciseTypes,
  updateMyExerciseType
} from '@/api/exercise'
import { BRAND_PRIMARY, DANGER_CONFIRM } from '@/utils/theme'

const list = ref([])
const loaded = ref(false)
const newName = ref('')
const adding = ref(false)
const editingId = ref(null)
const editingName = ref('')

async function loadList() {
  try {
    const result = await getMyExerciseTypes()
    list.value = Array.isArray(result?.data) ? result.data : []
  } catch (error) {
    list.value = []
  } finally {
    loaded.value = true
  }
}

async function handleAdd() {
  const name = newName.value.trim()
  if (!name || adding.value) return
  adding.value = true
  try {
    await addCustomExerciseType({ name })
    newName.value = ''
    uni.showToast({ title: '已添加', icon: 'success' })
    await loadList()
  } catch (error) {
    // 请求层已提示（如「你已经添加过这个运动类型」）
  } finally {
    adding.value = false
  }
}

function startRename(item) {
  editingId.value = item.id
  editingName.value = item.name
}

function cancelRename() {
  editingId.value = null
  editingName.value = ''
}

async function submitRename(item) {
  const name = editingName.value.trim()
  if (!name) {
    uni.showToast({ title: '名称不能为空', icon: 'none' })
    return
  }
  if (name === item.name) {
    cancelRename()
    return
  }
  try {
    await updateMyExerciseType(item.id, { name })
    uni.showToast({ title: '已修改', icon: 'success' })
    cancelRename()
    await loadList()
  } catch (error) {
    // 请求层已提示具体原因
  }
}

function toggleStatus(item) {
  const enabled = item.status === 'ENABLED'
  uni.showModal({
    title: enabled ? '停用类型' : '启用类型',
    content: enabled
      ? `停用后「${item.name}」不会出现在新增记录的选项中，历史记录不受影响。`
      : `启用后「${item.name}」会重新出现在新增记录的选项中。`,
    confirmText: enabled ? '停用' : '启用',
    confirmColor: enabled ? DANGER_CONFIRM : BRAND_PRIMARY,
    success: async res => {
      if (!res.confirm) return
      try {
        await changeMyExerciseTypeStatus(item.id, enabled ? 'DISABLED' : 'ENABLED')
        uni.showToast({ title: enabled ? '已停用' : '已启用', icon: 'success' })
        await loadList()
      } catch (error) {
        // 请求层已提示具体原因
      }
    }
  })
}

onShow(async () => {
  const ok = await ensureLogin()
  if (!ok) return
  await loadList()
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  box-sizing: border-box;
  padding: $space-sm $space-page calc(#{$space-module} + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, $color-bg-top 0%, $color-bg-bottom 40%);
}

/* 说明卡：浅奶绿底 + 白色内描边，与全局卡片质感一致 */
.notice {
  padding: $space-card;
  border: 2rpx solid $color-surface-border;
  border-radius: $radius-lg;
  background: $color-primary-bg;
  box-shadow: $shadow-card;
  animation: fadeUp 0.5s ease backwards;
}
.notice__title {
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.notice__text {
  margin-top: $space-2xs;
  font-size: $font-cap;
  line-height: 1.7;
  color: $text-2;
}

.card {
  margin-top: $space-module;
  padding: $space-card;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
  animation: fadeUp 0.5s ease backwards;
  animation-delay: 0.08s;
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}

.add-row {
  display: flex;
  align-items: center;
  gap: $space-xs;
}
.field-input {
  flex: 1;
  min-width: 0;
  height: 88rpx;
  padding: 0 $space-sm;
  box-sizing: border-box;
  border: 2rpx solid $color-input-border;
  border-radius: $radius-md;
  background: $color-input-bg;
  font-size: $font-body;
  color: $text-1;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.field-input--flex { flex: 1; }
.input-placeholder { color: $text-3; }

.btn-add {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 160rpx;
  height: 88rpx;
  border-radius: $radius-md;
  background: $gradient-btn;
  box-shadow: $shadow-btn;
  font-size: $font-body;
  font-weight: 600;
  color: $color-surface;
  transition: transform 0.15s ease;
}
.btn-add--hover { transform: scale(0.97); }
.btn-add--disabled {
  background: $color-btn-disabled;
  box-shadow: none;
  color: $text-3;
}

/* 列表行 */
.list-card { padding: 0 $space-card; }
.type-row {
  display: flex;
  align-items: center;
  gap: $space-xs;
  padding: $space-sm 0;
}
.type-row:not(:last-child) { border-bottom: 2rpx solid $divider; }
.type-row__main {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  gap: $space-2xs;
}
.type-row__name {
  overflow: hidden;
  font-size: $font-body;
  font-weight: 500;
  color: $text-1;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.type-row__name--disabled { color: $text-disabled; }

.tag-status {
  flex: none;
  padding: $space-3xs $space-xs;
  border-radius: $radius-sm;
  font-size: $font-sm;
}
.tag-status--gray { background: $color-tag-bg; color: $text-3; }
.tag-status--green { background: $color-primary-bg; color: $color-primary; }

.row-btn {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  min-width: 96rpx;
  height: 56rpx;
  padding: 0 $space-xs;
  box-sizing: border-box;
  border-radius: $radius-sm;
  background: $color-tag-bg;
  font-size: $font-cap;
  color: $text-2;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.row-btn--hover { transform: scale(0.96); opacity: 0.85; }
.row-btn--primary { background: $color-primary-bg; color: $color-primary; }
.row-btn--danger { background: $danger-bg; color: $danger-text; }

.empty {
  margin-top: $space-module;
  padding: $space-module $space-card;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
  text-align: center;
}
.empty__title {
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.empty__text {
  margin-top: $space-2xs;
  font-size: $font-cap;
  line-height: 1.7;
  color: $text-3;
}
</style>
