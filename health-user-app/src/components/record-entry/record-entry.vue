<template>
  <view class="record-entry" hover-class="record-entry--hover" :hover-stay-time="80" @tap="emit('go')">
    <view class="record-entry__icon">
      <view class="icon-cal"><view class="icon-cal__pin"></view></view>
    </view>
    <view class="record-entry__main">
      <text class="record-entry__label">{{ title }}</text>
      <text v-if="desc" class="record-entry__desc">{{ desc }}</text>
    </view>
    <view class="record-entry__extra">
      <text v-if="extra" class="record-entry__extra-text">{{ extra }}</text>
      <text class="record-entry__arrow">›</text>
    </view>
  </view>
</template>

<script setup>
/**
 * 打卡日历入口（P1）：复用「我的」页 menu-group 单项规范。
 * 圆底线性图标 + 标题/说明 + 右侧轻量数据（如「本月 12 天」）+ 箭头。
 * props:
 *   title  String  标题，默认「打卡日历」
 *   desc   String  辅助说明，默认「查看历史打卡记录」
 *   extra  String  右侧补充文案（如「本月 12 天」），空串则不显示
 * emit:
 *   go  点击整卡（事件名避开原生 tap 冒泡）
 * 使用示例：
 *   <record-entry :extra="monthDaysText" @go="goHistory" />
 */
defineProps({
  title: { type: String, default: '打卡日历' },
  desc: { type: String, default: '查看历史打卡记录' },
  extra: { type: String, default: '' }
})
const emit = defineEmits(['go'])
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.record-entry {
  display: flex;
  align-items: center;
  gap: $space-sm;
  padding: $space-card;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
  transition: background 0.2s ease;
}
.record-entry--hover { background: $color-bg-top; }

.record-entry__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-round;
  background: $color-primary-bg;
  color: $color-primary;
}
.record-entry__main { flex: 1; min-width: 0; }
.record-entry__label {
  display: block;
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.record-entry__desc {
  display: block;
  margin-top: $space-3xs;
  font-size: $font-tag;
  color: $text-3;
}
.record-entry__extra {
  display: flex;
  flex: none;
  align-items: center;
  gap: $space-2xs;
}
.record-entry__extra-text { font-size: $font-sm; color: $text-3; }
.record-entry__arrow { font-size: $font-body; color: $text-3; }

/* 日历线性图标：外框 + 横线 + 两个钉（纯 CSS，与 checkin-header 同形） */
.icon-cal { position: relative; width: 36rpx; height: 36rpx; }
.icon-cal::before {
  content: '';
  position: absolute;
  left: 2rpx;
  top: 7rpx;
  width: 32rpx;
  height: 27rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-2xs;
}
.icon-cal::after {
  content: '';
  position: absolute;
  left: 7rpx;
  right: 7rpx;
  top: 17rpx;
  height: 4rpx;
  background: currentColor;
}
.icon-cal__pin {
  position: absolute;
  left: 10rpx;
  top: 1rpx;
  width: 4rpx;
  height: 11rpx;
  border-radius: $radius-xs;
  background: currentColor;
  box-shadow: 13rpx 0 0 currentColor;
}
</style>
