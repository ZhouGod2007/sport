<template>
  <view
    class="record-card record-card--enter"
    :style="{ animationDelay: (index * 40) + 'ms' }"
    hover-class="record-card--hover"
    :hover-stay-time="80"
    @tap="emit('detail', item)"
  >
    <view class="record-card__stripe" :style="{ background: type.color }"></view>
    <view class="record-card__top">
      <view class="record-card__title">
        <view class="record-card__type-icon" :style="{ background: type.color }">{{ type.glyph }}</view>
        <text class="record-card__name">{{ type.label }}</text>
        <text v-if="item.exerciseTypeStatus === 'DISABLED'" class="tag-disabled">已停用</text>
      </view>
      <text class="record-card__date">{{ item.exerciseDate }}</text>
    </view>

    <view class="record-card__data">
      <view class="data-block">
        <view class="data-block__line">
          <text class="data-block__num" :style="{ color: type.color }">{{ durationText }}</text>
          <text v-if="!durationHasHour" class="data-block__unit">分钟</text>
        </view>
        <text class="data-block__label">运动时长</text>
      </view>
      <view class="data-block">
        <view class="data-block__line">
          <text class="data-block__num" :class="{ 'data-block__num--empty': distanceText === '—' }">{{ distanceText }}</text>
          <text class="data-block__unit">公里</text>
        </view>
        <text class="data-block__label">运动距离</text>
      </view>
    </view>

    <view v-if="item.remark" class="record-card__remark">
      <text class="remark-quote">💬</text>
      <text class="remark-text">{{ item.remark }}</text>
    </view>

    <view class="record-card__ops">
      <text class="op-edit" @tap.stop="emit('edit', item)">修改</text>
      <text class="op-del" @tap.stop="emit('del', item)">删除</text>
    </view>
  </view>
</template>

<script setup>
/**
 * 运动记录卡片（P0）：左重右轻、上主下辅，取消浅灰底块，用字号字重区分层级。
 * props:
 *   item  后端记录行，字段 exerciseTypeName / exerciseDate / durationMin / distanceKm / remark / exerciseTypeStatus
 *   index  列表序号，用于入场动效 animation-delay（index * 40ms）
 * emit: detail(item) 查看详情 / edit(item) 修改 / del(item) 删除
 * 使用示例：
 *   <record-card v-for="(row, i) in records" :key="row.id" :item="row" :index="i"
 *                @detail="openDetail" @edit="goEdit" @del="handleDelete" />
 */
import { computed } from 'vue'
import { formatRecordDistance, formatRecordDuration, resolveType } from '@/utils/sportType'

const props = defineProps({
  item: { type: Object, required: true },
  index: { type: Number, default: 0 }
})
const emit = defineEmits(['detail', 'edit', 'del'])

const type = computed(() => resolveType(props.item?.exerciseTypeName))
const durationText = computed(() => formatRecordDuration(props.item?.durationMin))
const durationHasHour = computed(() => durationText.value.includes('小时'))
const distanceText = computed(() => formatRecordDistance(props.item?.distanceKm))
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.record-card {
  position: relative;
  overflow: hidden;
  margin: 0 $space-page $space-sm;
  padding: $space-card;
  background: $color-surface;
  border-radius: $radius-lg;
  box-shadow: $shadow-card;
  transition: transform 0.15s ease;
}
/* 左侧类型色条纹：一眼区分运动类型 */
.record-card__stripe {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 10rpx;
}
.record-card--enter { animation: cardIn 0.3s ease backwards; }
.record-card--hover { transform: scale(0.985); }
@keyframes cardIn {
  from { opacity: 0; transform: translateY(12rpx); }
  to { opacity: 1; transform: translateY(0); }
}

.record-card__top { display: flex; align-items: center; justify-content: space-between; gap: $space-xs; }
.record-card__title { display: flex; align-items: center; gap: $space-xs; min-width: 0; }
.record-card__type-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  border-radius: 18rpx;
  color: $color-surface;
  font-size: $font-h2;
  font-weight: 600;
}
.record-card__name {
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.tag-disabled {
  flex: none;
  padding: $space-3xs $space-2xs;
  border-radius: $radius-2xs;
  background: $color-disabled-bg;
  font-size: $font-xs;
  color: $text-disabled;
}
.record-card__date { flex: none; font-size: $font-tag; color: $text-3; }

.record-card__data { display: flex; gap: $space-module; margin: $space-sm 0 $space-xs; }
.data-block { min-width: 0; }
.data-block__line { display: flex; align-items: baseline; gap: $space-3xs; }
.data-block__num {
  font-size: $font-num-entry;
  font-weight: 700;
  color: $color-primary;
  font-family: 'DIN Alternate', -apple-system, monospace;
  line-height: 1;
}
/* 无距离记录的「—」占位弱化 */
.data-block__num--empty { color: $text-3; }
.data-block__unit { font-size: $font-cap; color: $text-2; }
.data-block__label { display: block; margin-top: $space-2xs; font-size: $font-sm; color: $text-3; }

/* 感悟气泡块 */
.record-card__remark {
  display: flex;
  align-items: flex-start;
  gap: $space-2xs;
  margin-top: $space-2xs;
  padding: $space-xs $space-sm;
  border-radius: $radius-md;
  background: $color-bg-top;
}
.remark-quote { flex: none; font-size: $font-cap; line-height: 1.5; }
.remark-text { flex: 1; min-width: 0; font-size: $font-tag; color: $text-2; line-height: 1.5; word-break: break-all; }
.record-card__ops {
  display: flex;
  justify-content: flex-end;
  gap: $space-xs;
  margin-top: $space-sm;
  padding-top: $space-sm;
  border-top: 2rpx solid $divider;
}
.op-edit,
.op-del { padding: $space-2xs $space-sm; border-radius: $radius-pill; font-size: $font-cap; }
.op-edit { background: $color-primary-bg; color: $color-primary; }
.op-del { background: $danger-bg; color: $danger-text; }
</style>
