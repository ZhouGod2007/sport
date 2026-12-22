<template>
  <view class="stat-grid">
    <view v-for="(item, index) in displayList" :key="item.label || index" class="stat-card">
      <text class="stat-card__label">{{ item.label }}</text>
      <view class="stat-card__numline">
        <text class="stat-card__num" :class="{ 'stat-card__num--long': item.long }">{{ item.display }}</text>
        <text v-if="item.unit" class="stat-card__unit">{{ item.unit }}</text>
      </view>
      <text v-if="item.tip" class="stat-card__tip">{{ item.tip }}</text>
    </view>
  </view>
</template>

<script setup>
/**
 * 2×2 数据网格（P0）。
 * props:
 *   list  Array  数据项 [{ label, value, unit?, tip?, format?: 'number'|'duration' }]
 *         - 默认 number：≥1000 自动千分位；空值显示 0
 *         - duration：≥60 分钟自动转「x小时y分」
 * 使用示例：<stat-grid :list="statList" />
 */
import { computed } from 'vue'
import { formatDuration, formatNumber } from '@/utils/statistics'

const props = defineProps({
  list: { type: Array, default: () => [] }
})

const displayList = computed(() => props.list.map(item => {
  const raw = Number(item.value) || 0
  const display = item.format === 'duration' ? formatDuration(raw) : formatNumber(raw)
  return {
    ...item,
    display,
    long: display.length >= 6
  }
}))
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $space-sm;
  margin: 0 $space-page $space-module;
}
.stat-card {
  padding: $space-card $space-sm;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
  text-align: center;
}
.stat-card__label {
  display: block;
  font-size: $font-cap;
  color: $text-2;
}
.stat-card__numline {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: $space-3xs;
  margin-top: $space-xs;
}
.stat-card__num {
  font-family: 'DIN Alternate', -apple-system, monospace;
  font-size: $font-num-lg;
  font-weight: 700;
  line-height: 1.1;
  color: $text-1;
}
.stat-card__num--long {
  font-size: $font-num-md;
}
.stat-card__unit {
  font-size: $font-cap;
  color: $text-3;
}
.stat-card__tip {
  display: block;
  margin-top: $space-2xs;
  font-size: $font-xs;
  color: $text-3;
}
</style>
