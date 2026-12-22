<template>
  <view class="motto-card">
    <view class="motto-card__icon"><text class="motto-card__quote">“</text></view>
    <view class="motto-card__body">
      <text class="motto-card__title">{{ title }}</text>
      <text class="motto-card__text">{{ text }}</text>
    </view>
  </view>
</template>

<script setup>
/**
 * 今日寄语卡（P1，全局复用：今日打卡、年度回顾等场景可套用）。
 * 奶绿底卡片 + 白底圆形引号图标 + 行高 1.7 提升阅读舒适度。
 * props:
 *   title  String  卡片标题，默认「今日寄语」
 *   text   String  寄语正文（今日打卡页由 data/dailyQuotes.js 的 quoteForDate 按日轮换）
 * 使用示例：
 *   <motto-card :text="dailyQuote" />
 *   <motto-card title="年度寄语" :text="annualMotto" />
 */
defineProps({
  title: { type: String, default: '今日寄语' },
  text: { type: String, default: '' }
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.motto-card {
  display: flex;
  align-items: flex-start;
  gap: $space-sm;
  padding: $space-card;
  border: 2rpx solid $color-surface-border;
  border-radius: $radius-lg;
  background: $color-primary-bg;
  box-shadow: $shadow-card;
}
.motto-card__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-round;
  background: $color-surface;
  color: $color-primary;
}
.motto-card__quote {
  font-size: $font-num-lg;
  font-weight: 700;
  line-height: 1;
  transform: translateY(12rpx);
}
.motto-card__body { flex: 1; min-width: 0; }
.motto-card__title {
  display: block;
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.motto-card__text {
  display: block;
  margin-top: $space-2xs;
  font-size: $font-body;
  color: $text-2;
  line-height: 1.7;
  word-break: break-word;
}
</style>
