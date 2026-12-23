<template>
  <view class="bar-chart">
    <view class="bar-chart__popover" :class="{ 'is-active': selectedItem }">
      <template v-if="selectedItem">
        <view class="popover__main">
          <text class="popover__value">{{ selectedItem.value }}</text>
          <text class="popover__unit">{{ unit }}</text>
        </view>
        <text class="popover__date">{{ popoverDate }}</text>
        <text v-if="selectedItem.totalDurationMin !== undefined" class="popover__extra">
          时长 {{ selectedItem.totalDurationMin }} 分钟
        </text>
      </template>
      <text v-else>点击柱形查看单日详情</text>
    </view>

    <scroll-view scroll-x class="bar-chart__scroll" :show-scrollbar="false">
      <view class="bar-chart__inner">
        <view
          v-for="(item, index) in normalized"
          :key="item.date"
          class="bar-col"
          :class="{ 'bar-col--selected': selected === item.date }"
          @tap="onTap(item)"
        >
          <text class="bar__label">{{ item.value }}</text>
          <view class="bar-area">
            <view
              class="bar"
              :class="{ 'bar--zero': !item.value }"
              :style="item.value ? { height: heightOf(item.value) } : undefined"
            ></view>
          </view>
          <text class="bar__date">{{ showAxis(index) ? shortDate(item.date) : '' }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
/**
 * 纯 CSS 柱状图：不引入图表库、不使用 canvas。
 * props:
 *   data      Array   趋势数据 [{ date, exerciseCount|value, totalDurationMin? }]，支持 7/30 项
 *   range     Number  7 | 30，决定横轴标注密度
 *   unit      String  数值单位，默认“次”
 *   selected  String  当前选中日期，用于柱形高亮和顶部浮层
 * emit:
 *   select(item)  点击柱形时抛出完整数据项，页面只负责保存选中状态
 * 使用示例：
 *   <bar-chart :data="trend" :range="trendDays" :selected="selectedTrend?.date" @select="onSelectTrend" />
 */
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, default: () => [] },
  range: { type: Number, default: 7 },
  unit: { type: String, default: '次' },
  selected: { type: String, default: '' }
})
const emit = defineEmits(['select'])

const normalized = computed(() => props.data.map(item => ({
  ...item,
  value: Number(item.value !== undefined ? item.value : item.exerciseCount) || 0,
  totalDurationMin: item.totalDurationMin === undefined
    ? undefined
    : Number(item.totalDurationMin) || 0
})))
const maxValue = computed(() => Math.max(1, ...normalized.value.map(item => item.value)))
const selectedItem = computed(() => normalized.value.find(item => item.date === props.selected) || null)
/** 浮层日期：YYYY-MM-DD → M月D日 */
const popoverDate = computed(() => {
  const parts = String(selectedItem.value?.date || '').split('-')
  if (parts.length !== 3) return selectedItem.value?.date || ''
  return `${Number(parts[1])}月${Number(parts[2])}日`
})

function heightOf(value) {
  return `${Math.max(8, Math.round((value / maxValue.value) * 100))}%`
}

function showAxis(index) {
  const lastIndex = normalized.value.length - 1
  return props.range === 7 || index % 5 === 0 || index === lastIndex
}

function shortDate(date) {
  return String(date || '').slice(5)
}

function onTap(item) {
  emit('select', item)
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.bar-chart {
  position: relative;
  width: 100%;
}
.bar-chart__popover {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: $space-2xs $space-xs;
  box-sizing: border-box;
  min-height: 72rpx;
  padding: $space-xs $space-sm;
  border-radius: $radius-md;
  background: $color-tag-bg;
  font-size: $font-cap;
  line-height: 1.4;
  color: $text-3;
  pointer-events: none;
}
.bar-chart__popover.is-active {
  background: linear-gradient(135deg, $color-accent-light 0%, $color-accent-deep 100%);
  box-shadow: $shadow-accent;
  color: $color-surface;
}
.popover__main {
  display: flex;
  align-items: baseline;
}
.popover__value {
  font-size: $font-h1;
  font-weight: 800;
  line-height: 1.1;
  font-family: 'DIN Alternate', -apple-system, monospace;
}
.popover__unit {
  margin-left: 4rpx;
  font-size: $font-sm;
}
.popover__date {
  font-weight: 600;
}
.popover__extra {
  flex-basis: 100%;
  text-align: center;
  font-size: $font-xs;
  opacity: 0.9;
}
.bar-chart__scroll {
  width: 100%;
  margin-top: $space-popover;
  white-space: nowrap;
}
.bar-chart__inner {
  display: inline-flex;
  align-items: flex-end;
  gap: $space-2xs;
  padding: $space-xs 0 0;
}
.bar-col {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  width: 64rpx;
}
.bar__label {
  height: 26rpx;
  margin-bottom: $space-3xs;
  font-size: $font-xs;
  color: $text-2;
}
.bar-area {
  display: flex;
  align-items: flex-end;
  width: 32rpx;
  height: 240rpx;
}
.bar {
  width: 100%;
  min-height: $space-xs;
  border-radius: $radius-sm $radius-sm 0 0;
  background: linear-gradient(180deg, $color-primary-light 0%, $color-primary 100%);
  transition: height 0.4s ease;
}
.bar--zero {
  height: $space-xs;
  background: $divider;
}
.bar-col--selected .bar {
  background: linear-gradient(180deg, $color-accent-light 0%, $color-accent-deep 100%);
}
.bar__date {
  height: 24rpx;
  margin-top: $space-2xs;
  font-size: $font-axis;
  color: $text-3;
}
</style>
