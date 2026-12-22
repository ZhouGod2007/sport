<template>
  <view class="quote-card">
    <text class="quote-card__text">「 {{ text }} 」</text>
    <text class="quote-card__sub">{{ subText }}</text>
  </view>
</template>

<script setup>
/**
 * 情感文案卡（P2，可选填充位）：浅绿渐变底 + 居中文案 + 陪伴天数。
 * props:
 *   text  String  主文案
 *   days  Number  累计陪伴天数；不传或 0 时只显示主文案
 * 使用示例：
 *   <quote-card :days="stats.totalCheckinDays" />
 */
import { computed } from 'vue'

const props = defineProps({
  text: { type: String, default: '坚持打卡，遇见更好的自己' },
  days: { type: Number, default: 0 }
})

const subText = computed(() => {
  const days = Number(props.days) || 0
  return days > 0 ? `已累计陪伴你 ${days} 天` : ''
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.quote-card {
  padding: $space-card;
  border: 2rpx solid $color-surface-border;
  border-radius: $radius-lg;
  background: linear-gradient(135deg, $color-surface 0%, $color-primary-bg 100%);
  box-shadow: $shadow-card;
  text-align: center;
}
.quote-card__text {
  display: block;
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.quote-card__sub {
  display: block;
  margin-top: $space-2xs;
  font-size: $font-cap;
  color: $text-2;
}
</style>
