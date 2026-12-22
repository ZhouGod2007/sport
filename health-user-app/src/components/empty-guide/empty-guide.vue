<template>
  <view class="empty-guide">
    <view class="empty-guide__art" aria-hidden="true">
      <view class="art-ring art-ring--outer"></view>
      <view class="art-ring art-ring--inner"></view>
      <view class="art-check"></view>
      <view class="art-dot"></view>
    </view>
    <text class="empty-guide__title">{{ title }}</text>
    <text class="empty-guide__desc">{{ desc }}</text>
    <button class="empty-guide__button" hover-class="is-pressed" @tap="onButtonTap">
      {{ buttonText }}
    </button>
  </view>
</template>

<script setup>
/**
 * 空状态引导：纯 CSS 插画 + 标题/说明 + 主色按钮。
 * props:
 *   title       String  标题文案
 *   desc        String  说明文案
 *   buttonText  String  按钮文案
 * emit:
 *   tap     点击按钮（保留统计页原有用法）
 *   action  同义事件，供嵌套组件避免与原生 tap 冒泡重名
 * 使用示例：
 *   <empty-guide title="设定每日运动目标" desc="见证每一步改变" button-text="立即设置目标" @tap="goGoal" />
 */
defineProps({
  title: { type: String, default: '设定每日运动目标' },
  desc: { type: String, default: '见证每一步改变' },
  buttonText: { type: String, default: '立即设置目标' }
})
const emit = defineEmits(['tap', 'action'])

function onButtonTap() {
  emit('tap')
  emit('action')
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.empty-guide {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $space-card $space-sm;
}
.empty-guide__art {
  position: relative;
  width: 120rpx;
  height: 120rpx;
  margin-bottom: $space-sm;
}
.art-ring {
  position: absolute;
  box-sizing: border-box;
  border-radius: $radius-round;
}
.art-ring--outer {
  inset: 0;
  border: 4rpx solid $color-primary-light;
  background: $color-primary-bg;
}
.art-ring--inner {
  inset: $space-sm;
  border: 4rpx solid $color-primary;
  background: $color-surface;
}
.art-check {
  position: absolute;
  top: 44rpx;
  left: 38rpx;
  width: 30rpx;
  height: 16rpx;
  border-right: 6rpx solid $color-primary;
  border-bottom: 6rpx solid $color-primary;
  transform: rotate(45deg);
}
.art-dot {
  position: absolute;
  top: $space-2xs;
  right: $space-2xs;
  width: $space-xs;
  height: $space-xs;
  border-radius: $radius-round;
  background: $color-accent;
}
.empty-guide__title {
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.empty-guide__desc {
  margin-top: $space-2xs;
  font-size: $font-cap;
  color: $text-2;
}
.empty-guide__button {
  margin: $space-sm 0 0;
  padding: $space-xs $space-module;
  border: 0;
  border-radius: $radius-md;
  background: $color-primary;
  box-shadow: $shadow-btn;
  font-size: $font-body;
  font-weight: 500;
  line-height: 1.4;
  color: $color-surface;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.empty-guide__button::after {
  border: 0;
}
.empty-guide__button.is-pressed {
  opacity: 0.9;
  transform: scale(0.97);
}
</style>
