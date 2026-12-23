<template>
  <view>
    <view v-if="loading && empty" class="list-loading">
      <view class="skeleton skeleton--title"></view>
      <view class="skeleton skeleton--line"></view>
      <view class="skeleton skeleton--line skeleton--short"></view>
      <text class="list-loading__text">正在加载运动记录…</text>
    </view>

    <view v-else-if="empty" class="empty-panel">
      <empty-guide
        :title="emptyTitle || (filtered ? '没有找到匹配记录' : '暂无运动记录，开始第一次运动吧')"
        :desc="emptyDesc || (filtered ? '调整日期或类型筛选条件试试' : '完成今日运动任务后，记录会自动出现在这里')"
        :button-text="emptyButtonText || (filtered ? '清空筛选' : '去打卡')"
        @action="onAction"
      />
    </view>

    <view v-else-if="ended" class="list-end">已经到底啦</view>
    <view v-else class="list-more">上拉加载更多</view>
  </view>
</template>

<script setup>
/**
 * 列表底部（P1）：到底提示 + 空状态（复用统计页 empty-guide 组件）。
 * props:
 *   empty     当前筛选下无记录
 *   ended     已加载完全部记录
 *   loading   首次加载中（配合 empty 显示骨架屏）
 *   filtered  是否处于筛选状态（决定空状态文案与按钮行为）
 *   emptyTitle / emptyDesc / emptyButtonText  可选自定义空状态文案，缺省沿用运动记录页文案
 * emit: go（去打卡首页） / clear（清空筛选）
 * 使用示例：
 *   <list-footer :empty="!records.length" :ended="finished" :loading="loading"
 *                :filtered="hasQuery" @go="goCheckin" @clear="resetQuery" />
 */
const props = defineProps({
  empty: { type: Boolean, default: false },
  ended: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  filtered: { type: Boolean, default: false },
  emptyTitle: { type: String, default: '' },
  emptyDesc: { type: String, default: '' },
  emptyButtonText: { type: String, default: '' }
})
const emit = defineEmits(['go', 'clear'])

function onAction() {
  emit(props.filtered ? 'clear' : 'go')
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.empty-panel {
  margin: 0 $space-page;
  padding: $space-sm 0;
  background: $color-surface;
  border-radius: $radius-lg;
  box-shadow: $shadow-card;
}
.list-end {
  text-align: center;
  padding: $space-module 0;
  font-size: $font-cap;
  color: $text-3;
}
.list-end::before,
.list-end::after { content: '—'; margin: 0 $space-xs; color: $divider; }
.list-more { padding: $space-sm 0 $space-module; text-align: center; font-size: $font-cap; color: $text-3; }

.list-loading {
  margin: 0 $space-page;
  padding: $space-card;
  background: $color-surface;
  border-radius: $radius-lg;
  box-shadow: $shadow-card;
}
.skeleton {
  height: 24rpx;
  border-radius: $radius-sm;
  background: linear-gradient(90deg, $divider, $color-skeleton-hi, $divider);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease infinite;
  margin-bottom: $space-xs;
}
.skeleton--title { width: 40%; height: 32rpx; }
.skeleton--line { width: 100%; }
.skeleton--short { width: 60%; }
.list-loading__text { display: block; margin-top: $space-xs; text-align: center; font-size: $font-cap; color: $text-3; }
@keyframes shimmer {
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
}
</style>
