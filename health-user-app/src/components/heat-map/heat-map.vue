<template>
  <view class="heat-map">
    <view class="heat-map__head">
      <text class="heat-map__range">{{ startDate }} 至 {{ endDate }}</text>
    </view>

    <view class="heat-map__row">
      <view class="heat-map__weekdays">
        <text v-for="(label, index) in derived.weekdayLabels" :key="index">{{ label }}</text>
      </view>
      <scroll-view scroll-x class="heat-map__scroll" :show-scrollbar="false">
        <view class="heat-map__scroll-inner">
          <view class="heat-map__months">
            <view v-for="col in derived.columns" :key="`month-${col}`" class="month-slot">
              <text v-if="monthLabelMap[col - 1]" class="month-mark">{{ monthLabelMap[col - 1] }}</text>
            </view>
          </view>
          <view class="heat-grid">
            <view
              v-for="cell in derived.cells"
              :key="cell.date"
              class="heat-cell"
              :class="['level-' + cell.level, { 'is-hover': selected === cell.date }]"
              :style="{ animationDelay: `${cell.col * LIGHT_DELAY_MS}ms` }"
              @tap="onTap(cell)"
            ></view>
            <view
              v-for="n in derived.blanks"
              :key="`blank-${n}`"
              class="heat-cell is-blank"
            ></view>
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="heat-map__footer">
      <view class="legend">
        <view v-for="(item, index) in legend" :key="item.label" class="legend-item">
          <view class="heat-cell" :class="'level-' + index"></view>
          <text>{{ item.label }}</text>
        </view>
      </view>
      <text class="summary">过去一年累计打卡 {{ derived.totalDays }} 天，出勤率 {{ derived.attendanceRate }}%</text>
      <text class="hint">{{ hintText }}</text>
    </view>
  </view>
</template>

<script setup>
/**
 * 年度打卡热力图：固定 53 列 × 7 行、4 级色阶、月份轴、底部总结、逐列点亮动画。
 * props:
 *   items      Array   后端热力图数据 [{ date, checkedIn, count? }]
 *   startDate  String  范围起始日期，仅用于范围文案
 *   endDate    String  范围结束日期，仅用于范围文案
 *   selected   String  当前选中日期，用于格子高亮和底部说明
 * emit:
 *   select(cell)  点击格子时抛出 { date, checkedIn, level, col, row }
 * 说明：
 *   后端目前只返回布尔 checkedIn，等级由 utils/statistics.js 按连续 7 天活跃度派生；
 *   将来接口若返回 count，会优先按 count 分级，无需改组件。
 * 使用示例：
 *   <heat-map :items="heatmap.items" :start-date="heatmap.startDate" :end-date="heatmap.endDate" @select="onHeatSelect" />
 */
import { computed } from 'vue'
import { buildHeatmap } from '@/utils/statistics'

const LIGHT_DELAY_MS = 8
const props = defineProps({
  items: { type: Array, default: () => [] },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  selected: { type: String, default: '' }
})
const emit = defineEmits(['select'])

const legend = [
  { label: '未打卡' },
  { label: '轻度' },
  { label: '规律' },
  { label: '高频' }
]
const derived = computed(() => buildHeatmap(props.items))
const monthLabelMap = computed(() => derived.value.monthMarks.reduce((map, mark) => {
  map[mark.col] = mark.label
  return map
}, {}))
const hintText = computed(() => {
  const cell = derived.value.cells.find(item => item.date === props.selected)
  if (!cell) return '点击方块查看日期与打卡状态'
  return `${cell.date}：${cell.checkedIn ? '已打卡' : '未打卡'}（活跃度 ${cell.level} 级）`
})

function onTap(cell) {
  emit('select', cell)
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.heat-map__head {
  display: flex;
  justify-content: flex-end;
  margin-bottom: $space-xs;
}
.heat-map__range {
  font-size: $font-xs;
  color: $text-3;
}
.heat-map__row {
  display: flex;
  gap: $space-xs;
}
.heat-map__weekdays {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: $space-3xs;
  font-size: $font-xs;
  line-height: $heat-cell;
  color: $text-3;
}
.heat-map__weekdays text {
  height: $heat-cell;
}
.heat-map__scroll {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
}
.heat-map__scroll-inner {
  display: inline-block;
}
.heat-map__months {
  display: grid;
  grid-template-columns: repeat($heat-columns, $heat-cell);
  column-gap: $space-3xs;
  height: 30rpx;
}
.month-slot {
  width: $heat-cell;
}
.month-mark {
  font-size: $font-axis;
  white-space: nowrap;
  color: $text-3;
}
.heat-grid {
  display: inline-flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: $space-3xs;
  height: $heat-grid-height;
}
.heat-cell {
  box-sizing: border-box;
  width: $heat-cell;
  height: $heat-cell;
  border-radius: $radius-xs;
  background: $heat-0;
  animation: heatIn 0.3s ease backwards;
}
.heat-cell.level-1 {
  background: $heat-1;
}
.heat-cell.level-2 {
  background: $heat-2;
}
.heat-cell.level-3 {
  background: $heat-3;
}
.heat-cell.is-blank {
  background: transparent;
  animation: none;
}
.heat-cell.is-hover {
  border: 3rpx solid $text-1;
}
@keyframes heatIn {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.heat-map__footer {
  margin-top: $space-sm;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: $space-xs;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: $space-2xs;
  font-size: $font-xs;
  color: $text-2;
}
.legend-item .heat-cell {
  animation: none;
}
.summary {
  display: block;
  margin-top: $space-xs;
  font-size: $font-cap;
  font-weight: 600;
  color: $text-1;
}
.hint {
  display: block;
  margin-top: $space-2xs;
  font-size: $font-xs;
  line-height: 1.45;
  color: $text-3;
}
</style>
