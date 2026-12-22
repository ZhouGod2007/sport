<template>
  <view class="filter-panel">
    <view class="filter-caption">筛选运动记录</view>

    <view class="date-row">
      <picker mode="date" :value="startDate" :end="endLimit" @change="onDateChange('startDate', $event)">
        <view class="date-input" :class="{ 'date-input--placeholder': !startDate }">
          <text class="date-input__text">{{ startDate || '开始日期' }}</text>
          <view class="date-input__icon"></view>
        </view>
      </picker>
      <text class="date-sep">—</text>
      <picker mode="date" :value="endDate" :end="endLimit" @change="onDateChange('endDate', $event)">
        <view class="date-input" :class="{ 'date-input--placeholder': !endDate }">
          <text class="date-input__text">{{ endDate || '结束日期' }}</text>
          <view class="date-input__icon"></view>
        </view>
      </picker>
    </view>

    <view class="quick-row">
      <text
        v-for="item in quickOptions"
        :key="item.key"
        class="quick-chip"
        :class="{ 'quick-chip--active': activeQuick === item.key }"
        @tap="emit('quick', item.key)"
      >{{ item.label }}</text>
    </view>

    <scroll-view scroll-x class="tag-scroll" :show-scrollbar="false">
      <view class="tag-list">
      <view class="tag" :class="{ 'tag--active': !activeType }" @tap="emit('type', '')">全部</view>
      <view
        v-for="type in types"
        :key="type.id"
        class="tag"
        :class="{ 'tag--active': activeType === type.id }"
        @tap="emit('type', type.id)"
      >{{ type.status === 'DISABLED' ? `${type.name}（停用）` : type.name }}</view>
      </view>
    </scroll-view>

    <view class="filter-actions">
      <view class="btn-query" hover-class="btn-query--hover" :hover-stay-time="80" @tap="emit('query')">查询</view>
      <view class="btn-reset" hover-class="btn-reset--hover" :hover-stay-time="80" @tap="emit('reset')">重置</view>
    </view>
  </view>
</template>

<script setup>
/**
 * 筛选区（P0）：整体包进单卡片，日期整合一行，标签横向滚动，按钮主次分明。
 * props:
 *   startDate / endDate  起止日期字符串 YYYY-MM-DD
 *   endLimit  日期选择上限（通常传今天）
 *   activeType  当前选中的运动类型 id，'' 表示全部
 *   types  运动类型数组 [{ id, name, status }]
 *   activeQuick  当前生效的快捷时间项 key
 * emit:
 *   date({ field:'startDate'|'endDate', value })  日期 picker 回填（不自动查询）
 *   type(id)  类型标签即时筛选（页面收到后重查）
 *   quick(key)  快捷时间筛选（今日/近7天/本月/近30天）
 *   query / reset  查询与重置
 * 使用示例：
 *   <filter-panel :start-date="startDate" :end-date="endDate" :end-limit="todayStr()"
 *                 :active-type="queryTypeId" :types="filterTypes" :active-quick="activeQuick"
 *                 @date="onDateChange" @type="selectType"
 *                 @quick="applyQuick" @query="handleQuery" @reset="resetQuery" />
 */
defineProps({
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  endLimit: { type: String, default: '' },
  activeType: { type: [String, Number], default: '' },
  types: { type: Array, default: () => [] },
  activeQuick: { type: String, default: '' }
})
const emit = defineEmits(['date', 'type', 'quick', 'query', 'reset'])

const quickOptions = [
  { key: 'today', label: '今日' },
  { key: 'week', label: '近7天' },
  { key: 'month', label: '本月' },
  { key: '30days', label: '近30天' }
]

function onDateChange(field, event) {
  emit('date', { field, value: event.detail.value, source: 'picker' })
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.filter-panel {
  display: flex;
  flex-direction: column;
  gap: $space-sm;
  margin: 0 $space-page $space-module;
  padding: $space-card;
  background: $color-surface;
  border-radius: $radius-lg;
  box-shadow: $shadow-card;
}
.filter-caption { font-size: $font-h2; font-weight: 600; color: $text-1; }

.date-row { display: flex; align-items: center; gap: $space-xs; }
.date-row picker { flex: 1; min-width: 0; }
.date-input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2xs;
  box-sizing: border-box;
  height: 72rpx;
  padding: 0 $space-sm;
  border: 2rpx solid $divider;
  border-radius: $radius-md;
  background: $color-surface;
}
.date-input__text {
  flex: 1;
  min-width: 0;
  font-size: $font-tag;
  color: $text-2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.date-input--placeholder .date-input__text { color: $text-3; }
.date-input__icon {
  flex: none;
  position: relative;
  width: 26rpx;
  height: 24rpx;
  box-sizing: border-box;
  border: 2rpx solid $text-3;
  border-radius: $radius-xs;
}
.date-input__icon::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 6rpx;
  height: 2rpx;
  background: $text-3;
}
.date-sep { flex: none; font-size: $font-cap; color: $text-3; }

.quick-row { display: flex; flex-wrap: wrap; gap: $space-xs; }
.quick-chip {
  padding: $space-2xs $space-sm;
  border-radius: $radius-pill;
  border: 2rpx solid $divider;
  font-size: $font-sm;
  color: $text-2;
  transition: background 0.2s ease, color 0.2s ease;
}
.quick-chip--active { background: $color-primary-bg; border-color: $color-primary-light; color: $color-primary; font-weight: 500; }

.tag-scroll { width: 100%; white-space: nowrap; }
.tag-list { display: inline-flex; gap: $space-xs; }
.tag {
  flex: none;
  padding: $space-2xs $space-sm;
  border-radius: $radius-sm;
  font-size: $font-tag;
  background: $color-tag-bg;
  color: $text-2;
  transition: background 0.2s ease, color 0.2s ease;
}
.tag--active { background: $color-primary; color: $color-surface; font-weight: 500; }

.filter-actions { display: flex; justify-content: flex-end; gap: $space-xs; }
.btn-query,
.btn-reset {
  padding: $space-xs $space-module;
  border-radius: $radius-md;
  font-size: $font-body;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.btn-query { background: $color-primary; color: $color-surface; box-shadow: $shadow-btn; }
.btn-reset { background: $color-surface; color: $text-2; border: 2rpx solid $divider; }
.btn-query--hover,
.btn-reset--hover { transform: scale(0.97); opacity: 0.9; }
</style>
