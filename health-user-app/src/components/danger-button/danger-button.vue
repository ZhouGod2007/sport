<template>
  <view
    class="danger-button"
    hover-class="danger-button--hover"
    :hover-stay-time="80"
    @tap="emit('press')"
  >{{ text }}</view>
</template>

<script setup>
/**
 * 风险操作按钮（P0）：浅红底 + 红描边 + 低饱和红文字，用于退出登录、删除等破坏性操作。
 * props:
 *   text  String  按钮文案
 * emit:
 *   press  点击按钮（事件名避开原生 tap 冒泡；二次确认由页面负责）
 * 使用示例：
 *   <danger-button text="退出登录" @press="handleLogout" />
 */
defineProps({
  text: { type: String, default: '退出登录' }
})
const emit = defineEmits(['press'])
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.danger-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 96rpx;
  box-sizing: border-box;
  border: 2rpx solid $danger-border;
  border-radius: $radius-md;
  background: $danger-bg;
  font-size: $font-body;
  font-weight: 500;
  color: $danger-text;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.danger-button--hover { transform: scale(0.98); opacity: 0.9; }
</style>
